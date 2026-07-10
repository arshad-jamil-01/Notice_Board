import { PrismaClient } from "@prisma/client";

// Prevent creating a new PrismaClient on every hot-reload in development,
// which would otherwise exhaust the database's connection limit.
const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
