import { z } from "zod";

export const bookTicketsSchema = z.object({
  tickets: z
    .number("Tickets must be a number")
    .int("Tickets must be a whole number")
    .min(1, "You must book at least 1 ticket"),
});