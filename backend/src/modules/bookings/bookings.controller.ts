import type { Request, Response } from "express";
import { currentUser } from "../../middleware/auth";
import { bookTickets } from "./bookings.service";

export async function book(req: Request<{ id: string }>, res: Response) {
  const { sub: userId } = currentUser(req);
  const booking = await bookTickets(userId, req.params.id, req.body.tickets);
  res.status(201).json({ booking });
}