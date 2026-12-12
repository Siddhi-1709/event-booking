import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { resetDb } from "./helpers/db";
import { createUserWithToken } from "./helpers/auth";
import { createEventInDb, daysFromNow } from "./helpers/events";
import { createBookingInDb } from "./helpers/bookings";

let owner: Awaited<ReturnType<typeof createUserWithToken>>;
let stranger: Awaited<ReturnType<typeof createUserWithToken>>;

beforeEach(async () => {
  await resetDb();
  owner = await createUserWithToken();
  stranger = await createUserWithToken();
});
afterAll(() => prisma.$disconnect());

const cancel = (bookingId: string, token: string) =>
  request(app).post(`/api/bookings/${bookingId}/cancel`).set("Authorization", `Bearer ${token}`);

const seatsLeft = async (eventId: string) =>
  (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;

const statusOf = async (bookingId: string) =>
  (await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } })).status;

describe("POST /api/bookings/:id/cancel", () => {
  it("cancels the booking and returns its tickets to the event", async () => {
    const event = await createEventInDb({ seatsAvailable: 7 }); // 3 already sold
    const booking = await createBookingInDb(owner.user.id, event.id, { tickets: 3 });

    const res = await cancel(booking.id, owner.token);

    expect(res.status).toBe(200);
    expect(res.body.booking.status).toBe("CANCELLED");
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it("rejects a user who does not own the booking with 403", async () => {
    const event = await createEventInDb({ seatsAvailable: 7 });
    const booking = await createBookingInDb(owner.user.id, event.id, { tickets: 3 });

    const res = await cancel(booking.id, stranger.token);

    expect(res.status).toBe(403);
    expect(await statusOf(booking.id)).toBe("CONFIRMED");
    expect(await seatsLeft(event.id)).toBe(7);
  });

  it("rejects cancelling the same booking twice with 409", async () => {
    const event = await createEventInDb({ seatsAvailable: 7 });
    const booking = await createBookingInDb(owner.user.id, event.id, { tickets: 3 });

    await cancel(booking.id, owner.token);
    const second = await cancel(booking.id, owner.token);

    expect(second.status).toBe(409);
    expect(await seatsLeft(event.id)).toBe(10); // returned once, not twice
  });

  it("rejects cancelling after the event has started", async () => {
    const event = await createEventInDb({ seatsAvailable: 7 });
    const booking = await createBookingInDb(owner.user.id, event.id, { tickets: 3 });
    await prisma.event.update({ where: { id: event.id }, data: { dateTime: daysFromNow(-1) } });

    const res = await cancel(booking.id, owner.token);

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/started/i);
    expect(await statusOf(booking.id)).toBe("CONFIRMED");
    expect(await seatsLeft(event.id)).toBe(7);
  });

  it("returns 404 for an unknown booking", async () => {
    const res = await cancel("does-not-exist", owner.token);
    expect(res.status).toBe(404);
  });

  it("requires login", async () => {
    const res = await request(app).post("/api/bookings/anything/cancel");
    expect(res.status).toBe(401);
  });

  it("returns the seats only once when cancelled concurrently", async () => {
    const event = await createEventInDb({ seatsAvailable: 7 });
    const booking = await createBookingInDb(owner.user.id, event.id, { tickets: 3 });

    const results = await Promise.all([
      cancel(booking.id, owner.token),
      cancel(booking.id, owner.token),
      cancel(booking.id, owner.token),
    ]);

    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
    expect(await seatsLeft(event.id)).toBe(10);
  });
});