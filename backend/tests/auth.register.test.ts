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

  it.each([
    ["a missing name", { email: "a@test.com", password: "secret123" }],
    ["an invalid email", { name: "A", email: "not-an-email", password: "secret123" }],
    ["a short password", { name: "A", email: "a@test.com", password: "123" }],
  ])("rejects %s with 400 and creates no user", async (_label, body) => {
    const res = await request(app).post("/api/auth/register").send(body);

    expect(res.status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
  });
});