import type { Booking, Event } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "../../errors/AppError";
import { toEventDto } from "../events/events.service";

// Remote database round-trips can be slow, so allow transactions extra time
const TX_OPTIONS = { maxWait: 10_000, timeout: 10_000 };

type BookingWithEvent = Booking & { event?: Event };

export function toBookingDto({ event, ...booking }: BookingWithEvent) {
  return {
    ...booking,
    totalPrice: booking.totalPrice.toNumber(),
    ...(event ? { event: toEventDto(event) } : {}),
  };
}

export async function bookTickets(userId: string, eventId: string, tickets: number) {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundError("Event not found");

    if (event.dateTime <= new Date()) {
      throw new ValidationError("This event has already started and can no longer be booked");
    }

    // Atomic check-and-decrement: the database only reduces seats if enough
    // remain, so two simultaneous bookings can never oversell the event.
    const reserved = await tx.event.updateMany({
      where: { id: eventId, seatsAvailable: { gte: tickets } },
      data: { seatsAvailable: { decrement: tickets } },
    });
    if (reserved.count === 0) {
      throw new ValidationError("Not enough seats available for this booking");
    }

    const booking = await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPrice: event.price.mul(tickets), // price at the time of booking
      },
    });
    return toBookingDto(booking);
  }, TX_OPTIONS);
}

export async function listUserBookings(userId: string) {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { bookedAt: "desc" },
  });
  return bookings.map(toBookingDto);
}

export async function cancelBooking(userId: string, bookingId: string) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });
    if (!booking) throw new NotFoundError("Booking not found");
    if (booking.userId !== userId) {
      throw new ForbiddenError("You can only cancel your own bookings");
    }
    if (booking.event.dateTime <= new Date()) {
      throw new ValidationError("This event has already started and the booking can no longer be cancelled");
    }

    // Only the request that flips CONFIRMED to CANCELLED gets to return the
    // seats, so a double click or a concurrent retry can't return them twice.
    const flipped = await tx.booking.updateMany({
      where: { id: bookingId, status: "CONFIRMED" },
      data: { status: "CANCELLED" },
    });
    if (flipped.count === 0) throw new ConflictError("This booking is already cancelled");

    await tx.event.update({
      where: { id: booking.eventId },
      data: { seatsAvailable: { increment: booking.tickets } },
    });

    const updated = await tx.booking.findUniqueOrThrow({
      where: { id: bookingId },
      include: { event: true },
    });
    return toBookingDto(updated);
  }, TX_OPTIONS);
}