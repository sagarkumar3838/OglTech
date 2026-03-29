/**
 * Lambda: User Progress
 * AWS equivalent → GET/POST /progress (Lambda: UserProgressFunction)
 */

import { invoke } from './gatewayClient';

export interface UserProgress {
  id?: string;
  user_id: string;
  skill: string;
  level: string;
  score: number;
  completed_at?: string;
}

export async function lambdaGetProgress(userId: string): Promise<UserProgress[]> {
  const res = await invoke<never, UserProgress[]>({
    path: '/progress/{userId}',
    method: 'GET',
    pathParams: { userId },
  });
  if (res.error) throw new Error(res.error);
  return res.data ?? [];
}

export async function lambdaSaveProgress(progress: Omit<UserProgress, 'id'>): Promise<UserProgress> {
  const res = await invoke<typeof progress, UserProgress>({
    path: '/progress',
    method: 'POST',
    body: progress,
  });
  if (res.error) throw new Error(res.error);
  return res.data!;
}
