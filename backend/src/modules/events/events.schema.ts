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

export const searchSchema = z.object({
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.enum(Category).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
});

export type SearchFilters = z.infer<typeof searchSchema>;

export type EventInput = z.infer<typeof eventSchema>;

export const addSeatsSchema = z.object({
  seats: z
    .number("Seats must be a number")
    .int("Seats must be a whole number")
    .min(1, "Add at least 1 seat"),
});