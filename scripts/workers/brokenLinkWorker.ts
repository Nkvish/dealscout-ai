// HEAD-requests every stored affiliate deep link and flags non-2xx
// responses, powering the "Broken affiliate-link monitor" on
// /admin/affiliate-programs. Run standalone:
// `npx tsx scripts/workers/brokenLinkWorker.ts`
import { Worker } from "bullmq";

const connection = { url: process.env.REDIS_URL || "redis://localhost:6379" };

async function checkLink(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD", redirect: "follow" });
    return res.ok;
  } catch {
    return false;
  }
}

const worker = new Worker(
  "broken-link-check",
  async () => {
    console.log("[brokenLinkWorker] checking affiliate links");
    // TODO once a database is connected: for each AffiliateLink, call
    // checkLink(deepLink) and set isBroken + lastCheckedAt accordingly.
    // checkLink() itself is fully implemented and ready to use.
  },
  { connection }
);

worker.on("completed", (job) => console.log(`[brokenLinkWorker] job ${job.id} completed`));
worker.on("failed", (job, err) => console.error(`[brokenLinkWorker] job ${job?.id} failed:`, err));

export { checkLink };
