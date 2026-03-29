import { supabase } from '../config/supabase';
import { Database, Json } from '../types/supabase';

export interface AssessmentSession {
  id: string;
  user_id: string;
  assessment_type: 'mcq' | 'coding' | 'scenario';
  status: 'active' | 'paused' | 'completed' | 'terminated';
  started_at: string;
  completed_at?: string;
  metadata: Record<string, any>;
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
}

export interface ScenarioAssessment {
  id: string;
  title: string;
  description: string;
  scenario_text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  evaluation_criteria: Record<string, any>;
  time_limit_minutes: number;
}

export class AIEvaluationService {
  // Assessment Session Management
  async createAssessmentSession(
    userId: string,
    assessmentType: 'mcq' | 'coding' | 'scenario',
    metadata: Record<string, any> = {}
  ): Promise<AssessmentSession> {
    try {
      const { data, error } = await (supabase as any)
        .from('ai_eval_assessment_sessions')
        .insert({
          user_id: userId,
          assessment_type: assessmentType,
          status: 'active',
          metadata: metadata as Json
        })
        .select()
        .single();

      if (error) {
        console.error('Database error in createAssessmentSession:', error);
        throw new Error(`Failed to create assessment session: ${error.message}`);
      }
      return data;
    } catch (err) {
      console.error('Unexpected error in createAssessmentSession:', err);
      throw err;
    }
  }

  async getAssessmentSession(sessionId: string): Promise<AssessmentSession | null> {
    const { data, error } = await (supabase as any)
      .from('ai_eval_assessment_sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (error) return null;
    return data;
  }

  async updateAssessmentSession(
    sessionId: string,
    updates: Partial<AssessmentSession>
  ): Promise<AssessmentSession> {
    const { data, error } = await (supabase as any)
      .from('ai_eval_assessment_sessions')
      .update(updates as any)
      .eq('id', sessionId)
      .select()
      .single();

    if (error) throw new Error(`Failed to update assessment session: ${error.message}`);
    return data;
  }

  async completeAssessmentSession(sessionId: string): Promise<AssessmentSession> {
    return this.updateAssessmentSession(sessionId, {
      status: 'completed',
      completed_at: new Date().toISOString()
    });
  }

  // MCQ Management
  async getMCQQuestions(
    difficulty?: 'easy' | 'medium' | 'hard',
    category?: string,
    limit: number = 10
  ): Promise<MCQQuestion[]> {
    let query = (supabase as any)
      .from('ai_eval_mcq_questions')
      .select('*');

    if (difficulty) {
      query = query.eq('difficulty', difficulty);
    }

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query.limit(limit);

    if (error) throw new Error(`Failed to fetch MCQ questions: ${error.message}`);
    return data || [];
  }

  async submitMCQResponse(
    sessionId: string,
    questionId: string,
    userId: string,
    selectedAnswer: 'A' | 'B' | 'C' | 'D',
    responseTimeMs?: number
  ): Promise<boolean> {
    try {
      const { data: question, error: qError } = await (supabase as any)
        .from('ai_eval_mcq_questions')
        .select('correct_answer')
        .eq('id', questionId)
        .single();

      if (qError || !question) {
        console.error('Error fetching question for response:', qError);
        throw new Error('Question not found or database error');
      }

      const isCorrect = question.correct_answer === selectedAnswer;

      const { error: rError } = await (supabase as any)
        .from('ai_eval_mcq_responses')
        .insert({
          session_id: sessionId,
          question_id: questionId,
          user_id: userId,
          selected_answer: selectedAnswer,
          is_correct: isCorrect,
          response_time_ms: responseTimeMs || null
        });

      if (rError) {
        console.error('Error submitting MCQ response:', rError);
        throw new Error(`Failed to submit MCQ response: ${rError.message}`);
      }
      return isCorrect;
    } catch (err) {
      console.error('Unexpected error in submitMCQResponse:', err);
      throw err;
    }
  }

  // Coding Problem Management
  async getCodingProblems(
    difficulty?: 'easy' | 'medium' | 'hard',
    language?: string,
    limit: number = 5
  ): Promise<CodingProblem[]> {
    let query = (supabase as any)
      .from('ai_eval_coding_problems')
      .select('*');

    if (difficulty) {
      query = query.eq('difficulty', difficulty);
    }

    if (language) {
      query = query.eq('language', language);
    }

    const { data, error } = await query.limit(limit);

    if (error) throw new Error(`Failed to fetch coding problems: ${error.message}`);
    return data || [];
  }

  async submitCodeSolution(
    sessionId: string,
    problemId: string,
    userId: string,
    submittedCode: string,
    language: string
  ): Promise<string> {
    const { data, error } = await (supabase as any)
      .from('ai_eval_code_submissions')
      .insert({
        session_id: sessionId,
        problem_id: problemId,
        user_id: userId,
        submitted_code: submittedCode,
        language,
        status: 'pending'
      })
      .select()
      .single();

    if (error) throw new Error(`Failed to submit code solution: ${error.message}`);
    
    // TODO: Implement code execution logic
    // This would typically involve a code execution service
    
    return data.id;
  }

  // Scenario Assessment Management
  async getScenarioAssessments(
    difficulty?: 'easy' | 'medium' | 'hard',
    category?: string,
    limit: number = 3
  ): Promise<ScenarioAssessment[]> {
    let query = (supabase as any)
      .from('ai_eval_scenarios')
      .select('*');

    if (difficulty) {
      query = query.eq('difficulty', difficulty);
    }

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query.limit(limit);

    if (error) throw new Error(`Failed to fetch scenario assessments: ${error.message}`);
    return data || [];
  }

  async submitScenarioResponse(
    sessionId: string,
    scenarioId: string,
    userId: string,
    responseText: string
  ): Promise<string> {
    const { data, error } = await (supabase as any)
      .from('ai_eval_scenario_responses')
      .insert({
        session_id: sessionId,
        scenario_id: scenarioId,
        user_id: userId,
        response_text: responseText,
        evaluation_status: 'pending'
      })
      .select()
      .single();

    if (error) throw new Error(`Failed to submit scenario response: ${error.message}`);
    
    // TODO: Implement AI evaluation logic
    // This would typically involve an AI service for response evaluation
    
    return data.id;
  }

  // Results and Analytics
  async calculateAndStoreResults(
    sessionId: string,
    userId: string,
    assessmentType: 'mcq' | 'coding' | 'scenario'
  ): Promise<any> {
    // Get session data
    const session = await this.getAssessmentSession(sessionId);
    if (!session) throw new Error('Session not found');

    let mcqScore = 0;
    let codingScore = 0;
    let scenarioScore = 0;

    // Calculate MCQ score
    if (assessmentType === 'mcq' || assessmentType === 'coding') {
      const { data: mcqResponses } = await (supabase as any)
        .from('ai_eval_mcq_responses')
        .select('is_correct')
        .eq('session_id', sessionId);

      if (mcqResponses && mcqResponses.length > 0) {
        const correctAnswers = mcqResponses.filter(r => r.is_correct).length;
        mcqScore = Math.round((correctAnswers / mcqResponses.length) * 100);
      }
    }

    // Calculate coding score
    if (assessmentType === 'coding') {
      const { data: codeSubmissions } = await (supabase as any)
        .from('ai_eval_code_submissions')
        .select('score')
        .eq('session_id', sessionId)
        .not('score', 'is', null);

      if (codeSubmissions && codeSubmissions.length > 0) {
        codingScore = Math.round(
          codeSubmissions.reduce((sum, s) => sum + (s.score || 0), 0) / codeSubmissions.length
        );
      }
    }

    // Calculate scenario score
    if (assessmentType === 'scenario') {
      const { data: scenarioResponses } = await (supabase as any)
        .from('ai_eval_scenario_responses')
        .select('score')
        .eq('session_id', sessionId)
        .not('score', 'is', null);

      if (scenarioResponses && scenarioResponses.length > 0) {
        scenarioScore = Math.round(
          scenarioResponses.reduce((sum, s) => sum + (s.score || 0), 0) / scenarioResponses.length
        );
      }
    }

    // Calculate total score and CRI
    const totalScore = Math.round((mcqScore + codingScore + scenarioScore) / 3);
    
    // Use the database function to calculate CRI score
    const { data: criResult, error: criError } = await (supabase as any)
      .rpc('ai_eval_calculate_cri_score', {
        p_mcq_score: mcqScore,
        p_coding_score: codingScore,
        p_scenario_score: scenarioScore,
        p_config_id: undefined
      });

    if (criError) {
      console.warn('Error calculating CRI score via RPC:', criError);
    }

    const criScore = criResult || 0;

    // Store results
    const { data: result, error } = await (supabase as any)
      .from('ai_eval_results')
      .insert({
        session_id: sessionId,
        user_id: userId,
        assessment_type: assessmentType,
        total_score: totalScore,
        mcq_score: mcqScore,
        coding_score: codingScore,
        scenario_score: scenarioScore,
        cri_score: criScore,
        time_taken_minutes: Math.round(
          (new Date().getTime() - new Date(session.started_at).getTime()) / (1000 * 60)
        ),
        detailed_results: {} as Json,
        completion_status: 'completed'
      })
      .select()
      .single();

    if (error) throw new Error(`Failed to store results: ${error.message}`);
    return result;
  }

  // Security and Monitoring
  async logSecurityWarning(
    userId: string,
    sessionId: string | null,
    violationType: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    evidence: Record<string, any> = {},
    description?: string
  ): Promise<void> {
    const { error } = await (supabase as any)
      .from('ai_eval_warnings')
      .insert({
        user_id: userId,
        session_id: sessionId,
        violation_type: violationType,
        severity,
        evidence,
        description
      });

    if (error) throw new Error(`Failed to log security warning: ${error.message}`);
  }

  // Access Control
  async getUserAccess(userId: string): Promise<any> {
    const { data, error } = await (supabase as any)
      .from('ai_eval_access')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to get user access: ${error.message}`);
    }

    return data || {
      user_id: userId,
      has_premium_access: false,
      access_level: 'basic',
      features_enabled: {}
    };
  }

  async updateUserAccess(
    userId: string,
    accessLevel: 'basic' | 'premium' | 'enterprise',
    hasPremiumAccess: boolean = false,
    expiresAt?: string,
    featuresEnabled: Record<string, any> = {}
  ): Promise<void> {
    const { error } = await (supabase as any)
      .from('ai_eval_access')
      .upsert({
        user_id: userId,
        access_level: accessLevel,
        has_premium_access: hasPremiumAccess,
        expires_at: expiresAt || null,
        features_enabled: featuresEnabled
      }, { onConflict: 'user_id' });

    if (error) throw new Error(`Failed to update user access: ${error.message}`);
  }
}

export const aiEvaluationService = new AIEvaluationService();