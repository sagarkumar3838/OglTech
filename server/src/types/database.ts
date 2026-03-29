export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// ── Shared enums ────────────────────────────────────────────
export type UserRole = 'user' | 'admin'
export type QuestionType = 'mcq' | 'coding' | 'scenario'

// Covers both naming conventions used across tables:
// MCQ questions use: 'easy' | 'medium' | 'hard'
// Coding/scenario questions use: 'beginner' | 'intermediate' | 'advanced'
export type Difficulty = 'easy' | 'medium' | 'hard' | 'beginner' | 'intermediate' | 'advanced'

export type AssessmentStatus = 'in_progress' | 'completed' | 'abandoned'
export type ConfidenceLevel = 'high' | 'medium' | 'low'
export type NotificationType = 'daily_reminder' | 'score_update' | 'achievement' | 'recommendation'
export type LeaderboardPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'all_time'

// ── Row types ────────────────────────────────────────────────
export interface Profile {
  id: string
  name: string
  email: string
  role: UserRole
  avatar_url: string | null
  selected_career_id: string | null
  streak: number
  last_test_date: string | null
  notification_enabled: boolean
  created_at: string
  updated_at: string
}

export interface Skill {
  id: string
  name: string
  description: string | null
  icon: string | null
  difficulty: 'beginner' | 'intermediate' | 'advanced' | null
  total_questions: number
  is_active: boolean
  created_at: string
}

export interface CareerSkill {
  career_id: string
  skill_id: string
  weight: number
}

export interface CriQuestion {
  id: string
  skill_id: string | null
  career_id: string | null
  type: QuestionType
  difficulty: Difficulty
  question_text: string
  options: Json | null
  correct_answer: string | null
  explanation: string | null
  starter_code: string | null
  language: string
  test_cases: Json | null
  scenario_context: string | null
  time_limit_seconds: number
  points: number
  is_active: boolean
  created_at: string
}

export interface Assessment {
  id: string
  user_id: string | null
  career_id: string | null
  selected_skills: string[] | null
  status: AssessmentStatus
  started_at: string
  completed_at: string | null
  total_time_seconds: number | null
}

export interface McqResponse {
  id: string
  assessment_id: string | null
  question_id: string | null
  skill_id: string | null
  selected_answer: string | null
  is_correct: boolean | null
  time_taken_seconds: number | null
  created_at: string
}

export interface CodingResponse {
  id: string
  assessment_id: string | null
  question_id: string | null
  submitted_code: string | null
  language: string | null
  test_cases_passed: number
  test_cases_total: number
  ai_score: number | null
  ai_feedback: string | null
  created_at: string
}

export interface ScenarioResponse {
  id: string
  assessment_id: string | null
  question_id: string | null
  answer_text: string | null
  ai_score: number | null
  ai_feedback: string | null
  created_at: string
}

export interface CriScore {
  id: string
  user_id: string | null
  assessment_id: string | null
  overall_score: number | null
  confidence_level: ConfidenceLevel | null
  assessment_integrity: number | null
  skill_scores: Json | null   // Array<{ skill_id: string; skill_name: string; score: number }>
  career_scores: Json | null  // Array<{ career_id: string; career_name: string; score: number; benchmark: number }>
  parameters: Json | null     // { problem_solving, applied_execution, communication, learning_agility, attention_to_detail, ai_collaboration }
  month: number | null
  year: number | null
  created_at: string
}

export interface Notification {
  id: string
  user_id: string | null
  type: NotificationType | null
  title: string | null
  message: string | null
  is_read: boolean
  created_at: string
}

export interface LeaderboardCache {
  id: string
  user_id: string | null
  user_name: string | null
  avatar_url: string | null
  career_name: string | null
  overall_cri: number | null
  rank: number | null
  prev_rank: number | null
  period: LeaderboardPeriod | null
  updated_at: string
}

// ── Database shape (for createClient<Database>) ──────────────
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at' | 'updated_at'> & { created_at?: string; updated_at?: string }
        Update: Partial<Omit<Profile, 'id'>>
      }
      skills: {
        Row: Skill
        Insert: Omit<Skill, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<Skill, 'id'>>
      }
      career_skills: {
        Row: CareerSkill
        Insert: CareerSkill
        Update: Partial<CareerSkill>
      }
      cri_questions: {
        Row: CriQuestion
        Insert: Omit<CriQuestion, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<CriQuestion, 'id'>>
      }
      assessments: {
        Row: Assessment
        Insert: Omit<Assessment, 'id' | 'started_at'> & { id?: string; started_at?: string }
        Update: Partial<Omit<Assessment, 'id'>>
      }
      mcq_responses: {
        Row: McqResponse
        Insert: Omit<McqResponse, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<McqResponse, 'id'>>
      }
      coding_responses: {
        Row: CodingResponse
        Insert: Omit<CodingResponse, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<CodingResponse, 'id'>>
      }
      scenario_responses: {
        Row: ScenarioResponse
        Insert: Omit<ScenarioResponse, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<ScenarioResponse, 'id'>>
      }
      cri_scores: {
        Row: CriScore
        Insert: Omit<CriScore, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<CriScore, 'id'>>
      }
      notifications: {
        Row: Notification
        Insert: Omit<Notification, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<Notification, 'id'>>
      }
      leaderboard_cache: {
        Row: LeaderboardCache
        Insert: Omit<LeaderboardCache, 'id' | 'updated_at'> & { id?: string; updated_at?: string }
        Update: Partial<Omit<LeaderboardCache, 'id'>>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
