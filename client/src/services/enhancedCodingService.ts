import { supabase } from '../config/supabase';

// Enhanced interfaces for the new coding system
export interface CodingProblem {
  id: string;
  question_title: string;
  question_description: string;
  difficulty_level: 'easy' | 'medium' | 'hard';
  programming_language: string;
  starter_code: string;
  test_cases: TestCase[];
  hidden_test_cases: TestCase[];
  time_limit_seconds: number;
  skill_name: string;
  topics: string[];
  problem_statement: string;
  input_format?: string;
  output_format?: string;
  constraints?: string;
  examples: any[];
  correct_solution: string;
  alternative_solutions?: string[];
  evaluation_rubric: any;
  is_active: boolean;
  timeLimit?: number; // Calculated based on difficulty
}

export interface TestCase {
  input: any;
  expected_output: any;
  explanation?: string;
  actual?: any;
  passed?: boolean;
}

export interface UserQuestionAssignment {
  id: string;
  user_id: string;
  skill_name: string;
  difficulty_level: string;
  assigned_question_id: string;
  session_id: string;
  is_active: boolean;
  assigned_at: string;
  expires_at: string;
  tab_switches: number;
  question_changed_due_to_violation: boolean;
  time_limit_seconds: number;
  status: string;
}

export interface CodeSubmission {
  id: string;
  user_id: string;
  question_id: string;
  assignment_id?: string;
  submitted_code: string;
  programming_language: string;
  execution_status: 'pending' | 'running' | 'completed' | 'error' | 'timeout' | 'auto_submitted';
  overall_score: number;
  code_quality_score: number;
  efficiency_score: number;
  correctness_score: number;
  ai_feedback?: string;
  ai_provider_used?: string;
  ai_evaluation_status: string;
  time_spent_seconds?: number;
  submission_type: string;
  is_final_submission: boolean;
  submitted_at: string;
}

export interface ExecutionResult {
  success: boolean;
  output?: string;
  error?: string;
  execution_time?: number;
  memory_used?: number;
  test_results: TestCase[];
}

class EnhancedCodingService {
  // Assign unique question to user with time limits
  async assignUniqueQuestion(skillName: string, difficulty: string): Promise<string> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase.rpc('assign_unique_question', {
        p_user_id: user.id,
        p_skill_name: skillName,
        p_difficulty: difficulty
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error assigning question:', error);
      throw error;
    }
  }

  // Get user's current assignment
  async getCurrentAssignment(skillName: string, difficulty: string): Promise<UserQuestionAssignment | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('user_coding_assignments')
        .select('*')
        .eq('user_id', user.id)
        .eq('skill_name', skillName)
        .eq('difficulty_level', difficulty)
        .eq('is_active', true)
        .order('assigned_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      console.error('Error fetching assignment:', error);
      return null;
    }
  }

  // Get problem with time limit based on difficulty
  async getProblemWithTimeLimit(problemId: string): Promise<CodingProblem> {
    try {
      const { data, error } = await supabase
        .from('coding_questions_bank')
        .select('*')
        .eq('id', problemId)
        .eq('is_active', true)
        .single();

      if (error) throw error;

      // Parse JSON fields
      const problem = {
        ...data,
        test_cases: data.test_cases || [],
        hidden_test_cases: data.hidden_test_cases || [],
        examples: data.examples || [],
        topics: data.topics || [],
        alternative_solutions: data.alternative_solutions || [],
        evaluation_rubric: data.evaluation_rubric || {},
        timeLimit: data.time_limit_seconds
      };

      return problem;
    } catch (error) {
      console.error('Error fetching problem:', error);
      throw error;
    }
  }

  // Handle tab switching event
  async handleTabSwitch(assignmentId: string): Promise<string | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase.rpc('handle_tab_switch', {
        p_user_id: user.id,
        p_assignment_id: assignmentId
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error handling tab switch:', error);
      return null;
    }
  }
  // Submit code with AI evaluation and fallback
  async submitCodeWithAI(
    problemId: string, 
    assignmentId: string,
    code: string, 
    language: string,
    timeSpent: number
  ): Promise<CodeSubmission> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // First execute the code to get test results
      const executionResult = await this.executeCodeSecurely(problemId, code, language);
      
      // Try AI evaluation with fallback
      const aiEvaluation = await this.evaluateWithAIFallback(code, language, executionResult);

      // Insert submission
      const { data, error } = await supabase
        .from('coding_submissions')
        .insert({
          user_id: user.id,
          question_id: problemId,
          assignment_id: assignmentId,
          submitted_code: code,
          programming_language: language,
          execution_status: 'completed',
          overall_score: aiEvaluation.overall_score,
          code_quality_score: aiEvaluation.code_quality,
          efficiency_score: aiEvaluation.efficiency,
          correctness_score: aiEvaluation.correctness || aiEvaluation.overall_score,
          ai_feedback: aiEvaluation.feedback,
          ai_provider_used: aiEvaluation.provider,
          ai_evaluation_status: aiEvaluation.fallback_used ? 'failed' : 'completed',
          time_spent_seconds: timeSpent,
          submission_type: 'manual',
          is_final_submission: true
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error submitting code:', error);
      throw error;
    }
  }

  // Auto-submit when time expires
  async autoSubmitExpired(assignmentId: string, code: string, language: string): Promise<CodeSubmission> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Get assignment details
      const assignment = await this.getAssignmentById(assignmentId);
      if (!assignment) throw new Error('Assignment not found');

      // Submit with auto-submitted flag
      const { data, error } = await supabase
        .from('coding_submissions')
        .insert({
          user_id: user.id,
          question_id: assignment.assigned_question_id,
          assignment_id: assignmentId,
          submitted_code: code,
          programming_language: language,
          execution_status: 'completed',
          submission_type: 'auto_submitted',
          is_final_submission: true,
          overall_score: 0, // No evaluation for auto-submitted
          ai_evaluation_status: 'failed'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error auto-submitting:', error);
      throw error;
    }
  }

  // Get remaining time for assignment
  async getRemainingTime(assignmentId: string): Promise<number> {
    try {
      const assignment = await this.getAssignmentById(assignmentId);
      if (!assignment) return 0;

      const expiresAt = new Date(assignment.expires_at).getTime();
      const now = new Date().getTime();
      const remaining = Math.max(0, Math.floor((expiresAt - now) / 1000));

      return remaining;
    } catch (error) {
      console.error('Error getting remaining time:', error);
      return 0;
    }
  }
  // Private helper methods
  private async getAssignmentById(assignmentId: string): Promise<UserQuestionAssignment | null> {
    try {
      const { data, error } = await supabase
        .from('user_coding_assignments')
        .select('*')
        .eq('id', assignmentId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching assignment:', error);
      return null;
    }
  }

  private async executeCodeSecurely(problemId: string, code: string, language: string): Promise<ExecutionResult> {
    try {
      // In production, this would call a secure sandboxed execution service
      // For now, simulate execution
      const problem = await this.getProblemWithTimeLimit(problemId);
      const testResults = problem.test_cases.map(testCase => ({
        ...testCase,
        actual: Math.random() > 0.3 ? testCase.expected_output : 'Wrong output',
        passed: Math.random() > 0.3
      }));

      return {
        success: true,
        test_results: testResults,
        execution_time: Math.random() * 1000,
        memory_used: Math.random() * 1024 * 1024
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Execution failed',
        test_results: []
      };
    }
  }

  private async evaluateWithAIFallback(code: string, language: string, executionResult: ExecutionResult): Promise<any> {
    const aiProviders = ['openai', 'anthropic', 'ollama', 'local'];
    
    // Try each AI provider
    for (const provider of aiProviders) {
      try {
        const evaluation = await this.callAIProvider(provider, code, language, executionResult);
        if (evaluation) {
          return { ...evaluation, provider, fallback_used: false };
        }
      } catch (error) {
        console.warn(`AI provider ${provider} failed:`, error);
        continue;
      }
    }

    // All AI providers failed, use basic fallback
    return this.getBasicEvaluation(executionResult);
  }

  private async callAIProvider(provider: string, code: string, language: string, executionResult: ExecutionResult): Promise<any> {
    // Simulate AI provider calls
    // In production, these would be actual API calls to different AI services
    const passedTests = executionResult.test_results.filter(test => test.passed).length;
    const totalTests = executionResult.test_results.length;
    const successRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

    return {
      overall_score: Math.min(successRate + Math.random() * 20, 100),
      code_quality: Math.min(successRate + Math.random() * 15, 100),
      efficiency: Math.min(successRate + Math.random() * 25, 100),
      correctness: successRate,
      feedback: `AI evaluation from ${provider}: Your solution shows good understanding of the problem.`,
      provider
    };
  }

  private getBasicEvaluation(executionResult: ExecutionResult): any {
    const passedTests = executionResult.test_results.filter(test => test.passed).length;
    const totalTests = executionResult.test_results.length;
    const successRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

    return {
      overall_score: successRate,
      code_quality: Math.min(successRate + 10, 100),
      efficiency: successRate,
      correctness: successRate,
      feedback: `Basic evaluation: ${passedTests}/${totalTests} test cases passed.`,
      provider: 'fallback',
      fallback_used: true
    };
  }

  // Legacy methods for backward compatibility
  async getProblems(): Promise<CodingProblem[]> {
    try {
      const { data, error } = await supabase
        .from('coding_questions_bank')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      return (data || []).map(problem => ({
        ...problem,
        test_cases: problem.test_cases || [],
        hidden_test_cases: problem.hidden_test_cases || [],
        examples: problem.examples || [],
        topics: problem.topics || [],
        alternative_solutions: problem.alternative_solutions || [],
        evaluation_rubric: problem.evaluation_rubric || {},
        timeLimit: problem.time_limit_seconds
      }));
    } catch (error) {
      console.error('Error fetching problems:', error);
      return [];
    }
  }

  async getProblem(id: string): Promise<CodingProblem> {
    return this.getProblemWithTimeLimit(id);
  }
}

export const enhancedCodingService = new EnhancedCodingService();