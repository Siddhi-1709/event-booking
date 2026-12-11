import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { resetDb } from "./helpers/db";

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

describe("POST /api/auth/register", () => {
  it("creates a user and returns it without the password", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Siddhi", email: "siddhi@test.com", password: "secret123" });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      name: "Siddhi",
      email: "siddhi@test.com",
      role: "USER",
    });
    expect(res.body.user.password).toBeUndefined();
  });
    it("rejects a duplicate email with 409", async () => {
    const user = { name: "Siddhi", email: "siddhi@test.com", password: "secret123" };
    await request(app).post("/api/auth/register").send(user);

    const res = await request(app).post("/api/auth/register").send(user);

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });
});