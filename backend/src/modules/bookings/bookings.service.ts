import type { Booking, Event } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { NotFoundError, ValidationError } from "../../errors/AppError";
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