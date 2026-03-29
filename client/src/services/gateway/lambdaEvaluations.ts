/**
 * Lambda: Evaluations / Scorecards
 * AWS equivalent → POST /evaluations, GET /evaluations/{userId} (Lambda: EvaluationsFunction)
 */

import { invoke } from './gatewayClient';

export interface EvaluationSubmission {
  user_id: string;
  skill: string;
  level: string;
  score: number;
  total_questions: number;
  answers: any[];
  career_id?: string;
}

export interface Scorecard extends EvaluationSubmission {
  id: string;
  created_at: string;
}

export async function lambdaSubmitEvaluation(submission: EvaluationSubmission): Promise<Scorecard> {
  const res = await invoke<EvaluationSubmission, Scorecard>({
    path: '/evaluations',
    method: 'POST',
    body: submission,
  });
  if (res.error) throw new Error(res.error);
  return res.data!;
}

export async function lambdaGetEvaluations(userId: string): Promise<Scorecard[]> {
  const res = await invoke<never, Scorecard[]>({
    path: '/evaluations/{userId}',
    method: 'GET',
    pathParams: { userId },
  });
  if (res.error) throw new Error(res.error);
  return res.data ?? [];
}
