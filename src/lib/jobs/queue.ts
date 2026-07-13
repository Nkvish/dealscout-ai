import { Queue } from "bullmq";

// BullMQ queues, backed by Redis (REDIS_URL). Each queue corresponds to one
// of the spec's scheduled jobs. Workers that process these queues live in
// scripts/workers/ and run as separate long-lived processes (see
// docker-compose.yml) — they are NOT started by the Next.js server itself.

function redisConnection() {
  const url = process.env.REDIS_URL;
  if (!url) {
    throw new Error("REDIS_URL is not set — required for background jobs. See .env.example.");
  }
  return { url };
}

export function getQueues() {
  const connection = redisConnection();
  return {
    priceRefresh: new Queue("price-refresh", { connection }),
    trendRefresh: new Queue("trend-refresh", { connection }),
    brokenLinkCheck: new Queue("broken-link-check", { connection }),
  };
}

// Call this once at deploy time (e.g. in a release script) to set up the
// recurring schedule. Idempotent — BullMQ dedupes repeatable jobs by key.
export async function scheduleRecurringJobs() {
  const queues = getQueues();

  await queues.priceRefresh.add(
    "refresh-all-offers",
    {},
    { repeat: { pattern: "0 */6 * * *" } } // every 6 hours
  );

  await queues.trendRefresh.add(
    "refresh-trend-scores",
    {},
    { repeat: { pattern: "0 3 * * *" } } // daily at 3am
  );

  await queues.brokenLinkCheck.add(
    "check-affiliate-links",
    {},
    { repeat: { pattern: "0 */12 * * *" } } // every 12 hours
  );
}
