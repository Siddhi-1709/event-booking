import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { resetDb } from "./helpers/db";
import { createUserWithToken } from "./helpers/auth";
import { eventPayload } from "./helpers/events";

let adminToken: string;
let userToken: string;

beforeEach(async () => {
  await resetDb();
  adminToken = (await createUserWithToken("ADMIN")).token;
  userToken = (await createUserWithToken("USER")).token;
});
afterAll(() => prisma.$disconnect());

describe("POST /api/events", () => {
  it("lets an admin create an event", async () => {
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventPayload());

    expect(res.status).toBe(201);
    expect(res.body.event).toMatchObject({
      code: "ROCK-001",
      name: "Rock Night",
      category: "CONCERT",
      price: 1500,
      seatsAvailable: 100,
    });
    expect(res.body.event.id).toBeDefined();
  });

  it("rejects a request without a token with 401", async () => {
    const res = await request(app).post("/api/events").send(eventPayload());
    expect(res.status).toBe(401);
  });

  it("rejects a non-admin user with 403", async () => {
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send(eventPayload());
    expect(res.status).toBe(403);
    expect(await prisma.event.count()).toBe(0);
  });
    it("rejects a duplicate event code with 409", async () => {
    const auth = { Authorization: `Bearer ${adminToken}` };
    await request(app).post("/api/events").set(auth).send(eventPayload());

    const res = await request(app)
      .post("/api/events")
      .set(auth)
      .send(eventPayload({ name: "Another Event" }));

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/ROCK-001/);
    expect(await prisma.event.count()).toBe(1);
  });

  it.each([
    ["a negative price", { price: -10 }],
    ["negative seats", { seatsAvailable: -1 }],
    ["fractional seats", { seatsAvailable: 2.5 }],
    ["an unknown category", { category: "PICNIC" }],
    ["an invalid date", { dateTime: "not-a-date" }],
    ["a missing name", { name: "" }],
  ])("rejects %s with 400", async (_label, overrides) => {
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventPayload(overrides));

    expect(res.status).toBe(400);
    expect(await prisma.event.count()).toBe(0);
  });
});