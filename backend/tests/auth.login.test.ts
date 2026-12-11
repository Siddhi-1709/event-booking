import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { verifyToken } from "../src/lib/jwt";
import { registerUser } from "../src/modules/auth/auth.service";
import { resetDb } from "./helpers/db";

const credentials = { email: "siddhi@test.com", password: "secret123" };

beforeEach(async () => {
  await resetDb();
  await registerUser({ name: "Siddhi", ...credentials });
});
afterAll(() => prisma.$disconnect());

describe("POST /api/auth/login", () => {
  it("returns a JWT carrying the user's id and role", async () => {
    const res = await request(app).post("/api/auth/login").send(credentials);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(credentials.email);
    expect(res.body.user.password).toBeUndefined();

    const payload = verifyToken(res.body.token);
    expect(payload.sub).toBe(res.body.user.id);
    expect(payload.role).toBe("USER");
  });
    it.each([
    ["a wrong password", { ...credentials, password: "wrong-password" }],
    ["an unknown email", { email: "nobody@test.com", password: "secret123" }],
  ])("rejects %s with 401 and a generic message", async (_label, body) => {
    const res = await request(app).post("/api/auth/login").send(body);

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Invalid email or password");
    expect(res.body.token).toBeUndefined();
  });
});