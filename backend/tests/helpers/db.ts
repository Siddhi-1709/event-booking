import { prisma } from "../../src/lib/prisma";

export async function resetDb() {
  // Safety guard: never wipe a database that isn't the test one
  if (!process.env.DATABASE_URL?.includes("booking_test")) {
    throw new Error("resetDb refused: DATABASE_URL is not the test database");
  }
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}