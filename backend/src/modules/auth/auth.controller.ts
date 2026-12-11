import type { Request, Response } from "express";
import { registerUser, loginUser } from "./auth.service";


export async function register(req: Request, res: Response) {
  const user = await registerUser(req.body);
  res.status(201).json({ user });
}

export async function login(req: Request, res: Response) {
  const result = await loginUser(req.body);
  res.status(200).json(result);
}