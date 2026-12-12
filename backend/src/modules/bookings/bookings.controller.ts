import type { Request, Response } from "express";
import { currentUser } from "../../middleware/auth";
import { bookTickets, cancelBooking, listUserBookings } from "./bookings.service";

export async function book(req: Request<{ id: string }>, res: Response) {
  const { sub: userId } = currentUser(req);
  const booking = await bookTickets(userId, req.params.id, req.body.tickets);
  res.status(201).json({ booking });
}

export async function listMine(req: Request, res: Response) {
  const { sub: userId } = currentUser(req);
  const bookings = await listUserBookings(userId);
  res.json({ bookings });
}

export async function cancel(req: Request<{ id: string }>, res: Response) {
  const { sub: userId } = currentUser(req);
  const booking = await cancelBooking(userId, req.params.id);
  res.json({ booking });
}