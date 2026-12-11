let redis = null;

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  const { Redis } = require("@upstash/redis");
  redis = Redis.fromEnv();
}

const getCache = async (key) => {
  if (!redis) return null;
  try {
    return await redis.get(key);
  } catch {
    return null;
  }
};

const setCache = async (key, value, ttlSeconds = 300) => {
  if (!redis) return;
  try {
    await redis.set(key, value, { ex: ttlSeconds });
  } catch {
    // Non-fatal: cache miss on next request
  }
};

const invalidateAnalyticsCache = async (ownerId) => {
  if (!redis) return;
  try {
    await redis.del(`analytics:dashboard:${ownerId}`, `analytics:charts:${ownerId}`);
  } catch {
    // Non-fatal
  }
};

module.exports = { getCache, setCache, invalidateAnalyticsCache };