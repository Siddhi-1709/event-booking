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

describe("DELETE /api/events/:id", () => {
  it("lets an admin delete an event", async () => {
    const event = await createEventInDb();

    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(204);
    expect(await prisma.event.count()).toBe(0);
  });

  it("rejects a non-admin user with 403", async () => {
    const event = await createEventInDb();

    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(403);
    expect(await prisma.event.count()).toBe(1);
  });

  it("returns 404 for an event that does not exist", async () => {
    const res = await request(app)
      .delete("/api/events/does-not-exist")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(404);
  });
});