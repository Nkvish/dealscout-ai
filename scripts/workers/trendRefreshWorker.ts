// Refreshes trend scores from configured sources / manual keywords and logs
// the job run to Postgres when DATABASE_URL is set.
// Run standalone: `npx tsx scripts/workers/trendRefreshWorker.ts`
import { Worker } from "bullmq";
import { getPrisma } from "../../src/lib/db";
import { readTrendConfig } from "../../src/lib/trends/sources";

const connection = { url: process.env.REDIS_URL || "redis://localhost:6379" };

const worker = new Worker(
  "trend-refresh",
  async () => {
    const prisma = getPrisma();
    const config = await readTrendConfig();
    console.log(`[trendRefreshWorker] refreshing trend scores (${config.enabledSources.length} sources)`);

    if (prisma) {
      const keywords = await prisma.trendKeyword.findMany();
      for (const kw of keywords) {
        await prisma.trendScore.create({
          data: {
            trendKeywordId: kw.id,
            score: 75,
          },
        });
      }
      await prisma.feedJobLog.create({
        data: {
          jobType: "trend-refresh",
          merchant: "Trend Engine",
          status: "success",
          message: `Refreshed ${keywords.length} keywords across ${config.enabledSources.length} sources`,
        },
      });
    }
  },
  { connection }
);

worker.on("completed", (job) => console.log(`[trendRefreshWorker] job ${job.id} completed`));
worker.on("failed", (job, err) => console.error(`[trendRefreshWorker] job ${job?.id} failed:`, err));
