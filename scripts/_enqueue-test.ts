import { Queue } from "bullmq";
const q = new Queue("price-refresh", { connection: { url: process.env.REDIS_URL! } });
q.add("refresh-all-offers", {}).then((job) => {
  console.log("Enqueued job", job.id);
  process.exit(0);
});
