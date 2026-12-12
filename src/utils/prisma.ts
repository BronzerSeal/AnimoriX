// import { PrismaClient } from "@/generated/prisma/client";
// import { withAccelerate } from "@prisma/extension-accelerate";

// const prisma = new PrismaClient({
//   accelerateUrl: process.env.DATABASE_URL!,
// }).$extends(withAccelerate());

// export default prisma;
//------------------------------------------------------
// const prisma = new PrismaClient({
//   accelerateUrl: process.env.DATABASE_URL!,
// }).$extends(withAccelerate());
//------------------------------------------------------

import { PrismaClient } from "@/generated/prisma/client";
import { withAccelerate } from "@prisma/extension-accelerate";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

const usesAccelerate = process.env.DATABASE_URL?.startsWith("prisma+");

const prisma = usesAccelerate
  ? new PrismaClient({
      accelerateUrl: process.env.DATABASE_URL!, // prisma+postgres://
    }).$extends(withAccelerate())
  : globalForPrisma.prisma ||
    new PrismaClient({
      adapter,
    });

export default prisma;
