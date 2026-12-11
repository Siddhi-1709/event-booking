import { Router } from "express";
import { authenticate, requireAdmin } from "../../middleware/auth";
import { validateBody } from "../../middleware/validate";
import { eventSchema } from "./events.schema";
import { create, list, remove, search, update } from "./events.controller";
import { bookTicketsSchema } from "../bookings/bookings.schema";
import { book } from "../bookings/bookings.controller";

export const eventsRouter = Router();

eventsRouter.use(authenticate); // every events route requires login

eventsRouter.get("/", list);
eventsRouter.get("/search", search);
eventsRouter.post("/", requireAdmin, validateBody(eventSchema), create);
eventsRouter.put("/:id", requireAdmin, validateBody(eventSchema), update);
eventsRouter.delete("/:id", requireAdmin, remove);

eventsRouter.post("/:id/book", validateBody(bookTicketsSchema), book);