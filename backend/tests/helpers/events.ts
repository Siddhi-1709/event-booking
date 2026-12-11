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