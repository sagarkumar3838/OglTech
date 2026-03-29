import { supabase } from '../config/supabase';

export interface CRICalculation {
  id: string;
  user_id: string;
  career_id?: string;
  raw_cri: number;
  balanced_cri: number;
  final_cri: number;
  confidence_percentage: number;
  assessment_integrity: number;
  dimension_scores: Record<string, any>;
  calculation_metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface CRIDimensionScore {
  id: string;
  user_id: string;
  dimension_name: string;
  raw_score: number;
  weighted_score: number;
  skill_count: number;
  total_questions_attempted: number;
  correct_answers: number;
  created_at: string;
  updated_at: string;
}

export interface CRIConfig {
  id: string;
  dimension_name: string;
  weight: number;
  description: string;
}

export class CRIService {
  
  /**
   * Get CRI configuration
   */
  static async getCRIConfig(): Promise<CRIConfig[]> {
    try {
      const { data, error } = await supabase
        .from('cri_config')
        .select('*')
        .order('weight', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching CRI config:', error);
      return [];
    }
  }

  /**
   * Get user's latest CRI calculation
   */
  static async getUserCRI(userId?: string): Promise<CRICalculation | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const targetUserId = userId || user?.id;
      
      if (!targetUserId) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('cri_calculations')
        .select('*')
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      console.error('Error fetching user CRI:', error);
      return null;
    }
  }

  /**
   * Calculate CRI for a user based on their assessment data
   */
  static async calculateUserCRI(userId?: string, careerId?: string): Promise<CRICalculation> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const targetUserId = userId || user?.id;
      
      if (!targetUserId) throw new Error('User not authenticated');

      // Get CRI configuration
      const config = await this.getCRIConfig();
      if (config.length === 0) {
        throw new Error('CRI configuration not found');
      }

      // Get user's assessment data from scorecards
      const { data: scorecards, error: scorecardsError } = await supabase
        .from('scorecards')
        .select('*')
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false });

      if (scorecardsError) throw scorecardsError;

      if (!scorecards || scorecards.length === 0) {
        throw new Error('No assessment data found for user');
      }

      // Calculate dimension scores
      const dimensionScores = await this.calculateDimensionScores(scorecards, config);
      
      // Calculate raw CRI (weighted average of dimension scores)
      const rawCRI = this.calculateRawCRI(dimensionScores, config);
      
      // Calculate balanced CRI (adjust for assessment breadth and depth)
      const balancedCRI = this.calculateBalancedCRI(rawCRI, scorecards, dimensionScores);
      
      // Calculate final CRI (apply confidence and integrity adjustments)
      const confidencePercentage = this.calculateConfidencePercentage(scorecards);
      const assessmentIntegrity = this.calculateAssessmentIntegrity(scorecards);
      const finalCRI = this.calculateFinalCRI(balancedCRI, confidencePercentage, assessmentIntegrity);

      // Prepare calculation metadata
      const calculationMetadata = {
        total_assessments: scorecards.length,
        unique_skills: [...new Set(scorecards.map(s => s.skill_name))].length,
        calculation_method: 'three_stage_pipeline',
        calculation_date: new Date().toISOString()
      };

      // Save CRI calculation
      const criCalculation = {
        user_id: targetUserId,
        career_id: careerId || null,
        raw_cri: rawCRI,
        balanced_cri: balancedCRI,
        final_cri: finalCRI,
        confidence_percentage: confidencePercentage,
        assessment_integrity: assessmentIntegrity,
        dimension_scores: dimensionScores,
        calculation_metadata: calculationMetadata
      };

      const { data: savedCRI, error: saveError } = await supabase
        .from('cri_calculations')
        .insert(criCalculation)
        .select()
        .single();

      if (saveError) throw saveError;

      // Save individual dimension scores
      await this.saveDimensionScores(targetUserId, dimensionScores);

      return savedCRI;
    } catch (error) {
      console.error('Error calculating CRI:', error);
      throw error;
    }
  }

  /**
   * Calculate dimension scores based on assessment data
   */
  private static calculateDimensionScores(scorecards: any[], config: CRIConfig[]): Record<string, any> {
    const dimensionScores: Record<string, any> = {};

    config.forEach(dimension => {
      const relevantScores = this.getRelevantScoresForDimension(scorecards, dimension.dimension_name);
      
      if (relevantScores.length > 0) {
        const rawScore = relevantScores.reduce((sum, score) => sum + score.overall_score, 0) / relevantScores.length;
        const weightedScore = rawScore * dimension.weight;
        
        dimensionScores[dimension.dimension_name] = {
          raw_score: rawScore,
          weighted_score: weightedScore,
          skill_count: [...new Set(relevantScores.map(s => s.skill_name))].length,
          total_questions: relevantScores.reduce((sum, s) => sum + (s.total_questions || 0), 0),
          correct_answers: relevantScores.reduce((sum, s) => sum + (s.correct_answers || 0), 0)
        };
      } else {
        // No data for this dimension
        dimensionScores[dimension.dimension_name] = {
          raw_score: 0,
          weighted_score: 0,
          skill_count: 0,
          total_questions: 0,
          correct_answers: 0
        };
      }
    });

    return dimensionScores;
  }

  /**
   * Get relevant assessment scores for a specific dimension
   */
  private static getRelevantScoresForDimension(scorecards: any[], dimensionName: string): any[] {
    // Map skills to dimensions based on skill type and assessment characteristics
    const dimensionSkillMapping: Record<string, string[]> = {
      'Problem Solving': ['algorithm', 'data-structures', 'system-design', 'debugging'],
      'Applied Execution': ['javascript', 'python', 'java', 'react', 'node', 'sql'],
      'Communication': ['documentation', 'code-review', 'presentation', 'collaboration'],
      'Learning Agility': ['new-technology', 'framework-adoption', 'quick-learning'],
      'Attention to Detail': ['testing', 'code-quality', 'debugging', 'validation'],
      'AI Collaboration': ['ai-tools', 'prompt-engineering', 'automation', 'ai-integration']
    };

    const relevantSkills = dimensionSkillMapping[dimensionName] || [];
    
    return scorecards.filter(scorecard => {
      const skillName = scorecard.skill_name?.toLowerCase() || '';
      return relevantSkills.some(skill => skillName.includes(skill.toLowerCase()));
    });
  }

  /**
   * Calculate raw CRI (weighted average of dimension scores)
   */
  private static calculateRawCRI(dimensionScores: Record<string, any>, config: CRIConfig[]): number {
    let totalWeightedScore = 0;
    let totalWeight = 0;

    config.forEach(dimension => {
      const score = dimensionScores[dimension.dimension_name];
      if (score && score.raw_score > 0) {
        totalWeightedScore += score.weighted_score;
        totalWeight += dimension.weight;
      }
    });

    return totalWeight > 0 ? (totalWeightedScore / totalWeight) * 100 : 0;
  }

  /**
   * Calculate balanced CRI (adjust for assessment breadth and depth)
   */
  private static calculateBalancedCRI(rawCRI: number, scorecards: any[], dimensionScores: Record<string, any>): number {
    // Breadth factor: How many different skills/dimensions were assessed
    const uniqueSkills = [...new Set(scorecards.map(s => s.skill_name))].length;
    const dimensionsWithData = Object.values(dimensionScores).filter((d: any) => d.raw_score > 0).length;
    
    const breadthFactor = Math.min((uniqueSkills / 10) * 0.5 + (dimensionsWithData / 6) * 0.5, 1);
    
    // Depth factor: Quality and consistency of assessments
    const avgScore = scorecards.reduce((sum, s) => sum + s.overall_score, 0) / scorecards.length;
    const scoreVariance = this.calculateVariance(scorecards.map(s => s.overall_score));
    const depthFactor = Math.min((avgScore / 100) * 0.7 + (1 - scoreVariance / 1000) * 0.3, 1);
    
    // Apply adjustments
    const balancedCRI = rawCRI * (0.6 + breadthFactor * 0.2 + depthFactor * 0.2);
    
    return Math.min(balancedCRI, 100);
  }

  /**
   * Calculate confidence percentage based on assessment consistency
   */
  private static calculateConfidencePercentage(scorecards: any[]): number {
    if (scorecards.length === 0) return 0;
    
    const scores = scorecards.map(s => s.overall_score);
    const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    const variance = this.calculateVariance(scores);
    
    // Higher confidence for consistent scores and more assessments
    const consistencyFactor = Math.max(0, 100 - variance);
    const volumeFactor = Math.min(scorecards.length / 20, 1) * 100;
    const scoreFactor = avgScore;
    
    return Math.min((consistencyFactor * 0.4 + volumeFactor * 0.3 + scoreFactor * 0.3), 100);
  }

  /**
   * Calculate assessment integrity based on various factors
   */
  private static calculateAssessmentIntegrity(scorecards: any[]): number {
    if (scorecards.length === 0) return 0;
    
    // Check for suspicious patterns
    let integrityScore = 100;
    
    // Penalize if all scores are too similar (possible cheating)
    const scores = scorecards.map(s => s.overall_score);
    const variance = this.calculateVariance(scores);
    if (variance < 10 && scores.length > 5) {
      integrityScore -= 20; // Too consistent, suspicious
    }
    
    // Penalize if scores are too high across the board
    const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    if (avgScore > 95 && scores.length > 3) {
      integrityScore -= 15; // Suspiciously high scores
    }
    
    // Reward normal distribution and reasonable progression
    const hasProgression = this.hasReasonableProgression(scorecards);
    if (hasProgression) {
      integrityScore += 10;
    }
    
    return Math.max(Math.min(integrityScore, 100), 0);
  }

  /**
   * Calculate final CRI with confidence and integrity adjustments
   */
  private static calculateFinalCRI(balancedCRI: number, confidence: number, integrity: number): number {
    // Apply confidence and integrity as multipliers
    const confidenceMultiplier = 0.8 + (confidence / 100) * 0.2; // 0.8 to 1.0
    const integrityMultiplier = 0.7 + (integrity / 100) * 0.3;   // 0.7 to 1.0
    
    const finalCRI = balancedCRI * confidenceMultiplier * integrityMultiplier;
    
    return Math.min(finalCRI, 100);
  }

  /**
   * Save dimension scores to database
   */
  private static async saveDimensionScores(userId: string, dimensionScores: Record<string, any>): Promise<void> {
    const dimensionRecords = Object.entries(dimensionScores).map(([dimensionName, scores]) => ({
      user_id: userId,
      dimension_name: dimensionName,
      raw_score: scores.raw_score,
      weighted_score: scores.weighted_score,
      skill_count: scores.skill_count,
      total_questions_attempted: scores.total_questions,
      correct_answers: scores.correct_answers
    }));

    const { error } = await supabase
      .from('cri_dimension_scores')
      .insert(dimensionRecords);

    if (error) {
      console.error('Error saving dimension scores:', error);
    }
  }

  /**
   * Check if scorecards show reasonable progression
   */
  private static hasReasonableProgression(scorecards: any[]): boolean {
    if (scorecards.length < 3) return true; // Not enough data to judge
    
    // Sort by date
    const sortedScores = scorecards
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .map(s => s.overall_score);
    
    // Check if there's some improvement over time
    const firstHalf = sortedScores.slice(0, Math.floor(sortedScores.length / 2));
    const secondHalf = sortedScores.slice(Math.floor(sortedScores.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, score) => sum + score, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, score) => sum + score, 0) / secondHalf.length;
    
    // Reasonable if second half is better or within reasonable range
    return secondAvg >= firstAvg - 10;
  }

  /**
   * Calculate variance of an array of numbers
   */
  private static calculateVariance(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    
    const mean = numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
    const squaredDiffs = numbers.map(num => Math.pow(num - mean, 2));
    return squaredDiffs.reduce((sum, diff) => sum + diff, 0) / numbers.length;
  }

  /**
   * Get CRI history for a user
   */
  static async getCRIHistory(userId?: string): Promise<CRICalculation[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const targetUserId = userId || user?.id;
      
      if (!targetUserId) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('cri_calculations')
        .select('*')
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching CRI history:', error);
      return [];
    }
  }

  /**
   * Get dimension scores for a user
   */
  static async getDimensionScores(userId?: string): Promise<CRIDimensionScore[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const targetUserId = userId || user?.id;
      
      if (!targetUserId) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('cri_dimension_scores')
        .select('*')
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching dimension scores:', error);
      return [];
    }
  }

  /**
   * Get insights based on CRI score
   */
  static getCRIInsights(cri: CRICalculation): {
    level: string;
    message: string;
    color: string;
    recommendations: string[];
  } {
    const score = cri.final_cri;

    if (score >= 85) {
      return {
        level: 'Exceptional',
        color: 'bg-green-100 text-green-800',
        message: 'Outstanding career readiness — top-tier candidate.',
        recommendations: [
          'Start applying for senior/lead roles',
          'Consider mentoring others',
          'Build your professional brand'
        ]
      };
    } else if (score >= 70) {
      return {
        level: 'Strong',
        color: 'bg-blue-100 text-blue-800',
        message: 'Great career readiness — well-positioned for most roles.',
        recommendations: [
          'Focus on breadth across more skill areas',
          'Take on stretch assignments',
          'Deepen expertise in 1-2 key areas'
        ]
      };
    } else if (score >= 55) {
      return {
        level: 'Developing',
        color: 'bg-yellow-100 text-yellow-800',
        message: 'Good foundation — targeted practice will accelerate growth.',
        recommendations: [
          'Identify your weakest dimensions',
          'Complete more practice assessments',
          'Focus on applied execution skills'
        ]
      };
    } else {
      return {
        level: 'Building',
        color: 'bg-red-100 text-red-800',
        message: 'Early stage — consistent practice will build your index.',
        recommendations: [
          'Start with foundational skill assessments',
          'Set a weekly practice schedule',
          'Focus on one skill area at a time'
        ]
      };
    }
  }

  /**
   * Analyze dimension performance to identify strengths and weaknesses
   */
  static analyzeDimensionPerformance(dimensionScores: Record<string, any>): {
    strongest: string[];
    weakest: string[];
    balanced: boolean;
  } {
    const entries = Object.entries(dimensionScores);
    if (entries.length === 0) {
      return { strongest: [], weakest: [], balanced: true };
    }

    const sorted = entries
      .map(([name, data]) => ({ name, score: data?.raw_score || 0 }))
      .sort((a, b) => b.score - a.score);

    const scores = sorted.map(d => d.score);
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((sum, s) => sum + Math.pow(s - mean, 2), 0) / scores.length;
    const balanced = Math.sqrt(variance) < 15;

    return {
      strongest: sorted.slice(0, 2).map(d => d.name),
      weakest: sorted.slice(-2).map(d => d.name).reverse(),
      balanced
    };
  }
}