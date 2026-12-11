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
});