import Redis from 'ioredis';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../..', '.env') });

// ── TTL constants (seconds) ──────────────────────────────────
export const TTL = {
  CAREERS: 3600,          // 1 hour
  SKILLS: 3600,           // 1 hour
  LEADERBOARD: 60,        // 1 minute
  USER_DASHBOARD: 120,    // 2 minutes
  USER_PROFILE: 300,      // 5 minutes
} as const;

// ── Redis client ─────────────────────────────────────────────
const redisUrl = process.env.UPSTASH_REDIS_URL || '';
const redisToken = process.env.UPSTASH_REDIS_TOKEN || '';

if (!redisUrl) {
  console.warn('⚠️  UPSTASH_REDIS_URL missing — Redis features disabled');
}

// Upstash Redis via ioredis: URL contains credentials when using REST,
// but for ioredis (TCP) we use the rediss:// URL with token as password.
export const redis = new Redis(redisUrl || 'redis://localhost:6379', {
  password: redisToken || undefined,
  maxRetriesPerRequest: null, // required by BullMQ
  enableReadyCheck: false,
  lazyConnect: true,
});

redis.on('error', (err) => {
  // Don't crash on Redis connection errors — degrade gracefully
  console.error('[Redis] connection error:', err.message);
});

// ── Cache helpers ────────────────────────────────────────────
export const cache = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const val = await redis.get(key);
      return val ? (JSON.parse(val) as T) : null;
    } catch {
      return null;
    }
  },

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    try {
      await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (err) {
      console.error('[Cache] set error:', err);
    }
  },

  async del(key: string): Promise<void> {
    try {
      await redis.del(key);
    } catch (err) {
      console.error('[Cache] del error:', err);
    }
  },

  async delPattern(pattern: string): Promise<void> {
    try {
      const keys = await redis.keys(pattern);
      if (keys.length) await redis.del(...keys);
    } catch (err) {
      console.error('[Cache] delPattern error:', err);
    }
  },
};

export default redis;
