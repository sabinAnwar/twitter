// Bonus toolbox, chapter 4: a Redis cache in front of MongoDB.
// Only active when REDIS_URL is set (locally: docker run -p 6379:6379 redis,
// on Vercel: a hosted Redis such as Upstash). Without it, or when Redis is
// down, every helper quietly does nothing and the app reads MongoDB as before.
import Redis from "ioredis";

// Keep one client alive across hot reloads (same idea as the Mongoose connection)
const globalForRedis = globalThis as unknown as { redis?: Redis | null };

function createClient(): Redis | null {
  const url = process.env.REDIS_URL;
  if (!url) return null;

  const client = new Redis(url, {
    maxRetriesPerRequest: 1, // don't keep a request waiting for a broken Redis
    connectTimeout: 2000,
    enableOfflineQueue: false,
  });
  client.on("error", (error) => console.warn("[redis]", error.message));
  return client;
}

const redis = globalForRedis.redis ?? createClient();
if (process.env.NODE_ENV !== "production") globalForRedis.redis = redis;

export const redisEnabled = redis !== null;

export async function cacheGet(key: string): Promise<string | null> {
  if (!redis) return null;
  try {
    return await redis.get(key);
  } catch {
    return null; // Redis down → act like a cache miss
  }
}

export async function cacheSet(key: string, value: string, seconds: number): Promise<void> {
  if (!redis) return;
  try {
    await redis.set(key, value, "EX", seconds);
  } catch {
    // not cached this time, no problem
  }
}

export async function cacheDelete(...keys: string[]): Promise<void> {
  if (!redis || keys.length === 0) return;
  try {
    await redis.del(...keys);
  } catch {
    // the entry expires on its own after a short time anyway
  }
}
