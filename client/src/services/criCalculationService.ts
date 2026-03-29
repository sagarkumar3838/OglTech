import { supabase } from '../config/supabase';

// Assessment types and their weights in CRI calculation
export const ASSESSMENT_WEIGHTS = {
  mcq: 0.3,        // 30% - Knowledge and theoretical understanding
  coding: 0.4,     // 40% - Practical implementation skills
  scenario: 0.3    // 30% - Real-world problem solving
};

// CRI skill dimensions and their weights
export const CRI_SKILL_WEIGHTS = {
  problemSolving: 0.25,     // 25%
  appliedExecution: 0.20,   // 20%
  communication: 0.20,      // 20%
  learningAgility: 0.15,    // 15%
  attentionToDetail: 0.10,  // 10%
  aiCollaboration: 0.10     // 10%
};

export interface AssessmentResult {
  userId: string;
  assessmentType: 'mcq' | 'coding' | 'scenario';
  skill: string;
  level: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  timeSpent: number;
  completedAt: string;
  skillBreakdown: Record<string, number>;
}

export interface CRIMetrics {
  userId: string;
  rawScore: number;
  balanceFactor: number;
  reliabilityScore: number;
  finalCRI: number;
  confidence: number;
  assessmentIntegrity: number;
  lastCalculated: string;
}

export class CRICalculationService {
  
  static async calculateUserCRI(userId: string): Promise<CRIMetrics> {
    try {
      const { data: assessments, error } = await supabase
        .from('user_assessments')
        .select('*')
        .eq('user_id', userId)
        .order('completed_at', { ascending: false });

      if (error) throw error;

      if (!assessments || assessments.length === 0) {
        throw new Error('No assessment data found for user');
      }

      const assessmentsByType = this.groupAssessmentsByType(assessments);
      const dimensionScores = this.calculateDimensionScores(assessmentsByType);
      const rawScore = this.calculateRawScore(dimensionScores);
      const balanceFactor = this.calculateBalanceFactor(dimensionScores);
      const reliabilityScore = this.calculateReliabilityScore(assessmentsByType);
      const finalCRI = rawScore * balanceFactor * reliabilityScore;
      const confidence = Math.min(100, reliabilityScore * 100);
      const assessmentIntegrity = Math.min(100, balanceFactor * reliabilityScore * 100);

      const criMetrics: CRIMetrics = {
        userId,
        rawScore: Math.round(rawScore * 100) / 100,
        balanceFactor: Math.round(balanceFactor * 100) / 100,
        reliabilityScore: Math.round(reliabilityScore * 100) / 100,
        finalCRI: Math.round(finalCRI * 100) / 100,
        confidence: Math.round(confidence),
        assessmentIntegrity: Math.round(assessmentIntegrity),
        lastCalculated: new Date().toISOString()
      };

      await this.storeCRIMetrics(criMetrics);
      
      return criMetrics;
      
    } catch (error) {
      console.error('Error calculating CRI:', error);
      throw error;
    }
  }

  static async getUserCRIMetrics(userId: string): Promise<CRIMetrics | null> {
    try {
      const { data, error } = await supabase
        .from('user_cri_metrics')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        throw error;
      }

      return {
        userId: data.user_id,
        rawScore: data.raw_score,
        balanceFactor: data.balance_factor,
        reliabilityScore: data.reliability_score,
        finalCRI: data.final_cri,
        confidence: data.confidence,
        assessmentIntegrity: data.assessment_integrity,
        lastCalculated: data.last_calculated
      };
    } catch (error) {
      console.error('Error fetching CRI metrics:', error);
      return null;
    }
  }

  static async getUserAssessments(userId: string): Promise<AssessmentResult[]> {
    try {
      const { data, error } = await supabase
        .from('user_assessments')
        .select('*')
        .eq('user_id', userId)
        .order('completed_at', { ascending: false });

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('Error fetching user assessments:', error);
      return [];
    }
  }

  static async getCRIDashboardData(): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('admin_cri_dashboard')
        .select('*')
        .order('final_cri', { ascending: false });

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('Error fetching CRI dashboard data:', error);
      return [];
    }
  }

  private static async storeCRIMetrics(metrics: CRIMetrics): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_cri_metrics')
        .upsert({
          user_id: metrics.userId,
          raw_score: metrics.rawScore,
          balance_factor: metrics.balanceFactor,
          reliability_score: metrics.reliabilityScore,
          final_cri: metrics.finalCRI,
          confidence: metrics.confidence,
          assessment_integrity: metrics.assessmentIntegrity,
          last_calculated: metrics.lastCalculated
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error storing CRI metrics:', error);
      throw error;
    }
  }

  private static groupAssessmentsByType(assessments: any[]): Record<string, any[]> {
    return assessments.reduce((groups, assessment) => {
      const type = assessment.assessment_type;
      if (!groups[type]) {
        groups[type] = [];
      }
      groups[type].push(assessment);
      return groups;
    }, {});
  }

  private static calculateDimensionScores(assessmentsByType: Record<string, any[]>): Record<string, number> {
    const dimensionScores: Record<string, number> = {};
    
    Object.keys(CRI_SKILL_WEIGHTS).forEach(dimension => {
      dimensionScores[dimension] = 0;
    });

    Object.entries(assessmentsByType).forEach(([type, assessments]) => {
      const weight = ASSESSMENT_WEIGHTS[type as keyof typeof ASSESSMENT_WEIGHTS] || 0;
      
      const latestAssessment = assessments[0];
      if (latestAssessment && latestAssessment.skill_breakdown) {
        Object.entries(latestAssessment.skill_breakdown).forEach(([dimension, score]) => {
          if (dimension in dimensionScores) {
            dimensionScores[dimension] += (score as number) * weight;
          }
        });
      }
    });

    return dimensionScores;
  }

  private static calculateRawScore(dimensionScores: Record<string, number>): number {
    return Object.entries(dimensionScores).reduce((total, [dimension, score]) => {
      const weight = CRI_SKILL_WEIGHTS[dimension as keyof typeof CRI_SKILL_WEIGHTS] || 0;
      return total + (score * weight);
    }, 0);
  }

  private static calculateBalanceFactor(dimensionScores: Record<string, number>): number {
    const scores = Object.values(dimensionScores);
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
    const standardDeviation = Math.sqrt(variance);
    
    return Math.max(0.5, 1 - (standardDeviation / 30));
  }

  private static calculateReliabilityScore(assessmentsByType: Record<string, any[]>): number {
    const assessmentScores = Object.values(assessmentsByType).map(assessments => {
      return assessments[0]?.score || 0;
    });

    if (assessmentScores.length < 2) {
      return 0.8;
    }

    const mean = assessmentScores.reduce((a, b) => a + b, 0) / assessmentScores.length;
    const variance = assessmentScores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / assessmentScores.length;
    const standardDeviation = Math.sqrt(variance);
    
    return Math.max(0.6, 1 - (standardDeviation / 25));
  }
}