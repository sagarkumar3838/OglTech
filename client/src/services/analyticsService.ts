/**
 * Analytics and Scoring Service
 * Handles CRI score calculation, results aggregation, and configuration management
 */

import { supabase } from '../config/supabase';

// Types for analytics and scoring
export interface ScoringConfig {
  id: string;
  config_name: string;
  mf_factor: number;
  balance_factor: number;
  composite_weight: number;
  is_active: boolean;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsData {
  totalAssessments: number;
  completedAssessments: number;
  averageScore: number;
  averageCRIScore: number;
  completionRate: number;
  assessmentsByType: Record<string, number>;
  scoreDistribution: Array<{ range: string; count: number }>;
  performanceTrends: Array<{ date: string; avgScore: number; count: number }>;
}

export interface UserPerformanceMetrics {
  userId: string;
  totalAssessments: number;
  averageScore: number;
  bestScore: number;
  latestScore: number;
  criScore: number;
  percentileRank: number;
  improvementTrend: 'improving' | 'declining' | 'stable';
  strongAreas: string[];
  weakAreas: string[];
}

export interface CRICalculationParams {
  mcqScore: number;
  codingScore: number;
  scenarioScore: number;
  configId?: string;
}

export class AnalyticsService {

  // ============================================================================
  // CRI SCORE CALCULATION
  // ============================================================================

  /**
   * Calculate CRI score using database function
   */
  static async calculateCRIScore(params: CRICalculationParams): Promise<number> {
    const { data, error } = await supabase
      .rpc('ai_eval_calculate_cri_score', {
        p_mcq_score: params.mcqScore,
        p_coding_score: params.codingScore,
        p_scenario_score: params.scenarioScore,
        p_config_id: params.configId || null
      });

    if (error) {
      throw new Error(`Failed to calculate CRI score: ${error.message}`);
    }

    return data || 0;
  }

  /**
   * Calculate CRI score with custom weights (client-side)
   */
  static calculateCRIScoreCustom(
    mcqScore: number,
    codingScore: number,
    scenarioScore: number,
    weights: { mf: number; balance: number; composite: number } = { mf: 0.33, balance: 0.34, composite: 0.33 }
  ): number {
    const normalizedMCQ = Math.max(0, Math.min(100, mcqScore || 0));
    const normalizedCoding = Math.max(0, Math.min(100, codingScore || 0));
    const normalizedScenario = Math.max(0, Math.min(100, scenarioScore || 0));

    const criScore = (
      normalizedMCQ * weights.mf +
      normalizedCoding * weights.balance +
      normalizedScenario * weights.composite
    );

    return Math.round(criScore * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Convert CRI score to percentage
   */
  static criScoreToPercentage(criScore: number): number {
    // CRI score is already on 0-100 scale, but ensure it's properly bounded
    return Math.max(0, Math.min(100, Math.round(criScore)));
  }

  /**
   * Calculate percentile rank for a score
   */
  static async calculatePercentileRank(score: number, assessmentType: string): Promise<number> {
    const { data, error } = await supabase
      .from('ai_eval_results')
      .select('total_score')
      .eq('assessment_type', assessmentType)
      .not('total_score', 'is', null);

    if (error) {
      throw new Error(`Failed to calculate percentile rank: ${error.message}`);
    }

    if (!data || data.length === 0) return 50; // Default to 50th percentile if no data

    const scores = data.map(r => r.total_score).sort((a, b) => a - b);
    const lowerCount = scores.filter(s => s < score).length;
    const percentile = (lowerCount / scores.length) * 100;

    return Math.round(percentile);
  }

  // ============================================================================
  // SCORING CONFIGURATION MANAGEMENT
  // ============================================================================

  /**
   * Get active scoring configuration
   */
  static async getActiveScoringConfig(): Promise<ScoringConfig | null> {
    const { data, error } = await supabase
      .from('ai_eval_scoring_config')
      .select('*')
      .eq('is_active', true)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw new Error(`Failed to get active scoring config: ${error.message}`);
    }

    return data;
  }

  /**
   * Get all scoring configurations
   */
  static async getAllScoringConfigs(): Promise<ScoringConfig[]> {
    const { data, error } = await supabase
      .from('ai_eval_scoring_config')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to get scoring configs: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Create new scoring configuration
   */
  static async createScoringConfig(
    configName: string,
    mfFactor: number,
    balanceFactor: number,
    compositeWeight: number,
    description?: string,
    setAsActive: boolean = false
  ): Promise<ScoringConfig> {
    // Validate weights sum to approximately 1.0
    const totalWeight = mfFactor + balanceFactor + compositeWeight;
    if (Math.abs(totalWeight - 1.0) > 0.01) {
      throw new Error(`Weights must sum to 1.0, got ${totalWeight}`);
    }

    // If setting as active, deactivate others first
    if (setAsActive) {
      await supabase
        .from('ai_eval_scoring_config')
        .update({ is_active: false })
        .eq('is_active', true);
    }

    const { data, error } = await supabase
      .from('ai_eval_scoring_config')
      .insert({
        config_name: configName,
        mf_factor: mfFactor,
        balance_factor: balanceFactor,
        composite_weight: compositeWeight,
        is_active: setAsActive,
        description
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create scoring config: ${error.message}`);
    }

    return data;
  }

  /**
   * Update scoring configuration
   */
  static async updateScoringConfig(
    configId: string,
    updates: Partial<Omit<ScoringConfig, 'id' | 'created_at' | 'updated_at'>>
  ): Promise<ScoringConfig> {
    // Validate weights if provided
    if (updates.mf_factor !== undefined || updates.balance_factor !== undefined || updates.composite_weight !== undefined) {
      const config = await this.getScoringConfig(configId);
      if (!config) throw new Error('Scoring config not found');

      const mf = updates.mf_factor ?? config.mf_factor;
      const balance = updates.balance_factor ?? config.balance_factor;
      const composite = updates.composite_weight ?? config.composite_weight;
      
      const totalWeight = mf + balance + composite;
      if (Math.abs(totalWeight - 1.0) > 0.01) {
        throw new Error(`Weights must sum to 1.0, got ${totalWeight}`);
      }
    }

    // If setting as active, deactivate others first
    if (updates.is_active === true) {
      await supabase
        .from('ai_eval_scoring_config')
        .update({ is_active: false })
        .eq('is_active', true)
        .neq('id', configId);
    }

    const { data, error } = await supabase
      .from('ai_eval_scoring_config')
      .update(updates)
      .eq('id', configId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update scoring config: ${error.message}`);
    }

    return data;
  }

  /**
   * Get scoring configuration by ID
   */
  static async getScoringConfig(configId: string): Promise<ScoringConfig | null> {
    const { data, error } = await supabase
      .from('ai_eval_scoring_config')
      .select('*')
      .eq('id', configId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw new Error(`Failed to get scoring config: ${error.message}`);
    }

    return data;
  }

  // ============================================================================
  // RESULTS AGGREGATION AND ANALYTICS
  // ============================================================================

  /**
   * Get comprehensive analytics data
   */
  static async getAnalyticsData(dateRange?: { start: string; end: string }): Promise<AnalyticsData> {
    let query = supabase.from('ai_eval_results').select('*');
    
    if (dateRange) {
      query = query
        .gte('created_at', dateRange.start)
        .lte('created_at', dateRange.end);
    }

    const { data: results, error } = await query;

    if (error) {
      throw new Error(`Failed to get analytics data: ${error.message}`);
    }

    const allResults = results || [];
    const completedResults = allResults.filter(r => r.completion_status === 'completed');

    // Calculate basic metrics
    const totalAssessments = allResults.length;
    const completedAssessments = completedResults.length;
    const completionRate = totalAssessments > 0 ? Math.round((completedAssessments / totalAssessments) * 100) : 0;

    // Calculate average scores
    const validScores = completedResults.filter(r => r.total_score !== null).map(r => r.total_score);
    const validCRIScores = completedResults.filter(r => r.cri_score !== null).map(r => r.cri_score);
    
    const averageScore = validScores.length > 0 ? 
      Math.round(validScores.reduce((sum, score) => sum + score, 0) / validScores.length) : 0;
    
    const averageCRIScore = validCRIScores.length > 0 ? 
      Math.round((validCRIScores.reduce((sum, score) => sum + score, 0) / validCRIScores.length) * 100) / 100 : 0;

    // Assessment types breakdown
    const assessmentsByType: Record<string, number> = {};
    allResults.forEach(result => {
      assessmentsByType[result.assessment_type] = (assessmentsByType[result.assessment_type] || 0) + 1;
    });

    // Score distribution
    const scoreDistribution = this.calculateScoreDistribution(validScores);

    // Performance trends (last 30 days by day)
    const performanceTrends = await this.calculatePerformanceTrends(dateRange);

    return {
      totalAssessments,
      completedAssessments,
      averageScore,
      averageCRIScore,
      completionRate,
      assessmentsByType,
      scoreDistribution,
      performanceTrends
    };
  }

  /**
   * Calculate score distribution
   */
  private static calculateScoreDistribution(scores: number[]): Array<{ range: string; count: number }> {
    const ranges = [
      { range: '0-20', min: 0, max: 20 },
      { range: '21-40', min: 21, max: 40 },
      { range: '41-60', min: 41, max: 60 },
      { range: '61-80', min: 61, max: 80 },
      { range: '81-100', min: 81, max: 100 }
    ];

    return ranges.map(range => ({
      range: range.range,
      count: scores.filter(score => score >= range.min && score <= range.max).length
    }));
  }

  /**
   * Calculate performance trends
   */
  private static async calculatePerformanceTrends(
    dateRange?: { start: string; end: string }
  ): Promise<Array<{ date: string; avgScore: number; count: number }>> {
    const endDate = dateRange?.end ? new Date(dateRange.end) : new Date();
    const startDate = dateRange?.start ? new Date(dateRange.start) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const { data, error } = await supabase
      .from('ai_eval_results')
      .select('total_score, created_at')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString())
      .eq('completion_status', 'completed')
      .not('total_score', 'is', null);

    if (error) {
      throw new Error(`Failed to calculate performance trends: ${error.message}`);
    }

    // Group by date
    const dailyData: Record<string, { scores: number[]; count: number }> = {};
    
    data?.forEach(result => {
      const date = new Date(result.created_at).toISOString().split('T')[0];
      if (!dailyData[date]) {
        dailyData[date] = { scores: [], count: 0 };
      }
      dailyData[date].scores.push(result.total_score);
      dailyData[date].count++;
    });

    // Calculate averages and format
    return Object.entries(dailyData).map(([date, data]) => ({
      date,
      avgScore: Math.round(data.scores.reduce((sum, score) => sum + score, 0) / data.scores.length),
      count: data.count
    })).sort((a, b) => a.date.localeCompare(b.date));
  }

  /**
   * Get user performance metrics
   */
  static async getUserPerformanceMetrics(userId: string): Promise<UserPerformanceMetrics> {
    const { data: results, error } = await supabase
      .from('ai_eval_results')
      .select('*')
      .eq('user_id', userId)
      .eq('completion_status', 'completed')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to get user performance metrics: ${error.message}`);
    }

    const userResults = results || [];
    
    if (userResults.length === 0) {
      return {
        userId,
        totalAssessments: 0,
        averageScore: 0,
        bestScore: 0,
        latestScore: 0,
        criScore: 0,
        percentileRank: 0,
        improvementTrend: 'stable',
        strongAreas: [],
        weakAreas: []
      };
    }

    const validScores = userResults.filter(r => r.total_score !== null).map(r => r.total_score);
    const validCRIScores = userResults.filter(r => r.cri_score !== null).map(r => r.cri_score);

    const totalAssessments = userResults.length;
    const averageScore = validScores.length > 0 ? 
      Math.round(validScores.reduce((sum, score) => sum + score, 0) / validScores.length) : 0;
    const bestScore = validScores.length > 0 ? Math.max(...validScores) : 0;
    const latestScore = validScores.length > 0 ? validScores[0] : 0;
    const criScore = validCRIScores.length > 0 ? 
      Math.round((validCRIScores.reduce((sum, score) => sum + score, 0) / validCRIScores.length) * 100) / 100 : 0;

    // Calculate improvement trend
    const improvementTrend = this.calculateImprovementTrend(validScores);

    // Calculate percentile rank
    const percentileRank = await this.calculatePercentileRank(averageScore, userResults[0]?.assessment_type || 'mcq');

    // Analyze strong and weak areas
    const { strongAreas, weakAreas } = this.analyzePerformanceAreas(userResults);

    return {
      userId,
      totalAssessments,
      averageScore,
      bestScore,
      latestScore,
      criScore,
      percentileRank,
      improvementTrend,
      strongAreas,
      weakAreas
    };
  }

  /**
   * Calculate improvement trend
   */
  private static calculateImprovementTrend(scores: number[]): 'improving' | 'declining' | 'stable' {
    if (scores.length < 3) return 'stable';

    const recentScores = scores.slice(0, 3); // Last 3 scores
    const olderScores = scores.slice(-3); // First 3 scores

    const recentAvg = recentScores.reduce((sum, score) => sum + score, 0) / recentScores.length;
    const olderAvg = olderScores.reduce((sum, score) => sum + score, 0) / olderScores.length;

    const difference = recentAvg - olderAvg;

    if (difference > 5) return 'improving';
    if (difference < -5) return 'declining';
    return 'stable';
  }

  /**
   * Analyze performance areas
   */
  private static analyzePerformanceAreas(results: any[]): { strongAreas: string[]; weakAreas: string[] } {
    const areaScores: Record<string, number[]> = {
      mcq: [],
      coding: [],
      scenario: []
    };

    results.forEach(result => {
      if (result.mcq_score !== null) areaScores.mcq.push(result.mcq_score);
      if (result.coding_score !== null) areaScores.coding.push(result.coding_score);
      if (result.scenario_score !== null) areaScores.scenario.push(result.scenario_score);
    });

    const areaAverages: Record<string, number> = {};
    Object.entries(areaScores).forEach(([area, scores]) => {
      if (scores.length > 0) {
        areaAverages[area] = scores.reduce((sum, score) => sum + score, 0) / scores.length;
      }
    });

    const sortedAreas = Object.entries(areaAverages)
      .sort(([, a], [, b]) => b - a);

    const strongAreas = sortedAreas
      .filter(([, score]) => score >= 70)
      .map(([area]) => area);

    const weakAreas = sortedAreas
      .filter(([, score]) => score < 60)
      .map(([area]) => area);

    return { strongAreas, weakAreas };
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  /**
   * Export analytics data to CSV format
   */
  static async exportAnalyticsToCSV(dateRange?: { start: string; end: string }): Promise<string> {
    const analytics = await this.getAnalyticsData(dateRange);
    
    const csvRows = [
      'Metric,Value',
      `Total Assessments,${analytics.totalAssessments}`,
      `Completed Assessments,${analytics.completedAssessments}`,
      `Completion Rate,${analytics.completionRate}%`,
      `Average Score,${analytics.averageScore}`,
      `Average CRI Score,${analytics.averageCRIScore}`,
      '',
      'Assessment Type,Count',
      ...Object.entries(analytics.assessmentsByType).map(([type, count]) => `${type},${count}`),
      '',
      'Score Range,Count',
      ...analytics.scoreDistribution.map(item => `${item.range},${item.count}`)
    ];

    return csvRows.join('\n');
  }
}