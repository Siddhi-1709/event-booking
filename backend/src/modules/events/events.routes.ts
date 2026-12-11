import { Router } from "express";
import { authenticate, requireAdmin } from "../../middleware/auth";
import { validateBody } from "../../middleware/validate";
import { eventSchema } from "./events.schema";
import { create, list, search } from "./events.controller";

export const eventsRouter = Router();

eventsRouter.use(authenticate); // every events route requires login

eventsRouter.get("/", list);
eventsRouter.get("/search", search);
eventsRouter.post("/", requireAdmin, validateBody(eventSchema), create);