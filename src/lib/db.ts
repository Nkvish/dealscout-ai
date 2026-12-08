import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  pgPool?: Pool;
};

const EXAMPLE_PLACEHOLDER = "postgresql://user:password@localhost:5432/dealscout";

export function resolveDatabaseUrl(): string | undefined {
  const explicit = process.env.DATABASE_URL?.trim();
  const candidates = [
    explicit && explicit !== EXAMPLE_PLACEHOLDER ? explicit : undefined,
    process.env.DEALSCOUNT_POSTGRES_PRISMA_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.DEALSCOUNT_POSTGRES_URL,
    process.env.POSTGRES_URL,
    process.env.DEALSCOUNT_POSTGRES_URL_NON_POOLING,
    explicit,
  ];
  for (const val of candidates) {
    if (val && val.trim().length > 0) return val.trim();
  }
  return undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(resolveDatabaseUrl());
}

export function getPrisma(): PrismaClient | null {
  const connectionString = resolveDatabaseUrl();
  if (!connectionString) return null;

  if (!globalForPrisma.prisma) {
    const needsTlsBypass =
      connectionString.includes("supabase") ||
      connectionString.includes("pooler.") ||
      connectionString.includes("sslmode=require");

    const pool =
      globalForPrisma.pgPool ??
      new Pool({
        connectionString,
        ...(needsTlsBypass ? { ssl: { rejectUnauthorized: false } } : {}),
      });
    globalForPrisma.pgPool = pool;

    const adapter = new PrismaPg(pool);
    globalForPrisma.prisma = new PrismaClient({ adapter });
  }

  return globalForPrisma.prisma;
}
