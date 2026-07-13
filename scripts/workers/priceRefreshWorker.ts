// Refreshes offer prices/stock/discount across every configured affiliate
// adapter. Run as a standalone process: `npx tsx scripts/workers/priceRefreshWorker.ts`
// (see docker-compose.yml for the containerized version).
import { Worker } from "bullmq";
import { affiliateAdapters } from "../../src/lib/affiliates";

const connection = { url: process.env.REDIS_URL || "redis://localhost:6379" };

const worker = new Worker(
  "price-refresh",
  async () => {
    console.log(`[priceRefreshWorker] starting refresh across ${affiliateAdapters.length} adapters`);
    for (const adapter of affiliateAdapters) {
      if (!adapter.isConfigured()) {
        console.log(`[priceRefreshWorker] skipping ${adapter.merchantName} (mock mode)`);
        continue;
      }
      try {
        // TODO once a database is connected: for each Product, call
        // adapter.fetchOffers(product's merchant SKU) and upsert into the
        // Offer + PriceHistory tables via Prisma.
        console.log(`[priceRefreshWorker] would refresh ${adapter.merchantName} offers here`);
      } catch (err) {
        console.error(`[priceRefreshWorker] ${adapter.merchantName} failed:`, err);
      }
    }
  },
  { connection }
);

worker.on("completed", (job) => console.log(`[priceRefreshWorker] job ${job.id} completed`));
worker.on("failed", (job, err) => console.error(`[priceRefreshWorker] job ${job?.id} failed:`, err));
