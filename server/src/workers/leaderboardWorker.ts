import { Worker } from 'bullmq';
import * as Sentry from '@sentry/node';
import redis, { cache } from '../lib/redis';
import { supabaseAdmin } from '../lib/supabase';

export interface LeaderboardJobData {
  userId: string;
  assessmentId: string;
}

const PERIODS = ['daily', 'weekly', 'monthly', 'yearly', 'all_time'] as const;

// Use `any` cast — leaderboard_cache is not in the generated Database type
// because it's a cache table managed outside the main type definitions.
const db = supabaseAdmin as any;

async function recalculateLeaderboard(period: string): Promise<void> {
  const { data, error } = await db
    .from('cri_scores')
    .select(`
      user_id,
      overall_score,
      profiles!inner(name, avatar_url),
      careers!inner(name)
    `)
    .order('overall_score', { ascending: false })
    .limit(100);

  if (error) throw error;
  if (!data?.length) return;

  const rows = data.map((row: any, idx: number) => ({
    user_id: row.user_id,
    user_name: row.profiles?.name ?? 'Unknown',
    avatar_url: row.profiles?.avatar_url ?? null,
    career_name: row.careers?.name ?? null,
    overall_cri: row.overall_score,
    rank: idx + 1,
    prev_rank: null,
    period,
    updated_at: new Date().toISOString(),
  }));

  await db.from('leaderboard_cache').delete().eq('period', period);
  await db.from('leaderboard_cache').insert(rows);

  // Invalidate Redis cache for this period
  await cache.del(`leaderboard:${period}`);
}

export const leaderboardWorker = new Worker<LeaderboardJobData>(
  'leaderboard',
  async (_job) => {
    await Promise.all(PERIODS.map((p) => recalculateLeaderboard(p)));
    console.log('[leaderboardWorker] leaderboard recalculated for all periods');
  },
  {
    connection: redis,
    concurrency: 2,
  }
);

leaderboardWorker.on('failed', (job, err) => {
  console.error(`[leaderboardWorker] job ${job?.id} failed:`, err.message);
  Sentry.captureException(err, { extra: { jobId: job?.id } });
});
