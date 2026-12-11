import type { Event } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { isUniqueViolation } from "../../lib/prismaErrors";
import { ConflictError } from "../../errors/AppError";
import type { EventInput } from "./events.schema";

export function toEventDto(event: Event) {
  return { ...event, price: event.price.toNumber() };
}

export async function createEvent(input: EventInput) {
  try {
    const event = await prisma.event.create({ data: input });
    return toEventDto(event);
  } catch (err) {
    if (isUniqueViolation(err)) {
      throw new ConflictError(`Event code "${input.code}" already exists`);
    }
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