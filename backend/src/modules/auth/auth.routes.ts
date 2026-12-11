import { Router } from "express";
import { register } from "./auth.controller";
import { registerSchema } from "./auth.schema";
import { validateBody } from "../../middleware/validate";

export const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), register);