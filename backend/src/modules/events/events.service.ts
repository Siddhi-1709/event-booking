import { Prisma, type Event } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { isNotFound, isUniqueViolation } from "../../lib/prismaErrors";
import { ConflictError, NotFoundError } from "../../errors/AppError";
import type { EventInput, SearchFilters } from "./events.schema";

/** Prisma returns money as Decimal; the API exposes it as a plain number. */
export function toEventDto(event: Event) {
  return { ...event, price: event.price.toNumber() };
}

const duplicateCodeError = (code: string) =>
  new ConflictError(`Event code "${code}" already exists`);

export async function createEvent(input: EventInput) {
  try {
    const event = await prisma.event.create({ data: input });
    return toEventDto(event);
  } catch (err) {
    if (isUniqueViolation(err)) throw duplicateCodeError(input.code);
    throw err;
  }
}

export async function updateEvent(id: string, input: EventInput) {
  try {
    const event = await prisma.event.update({ where: { id }, data: input });
    return toEventDto(event);
  } catch (err) {
    if (isNotFound(err)) throw new NotFoundError("Event not found");
    if (isUniqueViolation(err)) throw duplicateCodeError(input.code);
    throw err;
  }
}

export async function deleteEvent(id: string) {
  try {
    await prisma.event.delete({ where: { id } });
  } catch (err) {
    if (isNotFound(err)) throw new NotFoundError("Event not found");
    throw err;
  }
}

export async function listUpcomingEvents() {
  const events = await prisma.event.findMany({
    where: { dateTime: { gt: new Date() } },
    orderBy: { dateTime: "asc" },
  });
  return events.map(toEventDto);
}

/** Search is limited to upcoming events, since past events can't be booked. */
export async function searchEvents(filters: SearchFilters) {
  const { name, venue, category, from, to, minPrice, maxPrice } = filters;

  const where: Prisma.EventWhereInput = {
    AND: [
      { dateTime: { gt: new Date() } },
      name ? { name: { contains: name, mode: "insensitive" } } : {},
      venue ? { venue: { contains: venue, mode: "insensitive" } } : {},
      category ? { category } : {},
      from ? { dateTime: { gte: from } } : {},
      to ? { dateTime: { lte: to } } : {},
      minPrice !== undefined ? { price: { gte: minPrice } } : {},
      maxPrice !== undefined ? { price: { lte: maxPrice } } : {},
    ],
  };

  const events = await prisma.event.findMany({ where, orderBy: { dateTime: "asc" } });
  return events.map(toEventDto);
}

export async function addSeats(id: string, seats: number) {
  try {
    const event = await prisma.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });
    return toEventDto(event);
  } catch (err) {
    if (isNotFound(err)) throw new NotFoundError("Event not found");
    throw err;
  }
}