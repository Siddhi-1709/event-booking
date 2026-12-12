import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "admin@example.com";
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("Set ADMIN_PASSWORD before running the seed");

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { name: "Admin", email, password: await bcrypt.hash(password, 10), role: "ADMIN" },
  });
  console.log(`Admin ready: ${email}`);
}

main().finally(() => prisma.$disconnect());