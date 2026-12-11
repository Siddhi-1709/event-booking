import { prisma } from "../../src/lib/prisma";


const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function eventPayload(overrides: Record<string, unknown> = {}) {
  return {
    code: "ROCK-001",
    name: "Rock Night",
    venue: "City Arena, Pune",
    category: "CONCERT",
    dateTime: new Date(Date.now() + ONE_WEEK_MS).toISOString(),
    price: 1500,
    seatsAvailable: 100,
    ...overrides,
  };
}


const DAY_MS = 24 * 60 * 60 * 1000;

export function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * DAY_MS);
}

let counter = 0;

/** Inserts an event straight into the database (bypasses the API). */
export async function createEventInDb(
  overrides: Partial<Parameters<typeof prisma.event.create>[0]["data"]> = {},
) {
  counter += 1;
  return prisma.event.create({
    data: {
      code: `EVT-${counter}`,
      name: "Rock Night",
      venue: "City Arena, Pune",
      category: "CONCERT",
      dateTime: daysFromNow(7),
      price: 1500,
      seatsAvailable: 100,
      ...overrides,
    },
  });
}