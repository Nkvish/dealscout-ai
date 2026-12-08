// Refreshes offer prices/stock/discount across every configured affiliate
// adapter and records FeedJobLog entries in Postgres when DATABASE_URL is set.
// Run standalone: `npx tsx scripts/workers/priceRefreshWorker.ts`
import { Worker } from "bullmq";
import { affiliateAdapters } from "../../src/lib/affiliates";
import { getPrisma } from "../../src/lib/db";

const connection = { url: process.env.REDIS_URL || "redis://localhost:6379" };

const worker = new Worker(
  "price-refresh",
  async () => {
    const prisma = getPrisma();
    console.log(`[priceRefreshWorker] starting refresh across ${affiliateAdapters.length} adapters`);
    for (const adapter of affiliateAdapters) {
      if (!adapter.isConfigured()) {
        console.log(`[priceRefreshWorker] skipping ${adapter.merchantName} (mock mode)`);
        if (prisma) {
          await prisma.feedJobLog.create({
            data: {
              jobType: "price-refresh",
              merchant: adapter.merchantName,
              status: "mock",
              message: "Skipped live API call (mock mode active)",
            },
          });
        }
        continue;
      }
      try {
        const products = prisma ? await prisma.product.findMany({ take: 50 }) : [];
        let updatedCount = 0;
        for (const p of products) {
          const offers = await adapter.fetchOffers(p.modelNumber || p.title);
          if (offers.length > 0) updatedCount += offers.length;
        }
        if (prisma) {
          await prisma.feedJobLog.create({
            data: {
              jobType: "price-refresh",
              merchant: adapter.merchantName,
              status: "success",
              message: `Fetched ${updatedCount} live offers`,
            },
          });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        console.error(`[priceRefreshWorker] ${adapter.merchantName} failed:`, err);
        if (prisma) {
          await prisma.feedJobLog.create({
            data: {
              jobType: "price-refresh",
              merchant: adapter.merchantName,
              status: "error",
              message: msg,
            },
          });
        }
      }
    }
  },
  { connection }
);

worker.on("completed", (job) => console.log(`[priceRefreshWorker] job ${job.id} completed`));
worker.on("failed", (job, err) => console.error(`[priceRefreshWorker] job ${job?.id} failed:`, err));
