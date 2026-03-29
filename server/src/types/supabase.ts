export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      ai_eval_assessment_sessions: {
        Row: {
          id: string
          user_id: string
          assessment_type: 'mcq' | 'coding' | 'scenario'
          status: 'active' | 'paused' | 'completed' | 'terminated'
          started_at: string
          completed_at: string | null
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          assessment_type: 'mcq' | 'coding' | 'scenario'
          status?: 'active' | 'paused' | 'completed' | 'terminated'
          started_at?: string
          completed_at?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          assessment_type?: 'mcq' | 'coding' | 'scenario'
          status?: 'active' | 'paused' | 'completed' | 'terminated'
          started_at?: string
          completed_at?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      ai_eval_mcq_questions: {
        Row: {
          id: string
          question_text: string
          option_a: string
          option_b: string
          option_c: string
          option_d: string
          correct_answer: 'A' | 'B' | 'C' | 'D'
          difficulty: 'easy' | 'medium' | 'hard'
          category: string
          explanation: string | null
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          question_text: string
          option_a: string
          option_b: string
          option_c: string
          option_d: string
          correct_answer: 'A' | 'B' | 'C' | 'D'
          difficulty: 'easy' | 'medium' | 'hard'
          category: string
          explanation?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          question_text?: string
          option_a?: string
          option_b?: string
          option_c?: string
          option_d?: string
          correct_answer?: 'A' | 'B' | 'C' | 'D'
          difficulty?: 'easy' | 'medium' | 'hard'
          category?: string
          explanation?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      ai_eval_mcq_responses: {
        Row: {
          id: string
          session_id: string
          question_id: string
          user_id: string
          selected_answer: 'A' | 'B' | 'C' | 'D'
          is_correct: boolean
          response_time_ms: number | null
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          question_id: string
          user_id: string
          selected_answer: 'A' | 'B' | 'C' | 'D'
          is_correct: boolean
          response_time_ms?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          question_id?: string
          user_id?: string
          selected_answer?: 'A' | 'B' | 'C' | 'D'
          is_correct?: boolean
          response_time_ms?: number | null
          created_at?: string
        }
      }
      ai_eval_coding_problems: {
        Row: {
          id: string
          title: string
          description: string
          difficulty: 'easy' | 'medium' | 'hard'
          language: string
          starter_code: string | null
          test_cases: Json
          expected_output: string | null
          time_limit_seconds: number | null
          memory_limit_mb: number | null
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          difficulty: 'easy' | 'medium' | 'hard'
          language: string
          starter_code?: string | null
          test_cases?: Json
          expected_output?: string | null
          time_limit_seconds?: number | null
          memory_limit_mb?: number | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          difficulty?: 'easy' | 'medium' | 'hard'
          language?: string
          starter_code?: string | null
          test_cases?: Json
          expected_output?: string | null
          time_limit_seconds?: number | null
          memory_limit_mb?: number | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      ai_eval_code_submissions: {
        Row: {
          id: string
          session_id: string
          problem_id: string
          user_id: string
          submitted_code: string
          language: string
          execution_result: Json
          test_results: Json
          score: number | null
          execution_time_ms: number | null
          memory_used_mb: number | null
          status: 'pending' | 'running' | 'completed' | 'failed' | 'timeout'
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          problem_id: string
          user_id: string
          submitted_code: string
          language: string
          execution_result?: Json
          test_results?: Json
          score?: number | null
          execution_time_ms?: number | null
          memory_used_mb?: number | null
          status: 'pending' | 'running' | 'completed' | 'failed' | 'timeout'
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          problem_id?: string
          user_id?: string
          submitted_code?: string
          language?: string
          execution_result?: Json
          test_results?: Json
          score?: number | null
          execution_time_ms?: number | null
          memory_used_mb?: number | null
          status?: 'pending' | 'running' | 'completed' | 'failed' | 'timeout'
          created_at?: string
        }
      }
      ai_eval_scenarios: {
        Row: {
          id: string
          title: string
          description: string
          scenario_text: string
          difficulty: 'easy' | 'medium' | 'hard'
          category: string
          evaluation_criteria: Json
          time_limit_minutes: number | null
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          scenario_text: string
          difficulty: 'easy' | 'medium' | 'hard'
          category: string
          evaluation_criteria?: Json
          time_limit_minutes?: number | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          scenario_text?: string
          difficulty?: 'easy' | 'medium' | 'hard'
          category?: string
          evaluation_criteria?: Json
          time_limit_minutes?: number | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      ai_eval_scenario_responses: {
        Row: {
          id: string
          session_id: string
          scenario_id: string
          user_id: string
          response_text: string
          ai_evaluation: Json
          score: number | null
          feedback: string | null
          evaluation_status: 'pending' | 'processing' | 'completed' | 'failed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          session_id: string
          scenario_id: string
          user_id: string
          response_text: string
          ai_evaluation?: Json
          score?: number | null
          feedback?: string | null
          evaluation_status?: 'pending' | 'processing' | 'completed' | 'failed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          scenario_id?: string
          user_id?: string
          response_text?: string
          ai_evaluation?: Json
          score?: number | null
          feedback?: string | null
          evaluation_status?: 'pending' | 'processing' | 'completed' | 'failed'
          created_at?: string
          updated_at?: string
        }
      }
      ai_eval_warnings: {
        Row: {
          id: string
          user_id: string
          session_id: string | null
          violation_type: string
          severity: 'low' | 'medium' | 'high' | 'critical'
          evidence: Json
          description: string | null
          resolved: boolean | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          session_id?: string | null
          violation_type: string
          severity: 'low' | 'medium' | 'high' | 'critical'
          evidence?: Json
          description?: string | null
          resolved?: boolean | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          session_id?: string | null
          violation_type?: string
          severity?: 'low' | 'medium' | 'high' | 'critical'
          evidence?: Json
          description?: string | null
          resolved?: boolean | null
          created_at?: string
        }
      }
      ai_eval_access: {
        Row: {
          id: string
          user_id: string
          has_premium_access: boolean | null
          access_level: 'basic' | 'premium' | 'enterprise'
          expires_at: string | null
          features_enabled: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          has_premium_access?: boolean | null
          access_level?: 'basic' | 'premium' | 'enterprise'
          expires_at?: string | null
          features_enabled?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          has_premium_access?: boolean | null
          access_level?: 'basic' | 'premium' | 'enterprise'
          expires_at?: string | null
          features_enabled?: Json
          created_at?: string
          updated_at?: string
        }
      }
      ai_eval_scoring_config: {
        Row: {
          id: string
          config_name: string
          mf_factor: number | null
          balance_factor: number | null
          composite_weight: number | null
          is_active: boolean | null
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          config_name: string
          mf_factor?: number | null
          balance_factor?: number | null
          composite_weight?: number | null
          is_active?: boolean | null
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          config_name?: string
          mf_factor?: number | null
          balance_factor?: number | null
          composite_weight?: number | null
          is_active?: boolean | null
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      ai_eval_results: {
        Row: {
          id: string
          session_id: string
          user_id: string
          assessment_type: 'mcq' | 'coding' | 'scenario'
          total_score: number | null
          mcq_score: number | null
          coding_score: number | null
          scenario_score: number | null
          cri_score: number | null
          percentile: number | null
          time_taken_minutes: number | null
          completion_status: 'completed' | 'partial' | 'abandoned'
          detailed_results: Json
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          user_id: string
          assessment_type: 'mcq' | 'coding' | 'scenario'
          total_score?: number | null
          mcq_score?: number | null
          coding_score?: number | null
          scenario_score?: number | null
          cri_score?: number | null
          percentile?: number | null
          time_taken_minutes?: number | null
          completion_status: 'completed' | 'partial' | 'abandoned'
          detailed_results?: Json
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          user_id?: string
          assessment_type?: 'mcq' | 'coding' | 'scenario'
          total_score?: number | null
          mcq_score?: number | null
          coding_score?: number | null
          scenario_score?: number | null
          cri_score?: number | null
          percentile?: number | null
          time_taken_minutes?: number | null
          completion_status?: 'completed' | 'partial' | 'abandoned'
          detailed_results?: Json
          created_at?: string
        }
      }
      ai_eval_news_jobs: {
        Row: {
          id: string
          title: string
          content: string
          type: 'news' | 'job'
          source_url: string | null
          embedding: string | null
          tags: string[] | null
          published_at: string | null
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          content: string
          type: 'news' | 'job'
          source_url?: string | null
          embedding?: string | null
          tags?: string[] | null
          published_at?: string | null
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          content?: string
          type?: 'news' | 'job'
          source_url?: string | null
          embedding?: string | null
          tags?: string[] | null
          published_at?: string | null
          metadata?: Json
          created_at?: string
        }
      }
      ai_eval_resumes: {
        Row: {
          id: string
          user_id: string
          resume_text: string
          parsed_data: Json
          skills_extracted: string[] | null
          experience_years: number | null
          embedding: string | null
          analysis_results: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          resume_text: string
          parsed_data?: Json
          skills_extracted?: string[] | null
          experience_years?: number | null
          embedding?: string | null
          analysis_results?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          resume_text?: string
          parsed_data?: Json
          skills_extracted?: string[] | null
          experience_years?: number | null
          embedding?: string | null
          analysis_results?: Json
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      ai_eval_calculate_cri_score: {
        Args: {
          p_mcq_score: number
          p_coding_score: number
          p_scenario_score: number
          p_config_id?: string
        }
        Returns: number
      }
      ai_eval_validate_session_integrity: {
        Args: {
          session_uuid: string
        }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}