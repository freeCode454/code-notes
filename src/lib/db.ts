import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const globalDB = globalThis as typeof globalThis & { notes?: PrismaClient };
export const db =
  globalDB.notes ??
  new PrismaClient({
    transactionOptions: { maxWait: 10000, timeout: 15000 },
    adapter: new PrismaPg({
      connectionString: process.env.DATABASE_URL,
      max: 5,
    }),
  });
if (process.env.NODE_ENV !== "production") globalDB.notes = db;
