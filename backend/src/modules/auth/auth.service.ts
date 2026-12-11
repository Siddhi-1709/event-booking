import bcrypt from "bcryptjs";
import type { User } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { Prisma } from "@prisma/client";
import { ConflictError, UnauthorizedError } from "../../errors/AppError";
import { signToken } from "../../lib/jwt";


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
  try {
    const user = await prisma.user.create({
      data: { name: input.name, email: input.email, password: passwordHash },
    });
    return toPublicUser(user);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ConflictError("Email is already registered");
    }
    throw err;
  }
}

export interface LoginInput {
  email: string;
  password: string;
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const passwordMatches = user ? await bcrypt.compare(input.password, user.password) : false;

  if (!user || !passwordMatches) {
    // Same message for both cases so attackers can't discover which emails exist
    throw new UnauthorizedError("Invalid email or password");
  }

  return {
    token: signToken({ sub: user.id, role: user.role }),
    user: toPublicUser(user),
  };

}