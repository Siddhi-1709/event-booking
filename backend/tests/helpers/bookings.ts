import type { BookingStatus } from "@prisma/client";
import { prisma } from "../../src/lib/prisma";

interface BookingOverrides {
  tickets?: number;
  totalPrice?: number;
  status?: BookingStatus;
  bookedAt?: Date;
}

/** Inserts a booking straight into the database (bypasses the API). */
export async function createBookingInDb(
  userId: string,
  eventId: string,
  overrides: BookingOverrides = {},
) {
  return prisma.booking.create({
    data: { userId, eventId, tickets: 2, totalPrice: 3000, ...overrides },
  });
}