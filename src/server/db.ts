import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const createClient = () =>
  new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const store = globalThis as unknown as { prisma?: ReturnType<typeof createClient> };
export const db = (store.prisma ??= createClient());