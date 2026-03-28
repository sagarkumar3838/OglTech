import { supabase } from '../config/supabase';

export interface CodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  programming_language: string;
  starter_code: string;
  test_cases: TestCase[];
  hidden_test_cases?: TestCase[];
  skill_name: string;
  topics: string[];
  time_limit: number;
  memory_limit: number;
  evaluation_criteria: Record<string, number>;
  total_submissions?: number;
  avg_score?: number;
  success_rate?: number;
}

export interface TestCase {
  input: string;
  expected: string;
  description?: string;
  actual?: string;
  passed?: boolean;
}

export interface CodeSubmission {
  id: string;
  user_id: string;
  problem_id: string;
  code: string;
  language: string;
  status: 'pending' | 'running' | 'completed' | 'error' | 'timeout';
  execution_time?: number;
  memory_used?: number;
  test_results: Record<string, any>;
  passed_tests: number;
  total_tests: number;
  success_rate: number;
  ai_overall_score: number;
  code_quality_score: number;
  efficiency_score: number;
  readability_score: number;
  ai_feedback?: string;
  ai_suggestions?: string[];
  submitted_at: string;
  evaluated_at?: string;
}

export interface ExecutionResult {
  success: boolean;
  output?: string;
  error?: string;
  execution_time?: number;
  memory_used?: number;
  test_results: TestCase[];
}

class CodingService {
  // Fetch all coding problems
  async getProblems(): Promise<CodingProblem[]> {
    try {
      const { data, error } = await supabase
        .from('coding_problems')
        .select(`
          *,
          code_submissions(
            ai_overall_score,
            success_rate
          )
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Calculate statistics for each problem
      return data.map(problem => ({
        ...problem,
        total_submissions: problem.code_submissions?.length || 0,
        avg_score: problem.code_submissions?.length > 0 
          ? problem.code_submissions.reduce((sum: number, sub: any) => sum + (sub.ai_overall_score || 0), 0) / problem.code_submissions.length
          : 0,
        success_rate: problem.code_submissions?.length > 0
          ? problem.code_submissions.reduce((sum: number, sub: any) => sum + (sub.success_rate || 0), 0) / problem.code_submissions.length
          : 0
      }));
    } catch (error) {
      console.error('Error fetching problems:', error);
      throw error;
    }
  }

  // Fetch a specific problem by ID
  async getProblem(id: string): Promise<CodingProblem> {
    try {
      const { data, error } = await supabase
        .from('coding_problems')
        .select('*')
        .eq('id', id)
        .eq('is_active', true)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching problem:', error);
      throw error;
    }
  }

  // Execute code and run tests
  async executeCode(problemId: string, code: string, language: string): Promise<ExecutionResult> {
    try {
      // Get the problem to access test cases
      const problem = await this.getProblem(problemId);
      
      // For now, we'll simulate code execution
      // In production, this would call a secure code execution service
      const testResults = await this.simulateCodeExecution(code, language, problem.test_cases);
      
      return {
        success: true,
        test_results: testResults,
        execution_time: Math.random() * 1000, // Simulated
        memory_used: Math.random() * 1024 * 1024 // Simulated
      };
    } catch (error) {
      console.error('Error executing code:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Execution failed',
        test_results: []
      };
    }
  }

  // Submit code for evaluation
  async submitCode(problemId: string, code: string, language: string): Promise<CodeSubmission> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // First execute the code to get test results
      const executionResult = await this.executeCode(problemId, code, language);
      
      // Calculate basic metrics
      const passedTests = executionResult.test_results.filter(test => test.passed).length;
      const totalTests = executionResult.test_results.length;
      const successRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

      // Get AI evaluation
      const aiEvaluation = await this.getAIEvaluation(code, language, executionResult);

      // Insert submission
      const { data, error } = await supabase
        .from('code_submissions')
        .insert({
          user_id: user.id,
          problem_id: problemId,
          code,
          language,
          status: 'completed',
          execution_time: executionResult.execution_time,
          memory_used: executionResult.memory_used,
          test_results: executionResult.test_results,
          passed_tests: passedTests,
          total_tests: totalTests,
          success_rate: successRate,
          ai_overall_score: aiEvaluation.overall_score,
          code_quality_score: aiEvaluation.code_quality,
          efficiency_score: aiEvaluation.efficiency,
          readability_score: aiEvaluation.readability,
          ai_feedback: aiEvaluation.feedback,
          ai_suggestions: aiEvaluation.suggestions,
          evaluated_at: new Date().toISOString()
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

  // Get user's submissions for a problem
  async getUserSubmissions(problemId: string): Promise<CodeSubmission[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('code_submissions')
        .select('*')
        .eq('user_id', user.id)
        .eq('problem_id', problemId)
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching user submissions:', error);
      return [];
    }
  }

  // Get user's coding statistics
  async getUserStats(): Promise<any> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('user_coding_performance')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      console.error('Error fetching user stats:', error);
      return null;
    }
  }

  // Private helper methods

  private async simulateCodeExecution(code: string, language: string, testCases: TestCase[]): Promise<TestCase[]> {
    // This is a simulation - in production, you'd use a secure sandbox
    return testCases.map(testCase => {
      // Simple simulation logic
      const passed = Math.random() > 0.3; // 70% pass rate for simulation
      return {
        ...testCase,
        actual: passed ? testCase.expected : 'Wrong output',
        passed
      };
    });
  }

  private async getAIEvaluation(code: string, language: string, executionResult: ExecutionResult): Promise<any> {
    try {
      // Call AI service for code evaluation
      const response = await fetch('/api/ai/evaluate-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          language,
          execution_result: executionResult
        })
      });

      if (response.ok) {
        return await response.json();
      } else {
        // Fallback to basic evaluation
        return this.getBasicEvaluation(executionResult);
      }
    } catch (error) {
      console.error('AI evaluation failed, using basic evaluation:', error);
      return this.getBasicEvaluation(executionResult);
    }
  }

  private getBasicEvaluation(executionResult: ExecutionResult): any {
    const passedTests = executionResult.test_results.filter(test => test.passed).length;
    const totalTests = executionResult.test_results.length;
    const successRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

    return {
      overall_score: successRate,
      code_quality: Math.min(successRate + 10, 100), // Slight bonus for basic quality
      efficiency: successRate,
      readability: successRate,
      feedback: `Your solution passed ${passedTests} out of ${totalTests} test cases.`,
      suggestions: [
        'Consider edge cases',
        'Optimize for better performance',
        'Add comments for clarity'
      ]
    };
  }
}

export const codingService = new CodingService();