export type AssessmentPhase = 'setup' | 'mcq' | 'coding' | 'scenario' | 'submitting' | 'completed';

export interface MCQQuestion {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  difficulty: 'easy' | 'medium' | 'hard';
  explanation?: string;
}

export interface CodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  language: string;
  starter_code: string;
  test_cases: Array<{ input: string; expected_output: string }>;
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  scenario_text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  evaluation_criteria: Record<string, number>;
}

export interface AssessmentSession {
  id: string;
  userId: string;
  career: string;
  skill: string;
  phase: AssessmentPhase;
  startTime: number;
  mcqResponses: Record<string, string>;
  codingSubmissions: Record<string, string>;
  scenarioResponses: Record<string, string>;
  violations: number;
}
