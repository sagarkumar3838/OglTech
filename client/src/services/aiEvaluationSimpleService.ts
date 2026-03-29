/**
 * AI Evaluation Simple Service
 * Service layer for the simplified AI evaluation system with ai_eval_ schema
 */

import { supabase } from '../config/supabase';

// Types for the AI Evaluation Simple Schema
export interface AssessmentSession {
  id: string;
  user_id: string;
  assessment_type: 'mcq' | 'coding' | 'scenario' | 'unified';
  status: 'active' | 'paused' | 'completed' | 'terminated';
  started_at: string;
  completed_at?: string;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface MCQQuestion {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  explanation?: string;
  metadata: Record<string, any>;
}

export interface MCQResponse {
  id: string;
  session_id: string;
  question_id: string;
  user_id: string;
  selected_answer: 'A' | 'B' | 'C' | 'D';
  is_correct: boolean;
  response_time_ms?: number;
  created_at: string;
}

export interface CodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  language: string;
  starter_code?: string;
  test_cases: any[];
  expected_output?: string;
  time_limit_seconds: number;
  memory_limit_mb: number;
  metadata: Record<string, any>;
}

export interface CodeSubmission {
  id: string;
  session_id: string;
  problem_id: string;
  user_id: string;
  submitted_code: string;
  language: string;
  execution_result: Record<string, any>;
  test_results: Record<string, any>;
  score?: number;
  execution_time_ms?: number;
  memory_used_mb?: number;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'timeout';
  created_at: string;
}

export interface AssessmentResult {
  id: string;
  session_id: string;
  user_id: string;
  assessment_type: 'mcq' | 'coding' | 'scenario' | 'unified';
  total_score?: number;
  mcq_score?: number;
  coding_score?: number;
  scenario_score?: number;
  cri_score?: number;
  percentile?: number;
  time_taken_minutes?: number;
  completion_status: 'completed' | 'partial' | 'abandoned';
  detailed_results: Record<string, any>;
  created_at: string;
}

export class AIEvaluationSimpleService {
  
  // ============================================================================
  // ASSESSMENT SESSION MANAGEMENT
  // ============================================================================

  /**
   * Create a new assessment session
   */
  static async createAssessmentSession(
    userId: string,
    assessmentType: 'mcq' | 'coding' | 'scenario' | 'unified',
    metadata: Record<string, any> = {}
  ): Promise<AssessmentSession> {
    const { data, error } = await supabase
      .from('ai_eval_assessment_sessions')
      .insert({
        user_id: userId,
        assessment_type: assessmentType,
        status: 'active',
        metadata
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create assessment session: ${error.message}`);
    }

    return data;
  }

  /**
   * Get assessment session by ID
   */
  static async getAssessmentSession(sessionId: string): Promise<AssessmentSession | null> {
    const { data, error } = await supabase
      .from('ai_eval_assessment_sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw new Error(`Failed to get assessment session: ${error.message}`);
    }

    return data;
  }

  /**
   * Update assessment session status
   */
  static async updateSessionStatus(
    sessionId: string,
    status: 'active' | 'paused' | 'completed' | 'terminated',
    completedAt?: string
  ): Promise<AssessmentSession> {
    const updateData: any = { status };
    if (completedAt) {
      updateData.completed_at = completedAt;
    }

    const { data, error } = await supabase
      .from('ai_eval_assessment_sessions')
      .update(updateData)
      .eq('id', sessionId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update session status: ${error.message}`);
    }

    return data;
  }

  /**
   * Get user's assessment sessions
   */
  static async getUserSessions(userId: string): Promise<AssessmentSession[]> {
    const { data, error } = await supabase
      .from('ai_eval_assessment_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to get user sessions: ${error.message}`);
    }

    return data || [];
  }

  // ============================================================================
  // MCQ ASSESSMENT METHODS
  // ============================================================================

  /**
   * Get MCQ questions for assessment
   */
  static async getMCQQuestions(
    difficulty?: 'easy' | 'medium' | 'hard',
    category?: string,
    limit: number = 20
  ): Promise<MCQQuestion[]> {
    let query = supabase
      .from('ai_eval_mcq_questions')
      .select('*');

    if (difficulty) {
      query = query.eq('difficulty', difficulty);
    }

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query
      .limit(limit)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to get MCQ questions: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Submit MCQ response
   */
  static async submitMCQResponse(
    sessionId: string,
    questionId: string,
    userId: string,
    selectedAnswer: 'A' | 'B' | 'C' | 'D',
    responseTimeMs?: number
  ): Promise<MCQResponse> {
    // First, get the correct answer
    const { data: question, error: questionError } = await supabase
      .from('ai_eval_mcq_questions')
      .select('correct_answer')
      .eq('id', questionId)
      .single();

    if (questionError) {
      throw new Error(`Failed to get question: ${questionError.message}`);
    }

    const isCorrect = question.correct_answer === selectedAnswer;

    const { data, error } = await supabase
      .from('ai_eval_mcq_responses')
      .insert({
        session_id: sessionId,
        question_id: questionId,
        user_id: userId,
        selected_answer: selectedAnswer,
        is_correct: isCorrect,
        response_time_ms: responseTimeMs
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to submit MCQ response: ${error.message}`);
    }

    return data;
  }

  /**
   * Get MCQ responses for a session
   */
  static async getMCQResponses(sessionId: string): Promise<MCQResponse[]> {
    const { data, error } = await supabase
      .from('ai_eval_mcq_responses')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Failed to get MCQ responses: ${error.message}`);
    }

    return data || [];
  }

  // ============================================================================
  // CODING ASSESSMENT METHODS
  // ============================================================================

  /**
   * Get coding problems
   */
  static async getCodingProblems(
    difficulty?: 'easy' | 'medium' | 'hard',
    language?: string,
    limit: number = 10
  ): Promise<CodingProblem[]> {
    let query = supabase
      .from('ai_eval_coding_problems')
      .select('*');

    if (difficulty) {
      query = query.eq('difficulty', difficulty);
    }

    if (language) {
      query = query.eq('language', language);
    }

    const { data, error } = await query
      .limit(limit)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to get coding problems: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Submit code solution
   */
  static async submitCodeSolution(
    sessionId: string,
    problemId: string,
    userId: string,
    submittedCode: string,
    language: string
  ): Promise<CodeSubmission> {
    const { data, error } = await supabase
      .from('ai_eval_code_submissions')
      .insert({
        session_id: sessionId,
        problem_id: problemId,
        user_id: userId,
        submitted_code: submittedCode,
        language: language,
        status: 'pending'
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to submit code solution: ${error.message}`);
    }

    return data;
  }

  // ============================================================================
  // RESULTS AND ANALYTICS
  // ============================================================================

  /**
   * Calculate and save assessment results
   */
  static async calculateAssessmentResults(sessionId: string): Promise<AssessmentResult> {
    const session = await this.getAssessmentSession(sessionId);
    if (!session) {
      throw new Error('Assessment session not found');
    }

    let totalScore = 0;
    let mcqScore = 0;
    let codingScore = 0;
    let scenarioScore = 0;

    // Calculate MCQ score
    if (session.assessment_type === 'mcq' || session.assessment_type === 'coding') {
      const mcqResponses = await this.getMCQResponses(sessionId);
      if (mcqResponses.length > 0) {
        const correctAnswers = mcqResponses.filter(r => r.is_correct).length;
        mcqScore = Math.round((correctAnswers / mcqResponses.length) * 100);
      }
    }

    // Calculate coding score (simplified - would need actual execution results)
    if (session.assessment_type === 'coding') {
      const { data: submissions } = await supabase
        .from('ai_eval_code_submissions')
        .select('score')
        .eq('session_id', sessionId);

      if (submissions && submissions.length > 0) {
        const validScores = submissions.filter(s => s.score !== null).map(s => s.score);
        if (validScores.length > 0) {
          codingScore = Math.round(validScores.reduce((sum, score) => sum + score, 0) / validScores.length);
        }
      }
    }

    // Calculate total score
    totalScore = session.assessment_type === 'mcq' ? mcqScore : 
                 session.assessment_type === 'coding' ? Math.round((mcqScore + codingScore) / 2) :
                 Math.round((mcqScore + codingScore + scenarioScore) / 3);

    // Calculate CRI score using the database function
    const { data: criResult } = await supabase
      .rpc('ai_eval_calculate_cri_score', {
        p_mcq_score: mcqScore,
        p_coding_score: codingScore,
        p_scenario_score: scenarioScore
      });

    const criScore = criResult || totalScore;

    // Calculate time taken
    const startTime = new Date(session.started_at);
    const endTime = session.completed_at ? new Date(session.completed_at) : new Date();
    const timeTakenMinutes = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60));

    // Save results
    const { data, error } = await supabase
      .from('ai_eval_results')
      .insert({
        session_id: sessionId,
        user_id: session.user_id,
        assessment_type: session.assessment_type,
        total_score: totalScore,
        mcq_score: mcqScore,
        coding_score: codingScore,
        scenario_score: scenarioScore,
        cri_score: criScore,
        time_taken_minutes: timeTakenMinutes,
        completion_status: 'completed',
        detailed_results: {
          session_metadata: session.metadata,
          calculation_timestamp: new Date().toISOString()
        }
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save assessment results: ${error.message}`);
    }

    return data;
  }

  /**
   * Calculate and save UNIFIED assessment results (3-phase)
   */
  static async submitUnifiedAssessmentResults(
    sessionId: string,
    mcqScore: number,
    codingScore: number,
    scenarioScore: number
  ): Promise<AssessmentResult> {
    const session = await this.getAssessmentSession(sessionId);
    if (!session) {
      throw new Error('Assessment session not found');
    }

    // Calculate total score (weighted average)
    const totalScore = Math.round((mcqScore * 0.2) + (codingScore * 0.5) + (scenarioScore * 0.3));

    // Calculate CRI score using the database function
    const { data: criResult } = await supabase
      .rpc('ai_eval_calculate_cri_score', {
        p_mcq_score: mcqScore,
        p_coding_score: codingScore,
        p_scenario_score: scenarioScore
      });

    const criScore = criResult || totalScore;

    // Calculate time taken
    const startTime = new Date(session.started_at);
    const endTime = new Date();
    const timeTakenMinutes = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60));

    // Save results
    const { data, error } = await supabase
      .from('ai_eval_results')
      .insert({
        session_id: sessionId,
        user_id: session.user_id,
        assessment_type: 'unified',
        total_score: totalScore,
        mcq_score: mcqScore,
        coding_score: codingScore,
        scenario_score: scenarioScore,
        cri_score: criScore,
        time_taken_minutes: timeTakenMinutes,
        completion_status: 'completed',
        detailed_results: {
          session_metadata: session.metadata,
          calculation_timestamp: new Date().toISOString(),
          is_unified: true
        }
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save unified results: ${error.message}`);
    }

    // Mark session as completed
    await this.updateSessionStatus(sessionId, 'completed', new Date().toISOString());

    return data;
  }

  /**
   * Get user's assessment results
   */
  static async getUserResults(userId: string): Promise<AssessmentResult[]> {
    const { data, error } = await supabase
      .from('ai_eval_results')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to get user results: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Get assessment analytics
   */
  static async getAssessmentAnalytics(): Promise<any> {
    const { data: totalSessions } = await supabase
      .from('ai_eval_assessment_sessions')
      .select('id', { count: 'exact' });

    const { data: completedSessions } = await supabase
      .from('ai_eval_assessment_sessions')
      .select('id', { count: 'exact' })
      .eq('status', 'completed');

    const { data: avgScores } = await supabase
      .from('ai_eval_results')
      .select('total_score, cri_score');

    const totalCount = totalSessions?.length || 0;
    const completedCount = completedSessions?.length || 0;
    const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    let avgTotalScore = 0;
    let avgCRIScore = 0;

    if (avgScores && avgScores.length > 0) {
      const validTotalScores = avgScores.filter(s => s.total_score !== null).map(s => s.total_score);
      const validCRIScores = avgScores.filter(s => s.cri_score !== null).map(s => s.cri_score);

      if (validTotalScores.length > 0) {
        avgTotalScore = Math.round(validTotalScores.reduce((sum, score) => sum + score, 0) / validTotalScores.length);
      }

      if (validCRIScores.length > 0) {
        avgCRIScore = Math.round(validCRIScores.reduce((sum, score) => sum + score, 0) / validCRIScores.length * 100) / 100;
      }
    }

    return {
      totalSessions: totalCount,
      completedSessions: completedCount,
      completionRate,
      avgTotalScore,
      avgCRIScore
    };
  }
}