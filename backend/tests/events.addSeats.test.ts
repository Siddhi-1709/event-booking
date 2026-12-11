import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { resetDb } from "./helpers/db";
import { createUserWithToken } from "./helpers/auth";
import { createEventInDb } from "./helpers/events";

let adminToken: string;
let userToken: string;

beforeEach(async () => {
  await resetDb();
  adminToken = (await createUserWithToken("ADMIN")).token;
  userToken = (await createUserWithToken("USER")).token;
});
afterAll(() => prisma.$disconnect());

const addSeats = (eventId: string, token: string, body: Record<string, unknown>) =>
  request(app)
    .post(`/api/events/${eventId}/add-seats`)
    .set("Authorization", `Bearer ${token}`)
    .send(body);

describe("POST /api/events/:id/add-seats", () => {
  it("lets an admin add seats to an event", async () => {
    const event = await createEventInDb({ seatsAvailable: 10 });

    const res = await addSeats(event.id, adminToken, { seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.event.seatsAvailable).toBe(60);
  });

  it("rejects a non-admin user with 403", async () => {
    const event = await createEventInDb({ seatsAvailable: 10 });

    const res = await addSeats(event.id, userToken, { seats: 50 });

    expect(res.status).toBe(403);
  });

  it.each([
    ["zero", 0],
    ["a negative number", -5],
    ["a fraction", 1.5],
  ])("rejects %s with 400", async (_label, seats) => {
    const event = await createEventInDb({ seatsAvailable: 10 });

    const res = await addSeats(event.id, adminToken, { seats });

    expect(res.status).toBe(400);
  });

  it("returns 404 for an unknown event", async () => {
    const res = await addSeats("does-not-exist", adminToken, { seats: 5 });
    expect(res.status).toBe(404);
  });
});