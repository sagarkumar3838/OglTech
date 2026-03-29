/**
 * Lambda: Questions
 * AWS equivalent → GET /questions (Lambda: GetQuestionsFunction)
 */

import { invoke } from './gatewayClient';

export interface Question {
  id: string;
  skill: string;
  level: string;
  type: 'mcq' | 'multi_select' | 'coding' | 'fill_blank';
  question: string;
  options?: string[];
  correct_answer: any;
  explanation?: string;
  code_snippet?: string;
}

export interface GetQuestionsParams {
  skill: string;
  level: string;
  limit?: number;
  type?: string;
}

export async function lambdaGetQuestions(params: GetQuestionsParams): Promise<Question[]> {
  const res = await invoke<never, Question[]>({
    path: '/questions',
    method: 'GET',
    queryParams: params as any,
  });
  if (res.error) throw new Error(res.error);
  return res.data ?? [];
}
