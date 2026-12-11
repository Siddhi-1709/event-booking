import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, password: hashed } });
  const { password: _password, ...safeUser } = user;
  res.status(201).json({ user: safeUser });
});