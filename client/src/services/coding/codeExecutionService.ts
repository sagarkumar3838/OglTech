import { supabase } from '../../config/supabase';

export interface TestCase {
  input: string;
  expectedOutput: string;
  explanation?: string;
  isHidden: boolean;
}

export interface TestResult {
  testCaseIndex: number;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  executionTime: number;
  memoryUsed: number;
  error?: string;
}

export interface ExecutionResult {
  status: 'success' | 'error' | 'timeout' | 'memory_limit';
  testResults: TestResult[];
  totalExecutionTime: number;
  totalMemoryUsed: number;
  score: number;
  passedTests: number;
  totalTests: number;
  error?: string;
}

export interface CodeSubmission {
  id: string;
  user_id: string;
  problem_id: string;
  code: string;
  language: string;
  status: string;
  score: number;
  execution_time: number;
  memory_used: number;
  test_results: TestResult[];
  ai_feedback?: string;
  ai_score?: number;
  plagiarism_score?: number;
  submitted_at: string;
}

class CodeExecutionService {
  private baseUrl = '/api/code-execution';

  /**
   * Execute code against test cases
   */
  async executeCode(
    code: string, 
    language: string, 
    testCases: TestCase[]
  ): Promise<ExecutionResult> {
    try {
      // For now, we'll simulate code execution
      // In production, this would call a secure Docker-based execution service
      return await this.simulateExecution(code, language, testCases);
    } catch (error) {
      console.error('Code execution error:', error);
      throw new Error('Failed to execute code');
    }
  }

  /**
   * Submit code solution for a problem
   */
  async submitSolution(
    problemId: string,
    code: string,
    language: string,
    testCases: TestCase[]
  ): Promise<CodeSubmission> {
    try {
      // Execute the code first
      const executionResult = await this.executeCode(code, language, testCases);
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Save submission to database
      const { data, error } = await supabase
        .from('code_submissions')
        .insert({
          user_id: user.id,
          problem_id: problemId,
          code,
          language,
          status: executionResult.status === 'success' ? 'passed' : 'failed',
          score: executionResult.score,
          execution_time: executionResult.totalExecutionTime,
          memory_used: executionResult.totalMemoryUsed,
          test_results: executionResult.testResults
        })
        .select()
        .single();

      if (error) throw error;

      // Update user progress
      await this.updateUserProgress(problemId, executionResult);

      return data;
    } catch (error) {
      console.error('Submission error:', error);
      throw new Error('Failed to submit solution');
    }
  }

  /**
   * Get user's submissions for a problem
   */
  async getUserSubmissions(problemId: string): Promise<CodeSubmission[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('code_submissions')
        .select('*')
        .eq('user_id', user.id)
        .eq('problem_id', problemId)
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching submissions:', error);
      throw new Error('Failed to fetch submissions');
    }
  }

  /**
   * Get user's best submission for a problem
   */
  async getBestSubmission(problemId: string): Promise<CodeSubmission | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('code_submissions')
        .select('*')
        .eq('user_id', user.id)
        .eq('problem_id', problemId)
        .order('score', { ascending: false })
        .order('execution_time', { ascending: true })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data || null;
    } catch (error) {
      console.error('Error fetching best submission:', error);
      return null;
    }
  }

  /**
   * Update user progress for a problem
   */
  private async updateUserProgress(
    problemId: string, 
    executionResult: ExecutionResult
  ): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const isCompleted = executionResult.status === 'success' && 
                         executionResult.passedTests === executionResult.totalTests;

      const { error } = await supabase
        .from('user_coding_progress')
        .upsert({
          user_id: user.id,
          problem_id: problemId,
          status: isCompleted ? 'completed' : 'in_progress',
          best_score: executionResult.score,
          attempts: 1, // This should be incremented
          total_time_spent: executionResult.totalExecutionTime,
          completed_at: isCompleted ? new Date().toISOString() : null
        }, {
          onConflict: 'user_id,problem_id'
        });

      if (error) console.error('Error updating progress:', error);
    } catch (error) {
      console.error('Error updating user progress:', error);
    }
  }

  /**
   * Simulate code execution (for development)
   * In production, this would be replaced with actual Docker-based execution
   */
  private async simulateExecution(
    code: string,
    language: string,
    testCases: TestCase[]
  ): Promise<ExecutionResult> {
    // Simulate execution delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

    const testResults: TestResult[] = [];
    let passedTests = 0;

    // Simulate test case execution
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      const executionTime = Math.floor(Math.random() * 500) + 50; // 50-550ms
      const memoryUsed = Math.floor(Math.random() * 1024) + 256; // 256-1280KB

      // Simple simulation logic - in reality this would execute the actual code
      const passed = this.simulateTestCaseResult(code, testCase, language);
      
      if (passed) passedTests++;

      testResults.push({
        testCaseIndex: i,
        passed,
        actualOutput: passed ? testCase.expectedOutput : this.generateWrongOutput(testCase.expectedOutput),
        expectedOutput: testCase.expectedOutput,
        executionTime,
        memoryUsed,
        error: !passed && Math.random() > 0.7 ? 'Runtime error: Index out of bounds' : undefined
      });
    }

    const totalExecutionTime = testResults.reduce((sum, result) => sum + result.executionTime, 0);
    const totalMemoryUsed = Math.max(...testResults.map(result => result.memoryUsed));
    const score = Math.floor((passedTests / testCases.length) * 100);

    return {
      status: passedTests === testCases.length ? 'success' : 'error',
      testResults,
      totalExecutionTime,
      totalMemoryUsed,
      score,
      passedTests,
      totalTests: testCases.length,
      error: passedTests === 0 ? 'All test cases failed' : undefined
    };
  }

  /**
   * Simulate test case result based on code quality
   */
  private simulateTestCaseResult(code: string, testCase: TestCase, language: string): boolean {
    // Simple heuristics to simulate code correctness
    const codeLength = code.length;
    const hasLoops = /for|while|forEach/.test(code);
    const hasConditionals = /if|else|switch/.test(code);
    const hasReturn = /return/.test(code);
    
    // Base probability based on code characteristics
    let probability = 0.3;
    
    if (codeLength > 50) probability += 0.2;
    if (hasLoops) probability += 0.2;
    if (hasConditionals) probability += 0.2;
    if (hasReturn) probability += 0.2;
    
    // Language-specific adjustments
    if (language === 'javascript' && code.includes('map') || code.includes('filter')) {
      probability += 0.1;
    }
    
    return Math.random() < probability;
  }

  /**
   * Generate a plausible wrong output for failed test cases
   */
  private generateWrongOutput(expectedOutput: string): string {
    // Simple logic to generate wrong outputs
    if (expectedOutput.includes('[') && expectedOutput.includes(']')) {
      // Array output - return empty array or wrong indices
      return Math.random() > 0.5 ? '[]' : '[0,0]';
    }
    
    if (!isNaN(Number(expectedOutput))) {
      // Numeric output - return a different number
      const num = Number(expectedOutput);
      return String(num + Math.floor(Math.random() * 10) - 5);
    }
    
    if (expectedOutput.includes('"')) {
      // String output - return modified string
      return '"wrong output"';
    }
    
    return 'undefined';
  }

  /**
   * Get execution statistics for admin dashboard
   */
  async getExecutionStats(): Promise<{
    totalSubmissions: number;
    successfulSubmissions: number;
    averageExecutionTime: number;
    languageDistribution: Record<string, number>;
  }> {
    try {
      const { data, error } = await supabase
        .from('code_submissions')
        .select('status, execution_time, language');

      if (error) throw error;

      const totalSubmissions = data.length;
      const successfulSubmissions = data.filter(s => s.status === 'passed').length;
      const averageExecutionTime = data.reduce((sum, s) => sum + (s.execution_time || 0), 0) / totalSubmissions;
      
      const languageDistribution: Record<string, number> = {};
      data.forEach(s => {
        languageDistribution[s.language] = (languageDistribution[s.language] || 0) + 1;
      });

      return {
        totalSubmissions,
        successfulSubmissions,
        averageExecutionTime,
        languageDistribution
      };
    } catch (error) {
      console.error('Error fetching execution stats:', error);
      throw new Error('Failed to fetch execution statistics');
    }
  }
}

export const codeExecutionService = new CodeExecutionService();
export default codeExecutionService;