import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import { cancel, listMine } from "./bookings.controller";

export const bookingsRouter = Router();

bookingsRouter.use(authenticate);

bookingsRouter.get("/me", listMine);
bookingsRouter.post("/:id/cancel", cancel);