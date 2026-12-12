import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const password = await bcrypt.hash("123456", 10);

await prisma.user.upsert({
  where: { email: "test@example.com" },
  update: { password },
  create: {
    email: "test@example.com",
    password,
    name: "E2E Test User",
  },
});

await prisma.$disconnect();
