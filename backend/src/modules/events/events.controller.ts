import type { Request, Response } from "express";
import { createEvent, listUpcomingEvents, searchEvents } from "./events.service";
import { parseOrThrow } from "../../middleware/validate";
import { searchSchema } from "./events.schema";

export async function create(req: Request, res: Response) {
  const event = await createEvent(req.body);
  res.status(201).json({ event });
}

export async function list(_req: Request, res: Response) {
  const events = await listUpcomingEvents();
  res.json({ events });
}

export async function search(req: Request, res: Response) {
  const filters = parseOrThrow(searchSchema, req.query);
  const events = await searchEvents(filters);
  res.json({ events });
}