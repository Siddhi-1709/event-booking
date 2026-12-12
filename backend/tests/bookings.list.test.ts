import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { resetDb } from "./helpers/db";
import { createUserWithToken } from "./helpers/auth";
import { createEventInDb, daysFromNow } from "./helpers/events";
import { createBookingInDb } from "./helpers/bookings";

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

describe("GET /api/bookings/me", () => {
  it("returns only the logged-in user's bookings, newest first, with event details", async () => {
    const me = await createUserWithToken();
    const someoneElse = await createUserWithToken();
    const rock = await createEventInDb({ name: "Rock Night" });
    const tech = await createEventInDb({ name: "Tech Summit" });

    const older = await createBookingInDb(me.user.id, rock.id, { bookedAt: daysFromNow(-2) });
    const newer = await createBookingInDb(me.user.id, tech.id, { bookedAt: daysFromNow(-1) });
    await createBookingInDb(someoneElse.user.id, rock.id);

    const res = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${me.token}`);

    expect(res.status).toBe(200);
    expect(res.body.bookings.map((b: { id: string }) => b.id)).toEqual([newer.id, older.id]);
    expect(res.body.bookings[0].event.name).toBe("Tech Summit");
    expect(res.body.bookings[0].totalPrice).toBe(3000);
  });

  it("returns an empty list when the user has no bookings", async () => {
    const { token } = await createUserWithToken();

    const res = await request(app).get("/api/bookings/me").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.bookings).toEqual([]);
  });

  it("requires login", async () => {
    const res = await request(app).get("/api/bookings/me");
    expect(res.status).toBe(401);
  });
});