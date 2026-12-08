import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile?.(".env.local");
} catch {}
try {
  process.loadEnvFile?.(".env");
} catch {}

const cliDatabaseUrl =
  process.env.DEALSCOUNT_POSTGRES_URL_NON_POOLING ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.DATABASE_URL ||
  process.env.DEALSCOUNT_POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.DEALSCOUNT_POSTGRES_URL ||
  "postgresql://user:password@localhost:5432/dealscout";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: cliDatabaseUrl,
  },
});
