import { PrismaClient } from "@prisma/client";

// Singleton — מונע יצירת חיבורים כפולים ב-dev (hot reload)
const globalForPrisma = globalThis;
export const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
