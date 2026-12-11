import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { resetDb } from "./helpers/db";
import { createUserWithToken } from "./helpers/auth";
import { createEventInDb, eventPayload } from "./helpers/events";

let adminToken: string;
let userToken: string;

beforeEach(async () => {
  await resetDb();
  adminToken = (await createUserWithToken("ADMIN")).token;
  userToken = (await createUserWithToken("USER")).token;
});
afterAll(() => prisma.$disconnect());

describe("PUT /api/events/:id", () => {
  it("lets an admin update an event", async () => {
    const event = await createEventInDb({ code: "ROCK-001" });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventPayload({ code: "ROCK-001", name: "Rock Night Reloaded", price: 2000 }));

    expect(res.status).toBe(200);
    expect(res.body.event).toMatchObject({ id: event.id, name: "Rock Night Reloaded", price: 2000 });
  });

  it("rejects a non-admin user with 403 and changes nothing", async () => {
    const event = await createEventInDb({ name: "Original" });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send(eventPayload({ name: "Hacked" }));

    expect(res.status).toBe(403);
    const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchanged?.name).toBe("Original");
  });

  it("returns 404 for an event that does not exist", async () => {
    const res = await request(app)
      .put("/api/events/does-not-exist")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventPayload());

    expect(res.status).toBe(404);
  });

  it("rejects changing the code to one another event uses with 409", async () => {
    await createEventInDb({ code: "TAKEN-1" });
    const event = await createEventInDb({ code: "ROCK-001" });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventPayload({ code: "TAKEN-1" }));

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/TAKEN-1/);
  });

  it("rejects invalid data with 400", async () => {
    const event = await createEventInDb();

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventPayload({ price: -5 }));

    expect(res.status).toBe(400);
  });
});