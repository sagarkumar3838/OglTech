/**
 * AI Evaluation API Layer
 * RESTful API endpoints for the AI evaluation simple schema
 */

import { AIEvaluationSimpleService, AssessmentSession, MCQQuestion, MCQResponse, CodingProblem, CodeSubmission, AssessmentResult } from '../services/aiEvaluationSimpleService';

export class AIEvaluationAPI {

  // ============================================================================
  // ASSESSMENT SESSION ENDPOINTS
  // ============================================================================

  /**
   * POST /api/ai-eval/sessions - Create new assessment session
   */
  static async createSession(
    userId: string,
    assessmentType: 'mcq' | 'coding' | 'scenario',
    metadata: Record<string, any> = {}
  ): Promise<{ success: boolean; data?: AssessmentSession; error?: string }> {
    try {
      const session = await AIEvaluationSimpleService.createAssessmentSession(userId, assessmentType, metadata);
      return { success: true, data: session };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * GET /api/ai-eval/sessions/:id - Get session details
   */
  static async getSession(sessionId: string): Promise<{ success: boolean; data?: AssessmentSession; error?: string }> {
    try {
      const session = await AIEvaluationSimpleService.getAssessmentSession(sessionId);
      if (!session) {
        return { success: false, error: 'Session not found' };
      }
      return { success: true, data: session };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * PUT /api/ai-eval/sessions/:id - Update session status
   */
  static async updateSession(
    sessionId: string,
    status: 'active' | 'paused' | 'completed' | 'terminated',
    completedAt?: string
  ): Promise<{ success: boolean; data?: AssessmentSession; error?: string }> {
    try {
      const session = await AIEvaluationSimpleService.updateSessionStatus(sessionId, status, completedAt);
      return { success: true, data: session };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * GET /api/ai-eval/users/:userId/sessions - Get user's sessions
   */
  static async getUserSessions(userId: string): Promise<{ success: boolean; data?: AssessmentSession[]; error?: string }> {
    try {
      const sessions = await AIEvaluationSimpleService.getUserSessions(userId);
      return { success: true, data: sessions };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // ============================================================================
  // MCQ ASSESSMENT ENDPOINTS
  // ============================================================================

  /**
   * GET /api/ai-eval/mcq/questions - Get MCQ questions for session
   */
  static async getMCQQuestions(
    difficulty?: 'easy' | 'medium' | 'hard',
    category?: string,
    limit: number = 20
  ): Promise<{ success: boolean; data?: MCQQuestion[]; error?: string }> {
    try {
      const questions = await AIEvaluationSimpleService.getMCQQuestions(difficulty, category, limit);
      return { success: true, data: questions };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * POST /api/ai/generate-questions - Generate questions using AI
   */
  static async generateQuestions(
    skill: string,
    level: string,
    count: number = 5
  ): Promise<{ success: boolean; data?: MCQQuestion[]; error?: string }> {
    try {
      const response = await fetch('http://localhost:8000/api/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skill, level, count })
      });

      if (!response.ok) {
        throw new Error(`AI Service error: ${response.statusText}`);
      }

      const result = await response.json();
      return { success: true, data: result.questions };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * POST /api/ai-eval/mcq/responses - Submit MCQ responses
   */
  static async submitMCQResponse(
    sessionId: string,
    questionId: string,
    userId: string,
    selectedAnswer: 'A' | 'B' | 'C' | 'D',
    responseTimeMs?: number
  ): Promise<{ success: boolean; data?: MCQResponse; error?: string }> {
    try {
      const response = await AIEvaluationSimpleService.submitMCQResponse(
        sessionId,
        questionId,
        userId,
        selectedAnswer,
        responseTimeMs
      );
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * GET /api/ai-eval/mcq/results/:sessionId - Get MCQ results
   */
  static async getMCQResults(sessionId: string): Promise<{ success: boolean; data?: MCQResponse[]; error?: string }> {
    try {
      const responses = await AIEvaluationSimpleService.getMCQResponses(sessionId);
      return { success: true, data: responses };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // ============================================================================
  // CODING ASSESSMENT ENDPOINTS
  // ============================================================================

  /**
   * GET /api/ai-eval/coding/problems - Get coding problems
   */
  static async getCodingProblems(
    difficulty?: 'easy' | 'medium' | 'hard',
    language?: string,
    limit: number = 10
  ): Promise<{ success: boolean; data?: CodingProblem[]; error?: string }> {
    try {
      const problems = await AIEvaluationSimpleService.getCodingProblems(difficulty, language, limit);
      return { success: true, data: problems };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * POST /api/ai-eval/coding/submissions - Submit code solutions
   */
  static async submitCodeSolution(
    sessionId: string,
    problemId: string,
    userId: string,
    submittedCode: string,
    language: string
  ): Promise<{ success: boolean; data?: CodeSubmission; error?: string }> {
    try {
      const submission = await AIEvaluationSimpleService.submitCodeSolution(
        sessionId,
        problemId,
        userId,
        submittedCode,
        language
      );
      return { success: true, data: submission };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // ============================================================================
  // RESULTS AND ANALYTICS ENDPOINTS
  // ============================================================================

  /**
   * POST /api/ai-eval/results/calculate - Calculate assessment results
   */
  static async calculateResults(sessionId: string): Promise<{ success: boolean; data?: AssessmentResult; error?: string }> {
    try {
      const results = await AIEvaluationSimpleService.calculateAssessmentResults(sessionId);
      return { success: true, data: results };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * GET /api/ai-eval/results/:userId - Get user assessment results
   */
  static async getUserResults(userId: string): Promise<{ success: boolean; data?: AssessmentResult[]; error?: string }> {
    try {
      const results = await AIEvaluationSimpleService.getUserResults(userId);
      return { success: true, data: results };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * GET /api/ai-eval/analytics/scores - Get scoring analytics
   */
  static async getAnalytics(): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const analytics = await AIEvaluationSimpleService.getAssessmentAnalytics();
      return { success: true, data: analytics };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // ============================================================================
  // SECURITY AND MONITORING ENDPOINTS
  // ============================================================================

  /**
   * POST /api/ai-eval/warnings - Log security violations
   */
  static async logSecurityViolation(
    userId: string,
    violationType: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    evidence: Record<string, any>,
    description?: string,
    sessionId?: string
  ): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const { SecurityMonitoringService } = await import('../services/securityMonitoringService');
      const warning = await SecurityMonitoringService.logViolation(
        userId,
        violationType,
        severity,
        evidence,
        description,
        sessionId
      );
      return { success: true, data: warning };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * GET /api/ai-eval/access/:userId - Check user access permissions
   */
  static async checkUserAccess(userId: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const { SecurityMonitoringService } = await import('../services/securityMonitoringService');
      const access = await SecurityMonitoringService.checkUserAccess(userId);
      return { success: true, data: access };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * GET /api/ai-eval/warnings/:userId - Get user security warnings
   */
  static async getUserWarnings(userId: string): Promise<{ success: boolean; data?: any[]; error?: string }> {
    try {
      const { SecurityMonitoringService } = await import('../services/securityMonitoringService');
      const warnings = await SecurityMonitoringService.getUserWarnings(userId);
      return { success: true, data: warnings };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * PUT /api/ai-eval/warnings/:warningId/resolve - Resolve security warning
   */
  static async resolveWarning(warningId: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const { SecurityMonitoringService } = await import('../services/securityMonitoringService');
      const warning = await SecurityMonitoringService.resolveWarning(warningId);
      return { success: true, data: warning };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * GET /api/ai-eval/security/analytics - Get security analytics
   */
  static async getSecurityAnalytics(): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const { SecurityMonitoringService } = await import('../services/securityMonitoringService');
      const analytics = await SecurityMonitoringService.getSecurityAnalytics();
      return { success: true, data: analytics };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // ============================================================================
  // SCORING AND CONFIGURATION ENDPOINTS
  // ============================================================================

  /**
   * GET /api/ai-eval/scoring/config - Get active scoring configuration
   */
  static async getScoringConfig(): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const { AnalyticsService } = await import('../services/analyticsService');
      const config = await AnalyticsService.getActiveScoringConfig();
      return { success: true, data: config };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * POST /api/ai-eval/scoring/config - Create scoring configuration
   */
  static async createScoringConfig(
    configName: string,
    mfFactor: number,
    balanceFactor: number,
    compositeWeight: number,
    description?: string,
    setAsActive: boolean = false
  ): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const { AnalyticsService } = await import('../services/analyticsService');
      const config = await AnalyticsService.createScoringConfig(
        configName,
        mfFactor,
        balanceFactor,
        compositeWeight,
        description,
        setAsActive
      );
      return { success: true, data: config };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * PUT /api/ai-eval/scoring/config/:configId - Update scoring configuration
   */
  static async updateScoringConfig(
    configId: string,
    updates: any
  ): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const { AnalyticsService } = await import('../services/analyticsService');
      const config = await AnalyticsService.updateScoringConfig(configId, updates);
      return { success: true, data: config };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * POST /api/ai-eval/scoring/calculate - Calculate CRI score
   */
  static async calculateCRIScore(
    mcqScore: number,
    codingScore: number,
    scenarioScore: number,
    configId?: string
  ): Promise<{ success: boolean; data?: number; error?: string }> {
    try {
      const { AnalyticsService } = await import('../services/analyticsService');
      const criScore = await AnalyticsService.calculateCRIScore({
        mcqScore,
        codingScore,
        scenarioScore,
        configId
      });
      return { success: true, data: criScore };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // ============================================================================
  // ADVANCED ANALYTICS ENDPOINTS
  // ============================================================================

  /**
   * GET /api/ai-eval/analytics/comprehensive - Get comprehensive analytics
   */
  static async getComprehensiveAnalytics(dateRange?: { start: string; end: string }): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const { AnalyticsService } = await import('../services/analyticsService');
      const analytics = await AnalyticsService.getAnalyticsData(dateRange);
      return { success: true, data: analytics };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * GET /api/ai-eval/analytics/user/:userId - Get user performance metrics
   */
  static async getUserPerformanceMetrics(userId: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const { AnalyticsService } = await import('../services/analyticsService');
      const metrics = await AnalyticsService.getUserPerformanceMetrics(userId);
      return { success: true, data: metrics };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * GET /api/ai-eval/analytics/export - Export analytics to CSV
   */
  static async exportAnalytics(dateRange?: { start: string; end: string }): Promise<{ success: boolean; data?: string; error?: string }> {
    try {
      const { AnalyticsService } = await import('../services/analyticsService');
      const csvData = await AnalyticsService.exportAnalyticsToCSV(dateRange);
      return { success: true, data: csvData };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  /**
   * Validate session integrity
   */
  static async validateSession(sessionId: string): Promise<{ success: boolean; valid?: boolean; error?: string }> {
    try {
      const session = await AIEvaluationSimpleService.getAssessmentSession(sessionId);
      if (!session) {
        return { success: true, valid: false };
      }

      const isValid = session.status === 'active' || session.status === 'paused';
      return { success: true, valid: isValid };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Complete assessment session and calculate results
   */
  static async completeAssessment(sessionId: string): Promise<{ success: boolean; data?: AssessmentResult; error?: string }> {
    try {
      // Update session status to completed
      await AIEvaluationSimpleService.updateSessionStatus(sessionId, 'completed', new Date().toISOString());
      
      // Calculate and save results
      const results = await AIEvaluationSimpleService.calculateAssessmentResults(sessionId);
      
      return { success: true, data: results };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Validate feature access for user
   */
  static async validateFeatureAccess(userId: string, feature: string): Promise<{ success: boolean; hasAccess?: boolean; error?: string }> {
    try {
      const { SecurityMonitoringService } = await import('../services/securityMonitoringService');
      const hasAccess = await SecurityMonitoringService.validateFeatureAccess(userId, feature);
      return { success: true, hasAccess };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }
}