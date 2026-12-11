import type { Request, Response } from "express";
import {
  addSeats,
  createEvent,
  deleteEvent,
  listUpcomingEvents,
  searchEvents,
  updateEvent,
} from "./events.service";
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

export async function update(req: Request<{ id: string }>, res: Response) {
  const event = await updateEvent(req.params.id, req.body);
  res.json({ event });
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  await deleteEvent(req.params.id);
  res.status(204).send();
}

export async function increaseSeats(req: Request<{ id: string }>, res: Response) {
  const event = await addSeats(req.params.id, req.body.seats);
  res.json({ event });
}