// ============================================================================
// ADVANCED CRI SERVICE - THREE-STAGE ASSESSMENT
// ============================================================================
// This service handles the complete 3-stage CRI assessment pipeline

import { supabase } from '../config/supabase';
import { AIEvaluationService } from './aiEvaluationService';

// Types for advanced CRI system
export interface CodingQuestion {
  id: string;
  skill_name: string;
  level: string;
  title: string;
  description: string;
  starter_code: string;
  test_cases: any[];
  expected_output: any[];
  time_limit: number;
}

export interface ScenarioQuestion {
  id: string;
  skill_name: string;
  level: string;
  title: string;
  scenario_description: string;
  question: string;
  evaluation_criteria: any;
  max_words: number;
  time_limit: number;
}

export interface AdvancedCRIResult {
  mcq_score: number;
  coding_score: number;
  scenario_score: number;
  technical_score: number;
  non_technical_score: number;
  raw_cri: number;
  balanced_cri: number;
  final_cri: number;
  confidence_percentage: number;
  assessment_integrity: number;
  career_readiness_level: string;
  qualified_for_career: boolean;
  dimension_breakdown: any;
  recommendations: string[];
}

export class AdvancedCRIService {
  
  // ==========================================================================
  // CODING QUESTIONS MANAGEMENT
  // ==========================================================================
  
  /**
   * Get coding questions for user assessment
   */
  static async getCodingQuestions(skillName?: string, level?: string): Promise<CodingQuestion[]> {
    let query = supabase.from('coding_questions').select('*');
    
    if (skillName) query = query.eq('skill_name', skillName);
    if (level) query = query.eq('level', level);
    
    const { data, error } = await query.order('difficulty_score');
    
    if (error) throw error;
    return data || [];
  }

  /**
   * Submit coding solution
   */
  static async submitCodingSolution(
    questionId: string,
    submittedCode: string,
    programmingLanguage: string
  ): Promise<any> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Execute code and get test results (simplified - you'd use a code execution service)
    const testResults = await this.executeCode(submittedCode, questionId, programmingLanguage);
    
    const { data, error } = await supabase.from('user_coding_submissions').insert({
      user_id: user.id,
      question_id: questionId,
      submitted_code: submittedCode,
      programming_language: programmingLanguage,
      test_results: testResults.results,
      passed_tests: testResults.passed,
      total_tests: testResults.total,
      is_correct: testResults.passed === testResults.total,
      score: (testResults.passed / testResults.total) * 100,
      submitted_at: new Date().toISOString()
    }).select().single();

    if (error) throw error;
    return data;
  }
  // ==========================================================================
  // SCENARIO QUESTIONS MANAGEMENT
  // ==========================================================================
  
  /**
   * Get scenario questions for user assessment
   */
  static async getScenarioQuestions(skillName?: string, level?: string): Promise<ScenarioQuestion[]> {
    let query = supabase.from('scenario_questions').select('*');
    
    if (skillName) query = query.eq('skill_name', skillName);
    if (level) query = query.eq('level', level);
    
    const { data, error } = await query.order('difficulty_score');
    
    if (error) throw error;
    return data || [];
  }

  /**
   * Submit scenario answer with AI evaluation
   */
  static async submitScenarioAnswer(
    questionId: string,
    submittedAnswer: string
  ): Promise<any> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Get question details for AI evaluation
    const { data: question, error: questionError } = await supabase
      .from('scenario_questions')
      .select('*')
      .eq('id', questionId)
      .single();

    if (questionError) throw questionError;

    // Evaluate answer with AI
    const aiEvaluation = await AIEvaluationService.evaluateScenarioAnswer({
      questionId,
      userAnswer: submittedAnswer,
      evaluationCriteria: question.evaluation_criteria,
      sampleGoodAnswer: question.sample_good_answer
    });

    // Store submission with AI evaluation
    const { data, error } = await supabase.from('user_scenario_submissions').insert({
      user_id: user.id,
      question_id: questionId,
      submitted_answer: submittedAnswer,
      word_count: submittedAnswer.split(' ').length,
      ai_evaluation: {
        criteria_scores: aiEvaluation.criteria_scores,
        strengths: aiEvaluation.strengths,
        improvements: aiEvaluation.improvements
      },
      ai_score: aiEvaluation.score,
      ai_feedback: aiEvaluation.feedback,
      final_score: aiEvaluation.score, // Use AI score as final score initially
      submitted_at: new Date().toISOString()
    }).select().single();

    if (error) throw error;
    return data;
  }

  // ==========================================================================
  // ADVANCED CRI CALCULATION
  // ==========================================================================
  
  /**
   * Calculate comprehensive CRI from all three stages
   */
  static async calculateAdvancedCRI(careerId?: string): Promise<AdvancedCRIResult> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Call the database function
    const { data, error } = await supabase.rpc('calculate_advanced_cri', {
      p_user_id: user.id,
      p_career_id: careerId || null
    });

    if (error) throw error;

    if (data && data.length > 0) {
      const result = data[0];
      
      // Store the calculation
      await this.storeAdvancedCRI(user.id, careerId, result);
      
      return result;
    }

    throw new Error('Failed to calculate CRI');
  }

  /**
   * Store advanced CRI calculation in database
   */
  private static async storeAdvancedCRI(
    userId: string, 
    careerId: string | undefined, 
    result: AdvancedCRIResult
  ): Promise<void> {
    await supabase.from('advanced_cri_calculations').upsert({
      user_id: userId,
      career_id: careerId,
      mcq_score: result.mcq_score,
      coding_score: result.coding_score,
      scenario_score: result.scenario_score,
      technical_score: result.technical_score,
      non_technical_score: result.non_technical_score,
      raw_cri: result.raw_cri,
      balanced_cri: result.balanced_cri,
      final_cri: result.final_cri,
      confidence_percentage: result.confidence_percentage,
      assessment_integrity: result.assessment_integrity,
      career_readiness_level: result.career_readiness_level,
      qualified_for_career: result.qualified_for_career,
      dimension_scores: result.dimension_breakdown,
      recommendations: result.recommendations,
      updated_at: new Date().toISOString()
    });
  }
  // ==========================================================================
  // CODE EXECUTION (SIMPLIFIED - USE EXTERNAL SERVICE IN PRODUCTION)
  // ==========================================================================
  
  /**
   * Execute code and run test cases (simplified implementation)
   * In production, use services like Judge0, HackerEarth API, or CodeX
   */
  private static async executeCode(
    code: string, 
    questionId: string, 
    language: string
  ): Promise<{ results: any[], passed: number, total: number }> {
    // Get test cases for the question
    const { data: question } = await supabase
      .from('coding_questions')
      .select('test_cases')
      .eq('id', questionId)
      .single();

    if (!question) {
      return { results: [], passed: 0, total: 0 };
    }

    const testCases = question.test_cases;
    const results = [];
    let passed = 0;

    // Simplified test execution (in production, use proper code execution service)
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      
      try {
        // This is a simplified mock - replace with actual code execution
        const result = await this.mockCodeExecution(code, testCase, language);
        results.push(result);
        if (result.passed) passed++;
      } catch (error) {
        results.push({
          test_case: i + 1,
          passed: false,
          error: error.message,
          execution_time: 0
        });
      }
    }

    return {
      results,
      passed,
      total: testCases.length
    };
  }

  /**
   * Mock code execution (replace with real execution service)
   */
  private static async mockCodeExecution(
    code: string, 
    testCase: any, 
    language: string
  ): Promise<any> {
    // This is a mock implementation
    // In production, integrate with:
    // - Judge0 API
    // - HackerEarth API
    // - CodeX API
    // - Custom Docker containers
    
    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock result - randomly pass/fail for demo
        const passed = Math.random() > 0.3; // 70% pass rate for demo
        
        resolve({
          test_case: testCase.input,
          expected: testCase.expected,
          actual: passed ? testCase.expected : 'wrong_output',
          passed,
          execution_time: Math.floor(Math.random() * 100) + 10
        });
      }, 500); // Simulate execution time
    });
  }

  // ==========================================================================
  // USER PROGRESS AND ANALYTICS
  // ==========================================================================
  
  /**
   * Get user's complete assessment progress
   */
  static async getUserProgress(): Promise<any> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Get progress from all three stages
    const [mcqProgress, codingProgress, scenarioProgress, criResult] = await Promise.all([
      this.getMCQProgress(user.id),
      this.getCodingProgress(user.id),
      this.getScenarioProgress(user.id),
      this.getLatestCRI(user.id)
    ]);

    return {
      mcq: mcqProgress,
      coding: codingProgress,
      scenario: scenarioProgress,
      cri: criResult,
      overall_completion: this.calculateOverallCompletion(mcqProgress, codingProgress, scenarioProgress)
    };
  }

  private static async getMCQProgress(userId: string): Promise<any> {
    const { data } = await supabase
      .from('user_progress')
      .select('*, practice_questions(skill_name, level)')
      .eq('user_id', userId);

    return {
      total_attempted: data?.length || 0,
      correct_answers: data?.filter(q => q.is_correct).length || 0,
      accuracy: data?.length ? (data.filter(q => q.is_correct).length / data.length) * 100 : 0
    };
  }

  private static async getCodingProgress(userId: string): Promise<any> {
    const { data } = await supabase
      .from('user_coding_submissions')
      .select('*')
      .eq('user_id', userId);

    return {
      total_attempted: data?.length || 0,
      solved: data?.filter(s => s.is_correct).length || 0,
      average_score: data?.length ? data.reduce((sum, s) => sum + s.score, 0) / data.length : 0
    };
  }

  private static async getScenarioProgress(userId: string): Promise<any> {
    const { data } = await supabase
      .from('user_scenario_submissions')
      .select('*')
      .eq('user_id', userId);

    return {
      total_attempted: data?.length || 0,
      average_score: data?.length ? data.reduce((sum, s) => sum + s.final_score, 0) / data.length : 0,
      ai_evaluated: data?.filter(s => s.ai_score > 0).length || 0
    };
  }

  private static async getLatestCRI(userId: string): Promise<AdvancedCRIResult | null> {
    const { data } = await supabase
      .from('advanced_cri_calculations')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .single();

    return data;
  }

  private static calculateOverallCompletion(mcq: any, coding: any, scenario: any): number {
    const mcqWeight = 0.4;
    const codingWeight = 0.3;
    const scenarioWeight = 0.3;
    
    const mcqCompletion = Math.min(mcq.total_attempted / 20, 1) * 100; // Assume 20 MCQ target
    const codingCompletion = Math.min(coding.total_attempted / 10, 1) * 100; // Assume 10 coding target
    const scenarioCompletion = Math.min(scenario.total_attempted / 5, 1) * 100; // Assume 5 scenario target
    
    return (mcqCompletion * mcqWeight) + (codingCompletion * codingWeight) + (scenarioCompletion * scenarioWeight);
  }
}