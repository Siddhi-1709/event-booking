import type { Request, Response } from "express";
import { createEvent } from "./events.service";

export async function create(req: Request, res: Response) {
  const event = await createEvent(req.body);
  res.status(201).json({ event });
}