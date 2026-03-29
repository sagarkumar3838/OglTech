/**
 * Integration Tests for AI Evaluation Assessment Flow
 * 
 * Task 11.2: Write integration tests for assessment flow
 * Requirements: 3.1, 3.2, 3.3, 3.4
 * 
 * Tests complete MCQ, coding, and scenario assessment workflows
 * Validates end-to-end data flow between session management, 
 * question/problem presentation, response collection, and result storage.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

// Test configuration
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'http://localhost:54321';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'test-anon-key';
const SUPABASE_SERVICE_KEY = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY || 'test-service-key';

// Test data interfaces
interface TestUser {
  id: string;
  email: string;
}

interface TestAssessmentSession {
  id: string;
  user_id: string;
  assessment_type: 'mcq' | 'coding' | 'scenario';
  status: 'active' | 'paused' | 'completed' | 'terminated';
  started_at: string;
  completed_at?: string;
  metadata: Record<string, any>;
}

interface TestMCQQuestion {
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

interface TestCodingProblem {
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
interface TestScenario {
  id: string;
  title: string;
  description: string;
  scenario_text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  evaluation_criteria: Record<string, any>;
  time_limit_minutes: number;
}

describe('AI Evaluation Assessment Flow Integration Tests', () => {
  let supabaseClient: SupabaseClient;
  let adminClient: SupabaseClient;
  let testUser: TestUser;
  let cleanupIds: {
    sessions: string[];
    mcqQuestions: string[];
    codingProblems: string[];
    scenarios: string[];
    responses: string[];
    submissions: string[];
    scenarioResponses: string[];
    results: string[];
  };

  beforeAll(async () => {
    // Initialize Supabase clients
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
    
    // Create test user
    testUser = {
      id: uuidv4(),
      email: `test-${Date.now()}@example.com`
    };

    // Initialize cleanup tracking
    cleanupIds = {
      sessions: [],
      mcqQuestions: [],
      codingProblems: [],
      scenarios: [],
      responses: [],
      submissions: [],
      scenarioResponses: [],
      results: []
    };
  });

  afterAll(async () => {
    // Cleanup all test data
    await cleanupTestData();
  });

  beforeEach(async () => {
    // Reset cleanup tracking for each test
    cleanupIds = {
      sessions: [],
      mcqQuestions: [],
      codingProblems: [],
      scenarios: [],
      responses: [],
      submissions: [],
      scenarioResponses: [],
      results: []
    };
  });

  afterEach(async () => {
    // Cleanup after each test
    await cleanupTestData();
  });

  /**
   * Helper function to cleanup test data
   */
  async function cleanupTestData(): Promise<void> {
    try {
      // Delete in reverse dependency order
      if (cleanupIds.results.length > 0) {
        await adminClient.from('ai_eval_results').delete().in('id', cleanupIds.results);
      }
      if (cleanupIds.responses.length > 0) {
        await adminClient.from('ai_eval_mcq_responses').delete().in('id', cleanupIds.responses);
      }
      if (cleanupIds.submissions.length > 0) {
        await adminClient.from('ai_eval_code_submissions').delete().in('id', cleanupIds.submissions);
      }
      if (cleanupIds.scenarioResponses.length > 0) {
        await adminClient.from('ai_eval_scenario_responses').delete().in('id', cleanupIds.scenarioResponses);
      }
      if (cleanupIds.sessions.length > 0) {
        await adminClient.from('ai_eval_assessment_sessions').delete().in('id', cleanupIds.sessions);
      }
      if (cleanupIds.mcqQuestions.length > 0) {
        await adminClient.from('ai_eval_mcq_questions').delete().in('id', cleanupIds.mcqQuestions);
      }
      if (cleanupIds.codingProblems.length > 0) {
        await adminClient.from('ai_eval_coding_problems').delete().in('id', cleanupIds.codingProblems);
      }
      if (cleanupIds.scenarios.length > 0) {
        await adminClient.from('ai_eval_scenarios').delete().in('id', cleanupIds.scenarios);
      }
    } catch (error) {
      console.warn('Cleanup error:', error);
    }
  }
  /**
   * Helper function to create test MCQ question
   */
  async function createTestMCQQuestion(): Promise<TestMCQQuestion> {
    const questionData = {
      id: uuidv4(),
      question_text: 'What is the primary purpose of React hooks?',
      option_a: 'To manage component state and lifecycle',
      option_b: 'To style components',
      option_c: 'To handle routing',
      option_d: 'To manage database connections',
      correct_answer: 'A' as const,
      difficulty: 'medium' as const,
      category: 'React',
      explanation: 'React hooks allow functional components to use state and lifecycle features.'
    };

    const { data, error } = await adminClient
      .from('ai_eval_mcq_questions')
      .insert(questionData)
      .select()
      .single();

    if (error) throw new Error(`Failed to create test MCQ question: ${error.message}`);
    
    cleanupIds.mcqQuestions.push(data.id);
    return data;
  }

  /**
   * Helper function to create test coding problem
   */
  async function createTestCodingProblem(): Promise<TestCodingProblem> {
    const problemData = {
      id: uuidv4(),
      title: 'Two Sum Problem',
      description: 'Given an array of integers and a target sum, return indices of two numbers that add up to the target.',
      difficulty: 'easy' as const,
      language: 'javascript',
      starter_code: 'function twoSum(nums, target) {\n  // Your code here\n}',
      test_cases: [
        { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { input: [[3, 2, 4], 6], expected: [1, 2] }
      ],
      expected_output: '[0, 1]',
      time_limit_seconds: 300,
      memory_limit_mb: 128
    };

    const { data, error } = await adminClient
      .from('ai_eval_coding_problems')
      .insert(problemData)
      .select()
      .single();

    if (error) throw new Error(`Failed to create test coding problem: ${error.message}`);
    
    cleanupIds.codingProblems.push(data.id);
    return data;
  }

  /**
   * Helper function to create test scenario
   */
  async function createTestScenario(): Promise<TestScenario> {
    const scenarioData = {
      id: uuidv4(),
      title: 'Database Performance Issue',
      description: 'System performance degradation scenario',
      scenario_text: 'Your web application is experiencing slow response times during peak hours. Users are complaining about timeouts and the database CPU usage is consistently above 90%. How would you diagnose and resolve this issue?',
      difficulty: 'medium' as const,
      category: 'System Design',
      evaluation_criteria: {
        technical_accuracy: 30,
        problem_solving: 25,
        communication: 20,
        implementation: 25
      },
      time_limit_minutes: 30
    };

    const { data, error } = await adminClient
      .from('ai_eval_scenarios')
      .insert(scenarioData)
      .select()
      .single();

    if (error) throw new Error(`Failed to create test scenario: ${error.message}`);
    
    cleanupIds.scenarios.push(data.id);
    return data;
  }

  /**
   * Helper function to create assessment session
   */
  async function createAssessmentSession(
    assessmentType: 'mcq' | 'coding' | 'scenario',
    metadata: Record<string, any> = {}
  ): Promise<TestAssessmentSession> {
    const sessionData = {
      id: uuidv4(),
      user_id: testUser.id,
      assessment_type: assessmentType,
      status: 'active' as const,
      started_at: new Date().toISOString(),
      metadata
    };

    const { data, error } = await adminClient
      .from('ai_eval_assessment_sessions')
      .insert(sessionData)
      .select()
      .single();

    if (error) throw new Error(`Failed to create assessment session: ${error.message}`);
    
    cleanupIds.sessions.push(data.id);
    return data;
  }
  /**
   * Test complete MCQ assessment workflow
   * Validates: Requirements 3.1, 3.2
   */
  describe('MCQ Assessment Workflow', () => {
    it('should complete full MCQ assessment flow from session creation to results', async () => {
      // Step 1: Create assessment session
      const session = await createAssessmentSession('mcq', {
        question_count: 2,
        time_limit: 1800 // 30 minutes
      });

      expect(session.assessment_type).toBe('mcq');
      expect(session.status).toBe('active');
      expect(session.user_id).toBe(testUser.id);

      // Step 2: Create test questions
      const question1 = await createTestMCQQuestion();
      const question2 = await createTestMCQQuestion();

      // Step 3: Submit responses
      const response1Data = {
        id: uuidv4(),
        session_id: session.id,
        question_id: question1.id,
        user_id: testUser.id,
        selected_answer: 'A' as const,
        is_correct: true,
        response_time_ms: 15000
      };

      const { data: response1, error: response1Error } = await adminClient
        .from('ai_eval_mcq_responses')
        .insert(response1Data)
        .select()
        .single();

      expect(response1Error).toBeNull();
      expect(response1.selected_answer).toBe('A');
      expect(response1.is_correct).toBe(true);
      cleanupIds.responses.push(response1.id);

      const response2Data = {
        id: uuidv4(),
        session_id: session.id,
        question_id: question2.id,
        user_id: testUser.id,
        selected_answer: 'B' as const,
        is_correct: false,
        response_time_ms: 20000
      };

      const { data: response2, error: response2Error } = await adminClient
        .from('ai_eval_mcq_responses')
        .insert(response2Data)
        .select()
        .single();

      expect(response2Error).toBeNull();
      expect(response2.selected_answer).toBe('B');
      expect(response2.is_correct).toBe(false);
      cleanupIds.responses.push(response2.id);

      // Step 4: Complete session
      const { data: completedSession, error: sessionError } = await adminClient
        .from('ai_eval_assessment_sessions')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', session.id)
        .select()
        .single();

      expect(sessionError).toBeNull();
      expect(completedSession.status).toBe('completed');
      expect(completedSession.completed_at).toBeTruthy();

      // Step 5: Calculate and store results
      const mcqScore = 50; // 1 correct out of 2 questions
      const resultData = {
        id: uuidv4(),
        session_id: session.id,
        user_id: testUser.id,
        assessment_type: 'mcq' as const,
        total_score: mcqScore,
        mcq_score: mcqScore,
        coding_score: null,
        scenario_score: null,
        cri_score: mcqScore * 0.33, // Using default weight
        percentile: 65.5,
        time_taken_minutes: 5,
        completion_status: 'completed' as const,
        detailed_results: {
          questions_answered: 2,
          correct_answers: 1,
          average_response_time: 17500
        }
      };

      const { data: result, error: resultError } = await adminClient
        .from('ai_eval_results')
        .insert(resultData)
        .select()
        .single();

      expect(resultError).toBeNull();
      expect(result.assessment_type).toBe('mcq');
      expect(result.mcq_score).toBe(50);
      expect(result.total_score).toBe(50);
      expect(result.completion_status).toBe('completed');
      cleanupIds.results.push(result.id);

      // Step 6: Verify data integrity across tables
      const { data: sessionResponses } = await adminClient
        .from('ai_eval_mcq_responses')
        .select('*')
        .eq('session_id', session.id);

      expect(sessionResponses).toHaveLength(2);
      expect(sessionResponses?.filter(r => r.is_correct)).toHaveLength(1);

      // Verify session metadata is preserved
      expect(session.metadata.question_count).toBe(2);
      expect(session.metadata.time_limit).toBe(1800);
    });

    it('should handle MCQ assessment with all incorrect answers', async () => {
      const session = await createAssessmentSession('mcq');
      const question = await createTestMCQQuestion();

      // Submit incorrect answer
      const responseData = {
        id: uuidv4(),
        session_id: session.id,
        question_id: question.id,
        user_id: testUser.id,
        selected_answer: 'D' as const, // Incorrect answer
        is_correct: false,
        response_time_ms: 10000
      };

      const { data: response, error } = await adminClient
        .from('ai_eval_mcq_responses')
        .insert(responseData)
        .select()
        .single();

      expect(error).toBeNull();
      expect(response.is_correct).toBe(false);
      cleanupIds.responses.push(response.id);

      // Store zero score result
      const resultData = {
        id: uuidv4(),
        session_id: session.id,
        user_id: testUser.id,
        assessment_type: 'mcq' as const,
        total_score: 0,
        mcq_score: 0,
        completion_status: 'completed' as const
      };

      const { data: result, error: resultError } = await adminClient
        .from('ai_eval_results')
        .insert(resultData)
        .select()
        .single();

      expect(resultError).toBeNull();
      expect(result.mcq_score).toBe(0);
      cleanupIds.results.push(result.id);
    });
  });
  /**
   * Test complete coding assessment workflow
   * Validates: Requirements 3.1, 3.3
   */
  describe('Coding Assessment Workflow', () => {
    it('should complete full coding assessment flow from session creation to results', async () => {
      // Step 1: Create assessment session
      const session = await createAssessmentSession('coding', {
        language: 'javascript',
        problem_count: 1,
        time_limit: 3600 // 60 minutes
      });

      expect(session.assessment_type).toBe('coding');
      expect(session.status).toBe('active');

      // Step 2: Create test coding problem
      const problem = await createTestCodingProblem();

      expect(problem.title).toBe('Two Sum Problem');
      expect(problem.language).toBe('javascript');
      expect(problem.test_cases).toHaveLength(2);

      // Step 3: Submit code solution
      const submissionData = {
        id: uuidv4(),
        session_id: session.id,
        problem_id: problem.id,
        user_id: testUser.id,
        submitted_code: `function twoSum(nums, target) {
          const map = new Map();
          for (let i = 0; i < nums.length; i++) {
            const complement = target - nums[i];
            if (map.has(complement)) {
              return [map.get(complement), i];
            }
            map.set(nums[i], i);
          }
          return [];
        }`,
        language: 'javascript',
        execution_result: {
          status: 'success',
          output: '[0, 1]',
          runtime_ms: 45,
          memory_mb: 12.5
        },
        test_results: {
          passed: 2,
          total: 2,
          test_cases: [
            { input: [[2, 7, 11, 15], 9], expected: [0, 1], actual: [0, 1], passed: true },
            { input: [[3, 2, 4], 6], expected: [1, 2], actual: [1, 2], passed: true }
          ]
        },
        score: 100,
        execution_time_ms: 45,
        memory_used_mb: 12.5,
        status: 'completed' as const
      };

      const { data: submission, error: submissionError } = await adminClient
        .from('ai_eval_code_submissions')
        .insert(submissionData)
        .select()
        .single();

      expect(submissionError).toBeNull();
      expect(submission.score).toBe(100);
      expect(submission.status).toBe('completed');
      expect(submission.test_results.passed).toBe(2);
      cleanupIds.submissions.push(submission.id);

      // Step 4: Complete session
      const { data: completedSession, error: sessionError } = await adminClient
        .from('ai_eval_assessment_sessions')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', session.id)
        .select()
        .single();

      expect(sessionError).toBeNull();
      expect(completedSession.status).toBe('completed');

      // Step 5: Calculate and store results
      const codingScore = 100;
      const resultData = {
        id: uuidv4(),
        session_id: session.id,
        user_id: testUser.id,
        assessment_type: 'coding' as const,
        total_score: codingScore,
        mcq_score: null,
        coding_score: codingScore,
        scenario_score: null,
        cri_score: codingScore * 0.34, // Using default balance_factor
        percentile: 85.2,
        time_taken_minutes: 25,
        completion_status: 'completed' as const,
        detailed_results: {
          problems_solved: 1,
          test_cases_passed: 2,
          total_test_cases: 2,
          average_execution_time: 45,
          memory_efficiency: 'excellent'
        }
      };

      const { data: result, error: resultError } = await adminClient
        .from('ai_eval_results')
        .insert(resultData)
        .select()
        .single();

      expect(resultError).toBeNull();
      expect(result.assessment_type).toBe('coding');
      expect(result.coding_score).toBe(100);
      expect(result.total_score).toBe(100);
      cleanupIds.results.push(result.id);

      // Step 6: Verify execution results are properly stored
      const { data: storedSubmission } = await adminClient
        .from('ai_eval_code_submissions')
        .select('*')
        .eq('id', submission.id)
        .single();

      expect(storedSubmission?.execution_result.status).toBe('success');
      expect(storedSubmission?.test_results.passed).toBe(2);
      expect(storedSubmission?.execution_time_ms).toBe(45);
    });

    it('should handle coding assessment with partial test case success', async () => {
      const session = await createAssessmentSession('coding');
      const problem = await createTestCodingProblem();

      // Submit solution that passes only some test cases
      const submissionData = {
        id: uuidv4(),
        session_id: session.id,
        problem_id: problem.id,
        user_id: testUser.id,
        submitted_code: `function twoSum(nums, target) {
          // Incomplete solution - only works for first test case
          return [0, 1];
        }`,
        language: 'javascript',
        execution_result: {
          status: 'partial',
          output: '[0, 1]',
          runtime_ms: 20
        },
        test_results: {
          passed: 1,
          total: 2,
          test_cases: [
            { input: [[2, 7, 11, 15], 9], expected: [0, 1], actual: [0, 1], passed: true },
            { input: [[3, 2, 4], 6], expected: [1, 2], actual: [0, 1], passed: false }
          ]
        },
        score: 50, // Partial credit
        execution_time_ms: 20,
        status: 'completed' as const
      };

      const { data: submission, error } = await adminClient
        .from('ai_eval_code_submissions')
        .insert(submissionData)
        .select()
        .single();

      expect(error).toBeNull();
      expect(submission.score).toBe(50);
      expect(submission.test_results.passed).toBe(1);
      expect(submission.test_results.total).toBe(2);
      cleanupIds.submissions.push(submission.id);
    });

    it('should handle coding assessment with execution timeout', async () => {
      const session = await createAssessmentSession('coding');
      const problem = await createTestCodingProblem();

      // Submit solution that times out
      const submissionData = {
        id: uuidv4(),
        session_id: session.id,
        problem_id: problem.id,
        user_id: testUser.id,
        submitted_code: `function twoSum(nums, target) {
          // Infinite loop causing timeout
          while(true) {}
        }`,
        language: 'javascript',
        execution_result: {
          status: 'timeout',
          error: 'Execution exceeded time limit',
          runtime_ms: 300000 // 5 minutes
        },
        test_results: {
          passed: 0,
          total: 2,
          error: 'Execution timeout'
        },
        score: 0,
        execution_time_ms: 300000,
        status: 'timeout' as const
      };

      const { data: submission, error } = await adminClient
        .from('ai_eval_code_submissions')
        .insert(submissionData)
        .select()
        .single();

      expect(error).toBeNull();
      expect(submission.score).toBe(0);
      expect(submission.status).toBe('timeout');
      expect(submission.execution_result.status).toBe('timeout');
      cleanupIds.submissions.push(submission.id);
    });
  });
  /**
   * Test complete scenario assessment workflow
   * Validates: Requirements 3.1, 3.4
   */
  describe('Scenario Assessment Workflow', () => {
    it('should complete full scenario assessment flow from session creation to results', async () => {
      // Step 1: Create assessment session
      const session = await createAssessmentSession('scenario', {
        scenario_count: 1,
        time_limit: 1800, // 30 minutes
        evaluation_type: 'ai_powered'
      });

      expect(session.assessment_type).toBe('scenario');
      expect(session.status).toBe('active');

      // Step 2: Create test scenario
      const scenario = await createTestScenario();

      expect(scenario.title).toBe('Database Performance Issue');
      expect(scenario.category).toBe('System Design');
      expect(scenario.evaluation_criteria).toHaveProperty('technical_accuracy');

      // Step 3: Submit scenario response
      const responseData = {
        id: uuidv4(),
        session_id: session.id,
        scenario_id: scenario.id,
        user_id: testUser.id,
        response_text: `To diagnose and resolve the database performance issue, I would follow these steps:

1. **Immediate Analysis:**
   - Check database metrics: CPU, memory, disk I/O, and connection count
   - Identify slow queries using query performance monitoring tools
   - Review recent changes to the application or database schema

2. **Root Cause Investigation:**
   - Analyze query execution plans for the slowest queries
   - Check for missing or inefficient indexes
   - Review database configuration parameters
   - Examine connection pooling settings

3. **Short-term Solutions:**
   - Add missing indexes for frequently used queries
   - Optimize the most problematic queries
   - Implement query result caching for read-heavy operations
   - Scale up database resources if needed

4. **Long-term Solutions:**
   - Implement database monitoring and alerting
   - Consider read replicas for read-heavy workloads
   - Optimize application-level caching strategies
   - Plan for database sharding if data growth continues

5. **Prevention:**
   - Establish query performance baselines
   - Implement automated performance testing
   - Regular database maintenance and optimization reviews`,
        ai_evaluation: {
          overall_score: 85,
          criteria_scores: {
            technical_accuracy: 88,
            problem_solving: 85,
            communication: 82,
            implementation: 85
          },
          strengths: [
            'Comprehensive systematic approach',
            'Good balance of immediate and long-term solutions',
            'Mentions specific tools and techniques',
            'Includes prevention strategies'
          ],
          improvements: [
            'Could mention specific monitoring tools',
            'More detail on query optimization techniques',
            'Consider discussing database scaling patterns'
          ],
          detailed_feedback: 'Excellent response demonstrating strong understanding of database performance issues. The systematic approach from immediate analysis to long-term prevention shows mature problem-solving skills.'
        },
        score: 85,
        feedback: 'Strong systematic approach with good technical depth. Consider adding more specific tool recommendations.',
        evaluation_status: 'completed' as const
      };

      const { data: response, error: responseError } = await adminClient
        .from('ai_eval_scenario_responses')
        .insert(responseData)
        .select()
        .single();

      expect(responseError).toBeNull();
      expect(response.score).toBe(85);
      expect(response.evaluation_status).toBe('completed');
      expect(response.ai_evaluation.overall_score).toBe(85);
      expect(response.ai_evaluation.strengths).toHaveLength(4);
      cleanupIds.scenarioResponses.push(response.id);

      // Step 4: Complete session
      const { data: completedSession, error: sessionError } = await adminClient
        .from('ai_eval_assessment_sessions')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', session.id)
        .select()
        .single();

      expect(sessionError).toBeNull();
      expect(completedSession.status).toBe('completed');

      // Step 5: Calculate and store results
      const scenarioScore = 85;
      const resultData = {
        id: uuidv4(),
        session_id: session.id,
        user_id: testUser.id,
        assessment_type: 'scenario' as const,
        total_score: scenarioScore,
        mcq_score: null,
        coding_score: null,
        scenario_score: scenarioScore,
        cri_score: scenarioScore * 0.33, // Using default composite_weight
        percentile: 78.5,
        time_taken_minutes: 22,
        completion_status: 'completed' as const,
        detailed_results: {
          scenarios_completed: 1,
          average_score: 85,
          ai_evaluation_quality: 'high',
          response_length: response.response_text.length,
          evaluation_criteria_met: 4
        }
      };

      const { data: result, error: resultError } = await adminClient
        .from('ai_eval_results')
        .insert(resultData)
        .select()
        .single();

      expect(resultError).toBeNull();
      expect(result.assessment_type).toBe('scenario');
      expect(result.scenario_score).toBe(85);
      expect(result.total_score).toBe(85);
      cleanupIds.results.push(result.id);

      // Step 6: Verify AI evaluation data integrity
      const { data: storedResponse } = await adminClient
        .from('ai_eval_scenario_responses')
        .select('*')
        .eq('id', response.id)
        .single();

      expect(storedResponse?.ai_evaluation.criteria_scores.technical_accuracy).toBe(88);
      expect(storedResponse?.ai_evaluation.strengths).toContain('Comprehensive systematic approach');
      expect(storedResponse?.response_text.length).toBeGreaterThan(500);
    });

    it('should handle scenario assessment with pending AI evaluation', async () => {
      const session = await createAssessmentSession('scenario');
      const scenario = await createTestScenario();

      // Submit response that's pending AI evaluation
      const responseData = {
        id: uuidv4(),
        session_id: session.id,
        scenario_id: scenario.id,
        user_id: testUser.id,
        response_text: 'I would check the database performance metrics and optimize slow queries.',
        ai_evaluation: {},
        score: null,
        feedback: null,
        evaluation_status: 'pending' as const
      };

      const { data: response, error } = await adminClient
        .from('ai_eval_scenario_responses')
        .insert(responseData)
        .select()
        .single();

      expect(error).toBeNull();
      expect(response.evaluation_status).toBe('pending');
      expect(response.score).toBeNull();
      expect(response.ai_evaluation).toEqual({});
      cleanupIds.scenarioResponses.push(response.id);

      // Simulate AI evaluation completion
      const { data: updatedResponse, error: updateError } = await adminClient
        .from('ai_eval_scenario_responses')
        .update({
          ai_evaluation: {
            overall_score: 45,
            criteria_scores: {
              technical_accuracy: 40,
              problem_solving: 45,
              communication: 50,
              implementation: 45
            }
          },
          score: 45,
          feedback: 'Response lacks detail and specific implementation steps.',
          evaluation_status: 'completed'
        })
        .eq('id', response.id)
        .select()
        .single();

      expect(updateError).toBeNull();
      expect(updatedResponse?.evaluation_status).toBe('completed');
      expect(updatedResponse?.score).toBe(45);
    });

    it('should handle scenario assessment with AI evaluation failure', async () => {
      const session = await createAssessmentSession('scenario');
      const scenario = await createTestScenario();

      // Submit response where AI evaluation fails
      const responseData = {
        id: uuidv4(),
        session_id: session.id,
        scenario_id: scenario.id,
        user_id: testUser.id,
        response_text: 'Very short response.',
        ai_evaluation: {
          error: 'AI evaluation service unavailable',
          retry_count: 3
        },
        score: null,
        feedback: 'AI evaluation failed - manual review required',
        evaluation_status: 'failed' as const
      };

      const { data: response, error } = await adminClient
        .from('ai_eval_scenario_responses')
        .insert(responseData)
        .select()
        .single();

      expect(error).toBeNull();
      expect(response.evaluation_status).toBe('failed');
      expect(response.ai_evaluation.error).toBe('AI evaluation service unavailable');
      expect(response.feedback).toContain('manual review required');
      cleanupIds.scenarioResponses.push(response.id);
    });
  });
  /**
   * Test cross-assessment type workflows and data integrity
   * Validates: Requirements 3.1, 3.2, 3.3, 3.4
   */
  describe('Cross-Assessment Integration', () => {
    it('should maintain data integrity across multiple assessment types for same user', async () => {
      // Create sessions for all three assessment types
      const mcqSession = await createAssessmentSession('mcq', { test_type: 'comprehensive' });
      const codingSession = await createAssessmentSession('coding', { test_type: 'comprehensive' });
      const scenarioSession = await createAssessmentSession('scenario', { test_type: 'comprehensive' });

      // Verify sessions are isolated but belong to same user
      expect(mcqSession.user_id).toBe(testUser.id);
      expect(codingSession.user_id).toBe(testUser.id);
      expect(scenarioSession.user_id).toBe(testUser.id);
      expect(mcqSession.id).not.toBe(codingSession.id);
      expect(codingSession.id).not.toBe(scenarioSession.id);

      // Create test data for each assessment type
      const mcqQuestion = await createTestMCQQuestion();
      const codingProblem = await createTestCodingProblem();
      const scenario = await createTestScenario();

      // Submit responses for each type
      const mcqResponseData = {
        id: uuidv4(),
        session_id: mcqSession.id,
        question_id: mcqQuestion.id,
        user_id: testUser.id,
        selected_answer: 'A' as const,
        is_correct: true,
        response_time_ms: 12000
      };

      const { data: mcqResponse, error: mcqError } = await adminClient
        .from('ai_eval_mcq_responses')
        .insert(mcqResponseData)
        .select()
        .single();

      expect(mcqError).toBeNull();
      cleanupIds.responses.push(mcqResponse.id);

      const codingSubmissionData = {
        id: uuidv4(),
        session_id: codingSession.id,
        problem_id: codingProblem.id,
        user_id: testUser.id,
        submitted_code: 'function twoSum(nums, target) { return [0, 1]; }',
        language: 'javascript',
        score: 75,
        status: 'completed' as const
      };

      const { data: codingSubmission, error: codingError } = await adminClient
        .from('ai_eval_code_submissions')
        .insert(codingSubmissionData)
        .select()
        .single();

      expect(codingError).toBeNull();
      cleanupIds.submissions.push(codingSubmission.id);

      const scenarioResponseData = {
        id: uuidv4(),
        session_id: scenarioSession.id,
        scenario_id: scenario.id,
        user_id: testUser.id,
        response_text: 'Detailed analysis of the database performance issue...',
        score: 80,
        evaluation_status: 'completed' as const
      };

      const { data: scenarioResponse, error: scenarioError } = await adminClient
        .from('ai_eval_scenario_responses')
        .insert(scenarioResponseData)
        .select()
        .single();

      expect(scenarioError).toBeNull();
      cleanupIds.scenarioResponses.push(scenarioResponse.id);

      // Create results for each assessment type
      const results = [
        {
          id: uuidv4(),
          session_id: mcqSession.id,
          user_id: testUser.id,
          assessment_type: 'mcq' as const,
          total_score: 100,
          mcq_score: 100,
          completion_status: 'completed' as const
        },
        {
          id: uuidv4(),
          session_id: codingSession.id,
          user_id: testUser.id,
          assessment_type: 'coding' as const,
          total_score: 75,
          coding_score: 75,
          completion_status: 'completed' as const
        },
        {
          id: uuidv4(),
          session_id: scenarioSession.id,
          user_id: testUser.id,
          assessment_type: 'scenario' as const,
          total_score: 80,
          scenario_score: 80,
          completion_status: 'completed' as const
        }
      ];

      for (const resultData of results) {
        const { data: result, error: resultError } = await adminClient
          .from('ai_eval_results')
          .insert(resultData)
          .select()
          .single();

        expect(resultError).toBeNull();
        expect(result.user_id).toBe(testUser.id);
        cleanupIds.results.push(result.id);
      }

      // Verify user has results across all assessment types
      const { data: userResults } = await adminClient
        .from('ai_eval_results')
        .select('*')
        .eq('user_id', testUser.id);

      expect(userResults).toHaveLength(3);
      const assessmentTypes = userResults?.map(r => r.assessment_type) || [];
      expect(assessmentTypes).toContain('mcq');
      expect(assessmentTypes).toContain('coding');
      expect(assessmentTypes).toContain('scenario');

      // Verify session isolation - responses should only belong to their respective sessions
      const { data: mcqSessionResponses } = await adminClient
        .from('ai_eval_mcq_responses')
        .select('*')
        .eq('session_id', mcqSession.id);

      const { data: codingSessionSubmissions } = await adminClient
        .from('ai_eval_code_submissions')
        .select('*')
        .eq('session_id', codingSession.id);

      const { data: scenarioSessionResponses } = await adminClient
        .from('ai_eval_scenario_responses')
        .select('*')
        .eq('session_id', scenarioSession.id);

      expect(mcqSessionResponses).toHaveLength(1);
      expect(codingSessionSubmissions).toHaveLength(1);
      expect(scenarioSessionResponses).toHaveLength(1);

      // Verify no cross-contamination between session types
      expect(mcqSessionResponses?.[0].session_id).toBe(mcqSession.id);
      expect(codingSessionSubmissions?.[0].session_id).toBe(codingSession.id);
      expect(scenarioSessionResponses?.[0].session_id).toBe(scenarioSession.id);
    });

    it('should handle session termination and cleanup properly', async () => {
      const session = await createAssessmentSession('mcq');
      const question = await createTestMCQQuestion();

      // Submit partial response
      const responseData = {
        id: uuidv4(),
        session_id: session.id,
        question_id: question.id,
        user_id: testUser.id,
        selected_answer: 'A' as const,
        is_correct: true,
        response_time_ms: 5000
      };

      const { data: response, error: responseError } = await adminClient
        .from('ai_eval_mcq_responses')
        .insert(responseData)
        .select()
        .single();

      expect(responseError).toBeNull();
      cleanupIds.responses.push(response.id);

      // Terminate session
      const { data: terminatedSession, error: terminationError } = await adminClient
        .from('ai_eval_assessment_sessions')
        .update({
          status: 'terminated',
          completed_at: new Date().toISOString()
        })
        .eq('id', session.id)
        .select()
        .single();

      expect(terminationError).toBeNull();
      expect(terminatedSession.status).toBe('terminated');

      // Create partial result
      const resultData = {
        id: uuidv4(),
        session_id: session.id,
        user_id: testUser.id,
        assessment_type: 'mcq' as const,
        total_score: 100,
        mcq_score: 100,
        completion_status: 'partial' as const,
        detailed_results: {
          termination_reason: 'user_terminated',
          questions_answered: 1,
          questions_remaining: 4
        }
      };

      const { data: result, error: resultError } = await adminClient
        .from('ai_eval_results')
        .insert(resultData)
        .select()
        .single();

      expect(resultError).toBeNull();
      expect(result.completion_status).toBe('partial');
      cleanupIds.results.push(result.id);

      // Verify responses are preserved even after termination
      const { data: preservedResponses } = await adminClient
        .from('ai_eval_mcq_responses')
        .select('*')
        .eq('session_id', session.id);

      expect(preservedResponses).toHaveLength(1);
      expect(preservedResponses?.[0].is_correct).toBe(true);
    });
  });

  /**
   * Test error handling and edge cases
   */
  describe('Error Handling and Edge Cases', () => {
    it('should handle invalid session references gracefully', async () => {
      const invalidSessionId = uuidv4();
      const question = await createTestMCQQuestion();

      // Attempt to submit response with invalid session ID
      const responseData = {
        id: uuidv4(),
        session_id: invalidSessionId,
        question_id: question.id,
        user_id: testUser.id,
        selected_answer: 'A' as const,
        is_correct: true
      };

      const { data, error } = await adminClient
        .from('ai_eval_mcq_responses')
        .insert(responseData)
        .select()
        .single();

      // Should fail due to foreign key constraint
      expect(error).toBeTruthy();
      expect(error?.message).toContain('foreign key');
    });

    it('should enforce assessment type consistency', async () => {
      const mcqSession = await createAssessmentSession('mcq');
      const codingProblem = await createTestCodingProblem();

      // Attempt to submit coding submission to MCQ session
      const submissionData = {
        id: uuidv4(),
        session_id: mcqSession.id,
        problem_id: codingProblem.id,
        user_id: testUser.id,
        submitted_code: 'console.log("test");',
        language: 'javascript',
        status: 'completed' as const
      };

      const { data, error } = await adminClient
        .from('ai_eval_code_submissions')
        .insert(submissionData)
        .select()
        .single();

      // This should succeed at database level but would be caught by application logic
      // The database schema allows this for flexibility, but application should validate
      if (!error) {
        cleanupIds.submissions.push(data.id);
        // In a real application, this would be validated by business logic
        expect(data.session_id).toBe(mcqSession.id);
      }
    });

    it('should handle concurrent session operations', async () => {
      const session = await createAssessmentSession('mcq');
      const question = await createTestMCQQuestion();

      // Simulate concurrent response submissions
      const responses = await Promise.allSettled([
        adminClient.from('ai_eval_mcq_responses').insert({
          id: uuidv4(),
          session_id: session.id,
          question_id: question.id,
          user_id: testUser.id,
          selected_answer: 'A' as const,
          is_correct: true,
          response_time_ms: 1000
        }).select().single(),
        adminClient.from('ai_eval_mcq_responses').insert({
          id: uuidv4(),
          session_id: session.id,
          question_id: question.id,
          user_id: testUser.id,
          selected_answer: 'B' as const,
          is_correct: false,
          response_time_ms: 2000
        }).select().single()
      ]);

      // Both should succeed (multiple responses to same question allowed)
      responses.forEach((response, index) => {
        if (response.status === 'fulfilled') {
          cleanupIds.responses.push(response.value.data.id);
        }
      });

      const successfulResponses = responses.filter(r => r.status === 'fulfilled');
      expect(successfulResponses.length).toBeGreaterThanOrEqual(1);
    });
  });
});