import { Queue } from 'bullmq';
import redis from './redis';

const connection = redis;

// ── AI Evaluation Queue ──────────────────────────────────────
// Processes coding + scenario AI scoring jobs
// Rate limited to 10/min to stay within Gemini free tier (15 req/min)
export const aiEvalQueue = new Queue('ai-eval', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: 100,
    removeOnFail: 200,
  },
});

// ── Notification Queue ───────────────────────────────────────
// Sends emails via Resend SMTP
export const notificationQueue = new Queue('notifications', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 },
    removeOnComplete: 50,
    removeOnFail: 100,
  },
});

// ── Leaderboard Queue ────────────────────────────────────────
// Recalculates leaderboard_cache after assessment completion
export const leaderboardQueue = new Queue('leaderboard', {
  connection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'fixed', delay: 3000 },
    removeOnComplete: 20,
    removeOnFail: 50,
  },
});

export const allQueues = [aiEvalQueue, notificationQueue, leaderboardQueue];
