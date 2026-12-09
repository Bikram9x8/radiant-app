import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { secureDbUrl } from "./db-url";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

// sslmode=require is written as verify-full (what pg already does), so pg stops logging its SSL warning (lib/db-url.ts)
const adapter = new PrismaPg({ connectionString: secureDbUrl(process.env.DATABASE_URL) });

export const prisma = globalForPrisma.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;