// Refreshes trend_scores from Google Trends / marketplace best-seller feeds
// / manual keyword lists. Run standalone: `npx tsx scripts/workers/trendRefreshWorker.ts`
import { Worker } from "bullmq";

const connection = { url: process.env.REDIS_URL || "redis://localhost:6379" };

const worker = new Worker(
  "trend-refresh",
  async () => {
    console.log("[trendRefreshWorker] refreshing trend scores");
    // TODO once a database is connected: for each TrendKeyword, pull a
    // fresh interest score from Google Trends' API (or the configured
    // trend source) and insert a new TrendScore row. Then recompute each
    // Product's trendScore from its associated keywords.
  },
  { connection }
);

worker.on("completed", (job) => console.log(`[trendRefreshWorker] job ${job.id} completed`));
worker.on("failed", (job, err) => console.error(`[trendRefreshWorker] job ${job?.id} failed:`, err));
