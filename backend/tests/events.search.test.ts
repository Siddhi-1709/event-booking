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
  await createEventInDb({ name: "Rock Night", venue: "City Arena, Pune", category: "CONCERT", price: 1500, dateTime: daysFromNow(5) });
  await createEventInDb({ name: "Tech Summit", venue: "Expo Centre, Mumbai", category: "CONFERENCE", price: 3000, dateTime: daysFromNow(20) });
  await createEventInDb({ name: "Cricket Final", venue: "Stadium, Pune", category: "SPORTS", price: 800, dateTime: daysFromNow(40) });
});
afterAll(() => prisma.$disconnect());

const day = (n: number) => daysFromNow(n).toISOString();

describe("GET /api/events/search", () => {
  it.each([
    ["name (case-insensitive)", { name: "rock" }, ["Rock Night"]],
    ["venue", { venue: "pune" }, ["Rock Night", "Cricket Final"]],
    ["category", { category: "SPORTS" }, ["Cricket Final"]],
    ["date range", { from: day(10), to: day(30) }, ["Tech Summit"]],
    ["price range", { minPrice: "1000", maxPrice: "2000" }, ["Rock Night"]],
    ["combined filters", { venue: "pune", maxPrice: "1000" }, ["Cricket Final"]],
  ])("filters by %s", async (_label, query, expectedNames) => {
    const res = await request(app)
      .get("/api/events/search")
      .query(query)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events.map((e: { name: string }) => e.name)).toEqual(expectedNames);
  });

  it("rejects an unknown category with 400", async () => {
    const res = await request(app)
      .get("/api/events/search")
      .query({ category: "PICNIC" })
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(400);
  });
});