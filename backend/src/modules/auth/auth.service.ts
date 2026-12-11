import bcrypt from "bcryptjs";
import type { User } from "@prisma/client";
import { prisma } from "../../lib/prisma";

const SALT_ROUNDS = 10;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export type PublicUser = Omit<User, "password">;

/** Strips the password hash so it never leaves the service layer. */
export function toPublicUser({ password: _password, ...user }: User): PublicUser {
  return user;
}

export async function registerUser(input: RegisterInput): Promise<PublicUser> {
  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: { name: input.name, email: input.email, password: passwordHash },
  });
  return toPublicUser(user);
}