import { z } from "zod";
import { Category } from "@prisma/client";

export const eventSchema = z.object({
  code: z.string().trim().min(1, "Event code is required").max(20).toUpperCase(),
  name: z.string().trim().min(1, "Name is required"),
  venue: z.string().trim().min(1, "Venue is required"),
  category: z.enum(Category),
  dateTime: z.coerce.date().refine((d) => !Number.isNaN(d.getTime()), "Invalid date"),
  price: z.number().nonnegative("Price cannot be negative"),
  seatsAvailable: z.number().int("Seats must be a whole number").nonnegative(),
});

export type EventInput = z.infer<typeof eventSchema>;