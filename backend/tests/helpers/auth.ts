import { randomUUID } from "crypto";
import type { Role } from "@prisma/client";
import { prisma } from "../../src/lib/prisma";
import { signToken } from "../../src/lib/jwt";

export async function createUserWithToken(role: Role = "USER") {
  const user = await prisma.user.create({
    data: {
      name: `${role} user`,
      email: `${randomUUID()}@test.com`,
      password: "not-used-in-these-tests",
      role,
    },
  });
  return { user, token: signToken({ sub: user.id, role: user.role }) };
}