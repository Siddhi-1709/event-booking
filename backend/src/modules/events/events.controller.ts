import type { Request, Response } from "express";
import { createEvent, listUpcomingEvents } from "./events.service";

export async function create(req: Request, res: Response) {
  const event = await createEvent(req.body);
  res.status(201).json({ event });
}

export async function list(_req: Request, res: Response) {
  const events = await listUpcomingEvents();
  res.json({ events });
}