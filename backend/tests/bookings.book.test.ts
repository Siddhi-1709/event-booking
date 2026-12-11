import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { resetDb } from "./helpers/db";
import { createUserWithToken } from "./helpers/auth";
import { createEventInDb, daysFromNow } from "./helpers/events";

let userId: string;
let userToken: string;

beforeEach(async () => {
  await resetDb();
  const { user, token } = await createUserWithToken();
  userId = user.id;
  userToken = token;
});
afterAll(() => prisma.$disconnect());

const book = (eventId: string, body: Record<string, unknown>) =>
  request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${userToken}`)
    .send(body);

const seatsLeft = async (eventId: string) =>
  (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;

describe("POST /api/events/:id/book", () => {
  it("books tickets, records the booking and reduces seats", async () => {
    const event = await createEventInDb({ price: 500, seatsAvailable: 10 });

    const res = await book(event.id, { tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      userId,
      eventId: event.id,
      tickets: 3,
      totalPrice: 1500,
      status: "CONFIRMED",
    });
    expect(res.body.booking.bookedAt).toBeDefined();
    expect(await seatsLeft(event.id)).toBe(7);
  });

  it("allows booking every remaining seat", async () => {
    const event = await createEventInDb({ seatsAvailable: 10 });

    const res = await book(event.id, { tickets: 10 });

    expect(res.status).toBe(201);
    expect(await seatsLeft(event.id)).toBe(0);
  });

  it.each([
    ["zero", 0],
    ["a negative", -1],
    ["a fractional", 2.5],
    ["a non-numeric", "two"],
    ["a missing", undefined],
  ])("rejects %s ticket count with 400 and leaves seats unchanged", async (_label, tickets) => {
    const event = await createEventInDb({ seatsAvailable: 10 });

    const res = await book(event.id, { tickets });

    expect(res.status).toBe(400);
    expect(await seatsLeft(event.id)).toBe(10);
    expect(await prisma.booking.count()).toBe(0);
  });

  it("rejects more tickets than seats available", async () => {
    const event = await createEventInDb({ seatsAvailable: 10 });

    const res = await book(event.id, { tickets: 11 });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/seats/i);
    expect(await seatsLeft(event.id)).toBe(10);
    expect(await prisma.booking.count()).toBe(0);
  });

  it("rejects booking an event that has already started", async () => {
    const event = await createEventInDb({ dateTime: daysFromNow(-1), seatsAvailable: 10 });

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/started/i);
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it("returns 404 for an unknown event", async () => {
    const res = await book("does-not-exist", { tickets: 1 });
    expect(res.status).toBe(404);
  });

  it("never oversells when several bookings arrive at the same time", async () => {
    const event = await createEventInDb({ seatsAvailable: 10 });

    // 5 users try to book 3 tickets each at once: only 3 can succeed (9 seats)
    const results = await Promise.all(
      Array.from({ length: 5 }, () => book(event.id, { tickets: 3 })),
    );

    const succeeded = results.filter((r) => r.status === 201).length;
    expect(succeeded).toBe(3);
    expect(await seatsLeft(event.id)).toBe(1);
    expect(await prisma.booking.count()).toBe(3);
  });
});