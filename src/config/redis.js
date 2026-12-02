import Redis from "ioredis";

/** @type {import("ioredis").Redis} */
export const redis = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: 2,
  enableReadyCheck: true
});

redis.on("error", (err) => {
  console.error("Redis error:", err.message);
});
