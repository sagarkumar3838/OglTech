import { supabase } from '../../../config/supabase';
import type {
  AiEvalMcqQuestion, AiEvalSession, AiEvalResult,
  AiEvalCodingProblem, AiEvalScenario, AiEvalWarning,
  AiEvalScoringConfig, PracticeQuestion, Career,
} from './types';

// ── Generic paginated fetch ───────────────────────────────────────────────────

export interface Page<T> { rows: T[]; total: number; }

async function fetchPage<T>(
  table: string,
  columns: string,
  page: number,
  pageSize: number,
  filters: Record<string, string> = {},
  search?: { column: string; value: string },
  orderBy = 'created_at',
): Promise<Page<T>> {
  let q = supabase.from(table).select(columns, { count: 'exact' });
  Object.entries(filters).forEach(([k, v]) => { if (v !== 'all') q = (q as any).eq(k, v); });
  if (search?.value.trim()) q = (q as any).ilike(search.column, `%${search.value.trim()}%`);
  const { data, error, count } = await (q as any)
    .order(orderBy, { ascending: false })
    .range(page * pageSize, page * pageSize + pageSize - 1);
  if (error) throw new Error(error.message);
  return { rows: (data as T[]) ?? [], total: count ?? 0 };
}

// ── ai_eval_mcq_questions ─────────────────────────────────────────────────────

export async function fetchMcqQuestions(
  page: number, size: number,
  filters: { difficulty: string; category: string; search: string },
): Promise<Page<AiEvalMcqQuestion>> {
  return fetchPage<AiEvalMcqQuestion>(
    'ai_eval_mcq_questions',
    'id,question_text,option_a,option_b,option_c,option_d,correct_answer,difficulty,category,explanation,created_at,updated_at',
    page, size,
    { difficulty: filters.difficulty, category: filters.category },
    { column: 'question_text', value: filters.search },
  );
}

export async function deleteMcqQuestion(id: string) {
  const { error } = await supabase.from('ai_eval_mcq_questions').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function seedMcqQuestions() {
  const samples: Omit<AiEvalMcqQuestion, 'id' | 'created_at' | 'updated_at'>[] = [
    { question_text: 'What does HTML stand for?', option_a: 'Hyper Text Markup Language', option_b: 'High Tech Modern Language', option_c: 'Hyper Transfer Markup Language', option_d: 'Home Tool Markup Language', correct_answer: 'A', difficulty: 'easy', category: 'HTML', explanation: 'HTML stands for Hyper Text Markup Language.' },
    { question_text: 'Which CSS property controls text size?', option_a: 'text-size', option_b: 'font-size', option_c: 'text-style', option_d: 'font-style', correct_answer: 'B', difficulty: 'easy', category: 'CSS', explanation: 'font-size controls the size of text.' },
    { question_text: 'What is the output of typeof null in JavaScript?', option_a: '"null"', option_b: '"undefined"', option_c: '"object"', option_d: '"boolean"', correct_answer: 'C', difficulty: 'medium', category: 'JavaScript', explanation: 'typeof null returns "object" — a known JS quirk.' },
    { question_text: 'Which hook is used for side effects in React?', option_a: 'useState', option_b: 'useCallback', option_c: 'useEffect', option_d: 'useMemo', correct_answer: 'C', difficulty: 'medium', category: 'React', explanation: 'useEffect runs side effects after render.' },
    { question_text: 'What does Big O notation O(1) mean?', option_a: 'Linear time', option_b: 'Constant time', option_c: 'Quadratic time', option_d: 'Logarithmic time', correct_answer: 'B', difficulty: 'hard', category: 'Algorithms', explanation: 'O(1) means the operation takes constant time regardless of input size.' },
  ];
  const { error } = await supabase.from('ai_eval_mcq_questions').insert(samples);
  if (error) throw new Error(error.message);
}

// ── ai_eval_assessment_sessions ───────────────────────────────────────────────

export async function fetchSessions(
  page: number, size: number,
  filters: { status: string; assessment_type: string; search: string },
): Promise<Page<AiEvalSession>> {
  return fetchPage<AiEvalSession>(
    'ai_eval_assessment_sessions',
    'id,user_id,assessment_type,status,skill,level,started_at,completed_at,tab_switches,created_at',
    page, size,
    { status: filters.status, assessment_type: filters.assessment_type },
    { column: 'skill', value: filters.search },
    'started_at',
  );
}

// ── ai_eval_results ───────────────────────────────────────────────────────────

export async function fetchResults(
  page: number, size: number,
  filters: { assessment_type: string; completion_status: string },
): Promise<Page<AiEvalResult>> {
  return fetchPage<AiEvalResult>(
    'ai_eval_results',
    'id,session_id,user_id,assessment_type,total_score,mcq_score,coding_score,scenario_score,cri_score,percentile,time_taken_minutes,completion_status,created_at',
    page, size,
    { assessment_type: filters.assessment_type, completion_status: filters.completion_status },
  );
}

// ── ai_eval_coding_problems ───────────────────────────────────────────────────

export async function fetchCodingProblems(
  page: number, size: number,
  filters: { difficulty: string; language: string; search: string },
): Promise<Page<AiEvalCodingProblem>> {
  return fetchPage<AiEvalCodingProblem>(
    'ai_eval_coding_problems',
    'id,title,description,difficulty,language,starter_code,time_limit_seconds,memory_limit_mb,created_at,updated_at',
    page, size,
    { difficulty: filters.difficulty, language: filters.language },
    { column: 'title', value: filters.search },
  );
}

// ── ai_eval_scenarios ─────────────────────────────────────────────────────────

export async function fetchScenarios(
  page: number, size: number,
  filters: { difficulty: string; category: string; search: string },
): Promise<Page<AiEvalScenario>> {
  return fetchPage<AiEvalScenario>(
    'ai_eval_scenarios',
    'id,title,description,scenario_text,difficulty,category,time_limit_minutes,created_at,updated_at',
    page, size,
    { difficulty: filters.difficulty, category: filters.category },
    { column: 'title', value: filters.search },
  );
}

// ── ai_eval_warnings ──────────────────────────────────────────────────────────

export async function fetchWarnings(
  page: number, size: number,
  filters: { severity: string; resolved: string },
): Promise<Page<AiEvalWarning>> {
  let q = supabase
    .from('ai_eval_warnings')
    .select('id,user_id,session_id,violation_type,severity,description,resolved,created_at', { count: 'exact' });
  if (filters.severity !== 'all') q = q.eq('severity', filters.severity);
  if (filters.resolved !== 'all') q = q.eq('resolved', filters.resolved === 'true');
  const { data, error, count } = await q
    .order('created_at', { ascending: false })
    .range(page * size, page * size + size - 1);
  if (error) throw new Error(error.message);
  return { rows: (data as AiEvalWarning[]) ?? [], total: count ?? 0 };
}

// ── ai_eval_scoring_config ────────────────────────────────────────────────────

export async function fetchScoringConfig(): Promise<AiEvalScoringConfig[]> {
  const { data, error } = await supabase
    .from('ai_eval_scoring_config')
    .select('*')
    .order('created_at');
  if (error) throw new Error(error.message);
  return (data as AiEvalScoringConfig[]) ?? [];
}

// ── practice_questions ────────────────────────────────────────────────────────

export async function fetchPracticeQuestions(
  page: number, size: number,
  filters: { skill: string; level: string; type: string; search: string },
): Promise<Page<PracticeQuestion>> {
  return fetchPage<PracticeQuestion>(
    'practice_questions',
    'id,skill,level,question_text,question_type,difficulty_score,points,is_active,correct_answer,created_at,updated_at',
    page, size,
    { skill: filters.skill, level: filters.level, question_type: filters.type },
    { column: 'question_text', value: filters.search },
  );
}

export async function deletePracticeQuestion(id: string) {
  const { error } = await supabase.from('practice_questions').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function togglePracticeQuestionActive(id: string, current: boolean) {
  const { error } = await supabase.from('practice_questions').update({ is_active: !current }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchPracticeFilterOptions() {
  const { data } = await supabase.from('practice_questions').select('skill,level,question_type');
  const skills = [...new Set((data ?? []).map((r: any) => r.skill))].sort() as string[];
  const levels = [...new Set((data ?? []).map((r: any) => r.level))].sort() as string[];
  const types  = [...new Set((data ?? []).map((r: any) => r.question_type))].sort() as string[];
  return { skills, levels, types };
}

// ── careers ───────────────────────────────────────────────────────────────────

export async function fetchCareers(): Promise<Career[]> {
  const { data, error } = await supabase.from('careers').select('*').order('name');
  if (error) throw new Error(error.message);
  return (data as Career[]) ?? [];
}
