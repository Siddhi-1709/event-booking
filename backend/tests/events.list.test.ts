import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { resetDb } from "./helpers/db";
import { createUserWithToken } from "./helpers/auth";
import { createEventInDb, daysFromNow } from "./helpers/events";

let userToken: string;

beforeEach(async () => {
  await resetDb();
  userToken = (await createUserWithToken()).token;
});
afterAll(() => prisma.$disconnect());

describe("GET /api/events", () => {
  it("returns only upcoming events, soonest first", async () => {
    await createEventInDb({ name: "Later", dateTime: daysFromNow(10) });
    await createEventInDb({ name: "Already happened", dateTime: daysFromNow(-1) });
    await createEventInDb({ name: "Sooner", dateTime: daysFromNow(2) });

    const res = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events.map((e: { name: string }) => e.name)).toEqual(["Sooner", "Later"]);
  });

  it("requires login", async () => {
    const res = await request(app).get("/api/events");
    expect(res.status).toBe(401);
  });
});