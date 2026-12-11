import { Router } from "express";
import { authenticate, requireAdmin } from "../../middleware/auth";
import { create } from "./events.controller";

export const eventsRouter = Router();

eventsRouter.use(authenticate); // every events route requires login

eventsRouter.post("/", requireAdmin, create);