// ── ai_eval_ table types (match schema exactly) ───────────────────────────────

export interface AiEvalMcqQuestion {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  difficulty: string;
  category: string;
  explanation: string | null;
  created_at: string;
  updated_at: string;
}

export interface AiEvalSession {
  id: string;
  user_id: string;
  assessment_type: 'mcq' | 'coding' | 'scenario';
  status: 'active' | 'paused' | 'completed' | 'terminated';
  skill: string | null;
  level: string | null;
  started_at: string;
  completed_at: string | null;
  tab_switches: number;
  created_at: string;
}

export interface AiEvalResult {
  id: string;
  session_id: string;
  user_id: string;
  assessment_type: 'mcq' | 'coding' | 'scenario';
  total_score: number | null;
  mcq_score: number | null;
  coding_score: number | null;
  scenario_score: number | null;
  cri_score: number | null;
  percentile: number | null;
  time_taken_minutes: number | null;
  completion_status: 'completed' | 'partial' | 'abandoned';
  created_at: string;
}

export interface AiEvalCodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  language: string;
  starter_code: string | null;
  time_limit_seconds: number;
  memory_limit_mb: number;
  created_at: string;
  updated_at: string;
}

export interface AiEvalScenario {
  id: string;
  title: string;
  description: string;
  scenario_text: string;
  difficulty: string;
  category: string;
  time_limit_minutes: number;
  created_at: string;
  updated_at: string;
}

export interface AiEvalWarning {
  id: string;
  user_id: string;
  session_id: string | null;
  violation_type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string | null;
  resolved: boolean;
  created_at: string;
}

export interface AiEvalScoringConfig {
  id: string;
  config_name: string;
  mf_factor: number;
  balance_factor: number;
  composite_weight: number;
  is_active: boolean;
  description: string | null;
  created_at: string;
  updated_at: string;
}

// ── Legacy practice_questions / careers ───────────────────────────────────────

export interface PracticeQuestion {
  id: string;
  skill: string;
  level: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  explanation: string;
  question_type: string;
  difficulty_score: number;
  points: number;
  time_limit: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Career {
  id: string;
  name: string;
  description: string;
  experience_level: string;
  skills: { name: string; required: boolean }[];
  created_at: string;
  updated_at: string;
  icon_name: string | null;
}

export type AdminView =
  | 'mcq_questions'
  | 'sessions'
  | 'results'
  | 'cri'
  | 'coding_problems'
  | 'scenarios'
  | 'warnings'
  | 'scoring_config'
  | 'practice_questions'
  | 'careers';
