import { Router } from "express";
import { register, login } from "./auth.controller";
import { registerSchema, loginSchema } from "./auth.schema";
import { validateBody } from "../../middleware/validate";

export const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), register);
authRouter.post("/login", validateBody(loginSchema), login);