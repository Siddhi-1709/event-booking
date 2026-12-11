import { Prisma } from "@prisma/client";

function hasPrismaCode(err: unknown, code: string): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}

/** A unique constraint was violated (e.g. duplicate email or event code). */
export function isUniqueViolation(err: unknown): boolean {
  return hasPrismaCode(err, "P2002");
}

/** The record to update or delete does not exist. */
export function isNotFound(err: unknown): boolean {
  return hasPrismaCode(err, "P2025");
}