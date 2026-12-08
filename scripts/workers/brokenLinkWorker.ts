// HEAD-requests every stored affiliate deep link and flags non-2xx
// responses, powering the "Broken affiliate-link monitor" on
// /admin/affiliate-programs. Run standalone:
// `npx tsx scripts/workers/brokenLinkWorker.ts`
import { Worker } from "bullmq";
import { getPrisma } from "../../src/lib/db";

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
    const prisma = getPrisma();
    console.log("[brokenLinkWorker] checking affiliate links");
    if (!prisma) return;

    const links = await prisma.affiliateLink.findMany();
    let broken = 0;
    for (const link of links) {
      const ok = await checkLink(link.deepLink);
      if (!ok) broken += 1;
      await prisma.affiliateLink.update({
        where: { id: link.id },
        data: { isBroken: !ok, lastCheckedAt: new Date() },
      });
    }
    await prisma.feedJobLog.create({
      data: {
        jobType: "broken-link-check",
        merchant: "All adapters",
        status: "success",
        message: `Checked ${links.length} affiliate links (${broken} broken)`,
      },
    });
  },
  { connection }
);

worker.on("completed", (job) => console.log(`[brokenLinkWorker] job ${job.id} completed`));
worker.on("failed", (job, err) => console.error(`[brokenLinkWorker] job ${job?.id} failed:`, err));

export { checkLink };
