import type { Event } from "@prisma/client";
import { prisma } from "../../lib/prisma";

/** Prisma returns money as Decimal; the API exposes it as a plain number. */
export function toEventDto(event: Event) {
  return { ...event, price: event.price.toNumber() };
}

export async function createEvent(input: any) {
  const event = await prisma.event.create({ data: input });
  return toEventDto(event);
}