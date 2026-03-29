import { supabase } from '../config/supabase';
import { CRIService, CRICalculation } from './criService';

export interface CareerRecommendation {
  career_id: string;
  career_name: string;
  career_description: string;
  match_percentage: number;
  readiness_level: 'READY' | 'NEARLY_READY' | 'NEEDS_DEVELOPMENT';
  required_skills: string[];
  skill_gaps: SkillGap[];
  estimated_time_to_ready: number; // in months
  salary_range: string;
  job_market_demand: string;
  recommended_next_steps: string[];
}

export interface SkillGap {
  skill_name: string;
  current_level: string;
  required_level: string;
  gap_severity: 'LOW' | 'MEDIUM' | 'HIGH';
  recommended_actions: string[];
}

export interface UserSkillProfile {
  skill_name: string;
  current_level: string;
  proficiency_score: number;
  last_assessed: string;
  confidence_level: number;
}

export class CareerRecommendationService {
  
  /**
   * Generate career recommendations based on user's CRI and skill profile
   */
  static async generateRecommendations(userId?: string): Promise<CareerRecommendation[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const targetUserId = userId || user?.id;
      
      if (!targetUserId) throw new Error('User not authenticated');

      // Get user's latest CRI calculation
      const criData = await CRIService.getUserCRI();
      
      // Get user's skill profile from scorecards
      const userSkills = await this.getUserSkillProfile(targetUserId);
      
      // Get all available careers
      const { data: careers, error: careersError } = await supabase
        .from('careers')
        .select('*');
      
      if (careersError) throw careersError;

      // Generate recommendations for each career
      const recommendations: CareerRecommendation[] = [];
      
      for (const career of careers || []) {
        const recommendation = await this.analyzeCareerFit(
          career,
          userSkills,
          criData
        );
        recommendations.push(recommendation);
      }

      // Sort by match percentage (highest first)
      return recommendations.sort((a, b) => b.match_percentage - a.match_percentage);
      
    } catch (error) {
      console.error('Error generating career recommendations:', error);
      throw error;
    }
  }

  /**
   * Get user's current skill profile from assessment results
   */
  private static async getUserSkillProfile(userId: string): Promise<UserSkillProfile[]> {
    try {
      // Get user's scorecard data
      const { data: scorecards, error } = await supabase
        .from('scorecards')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Process scorecards to build skill profile
      const skillMap = new Map<string, UserSkillProfile>();

      scorecards?.forEach(scorecard => {
        const skillName = scorecard.skill_name;
        const level = scorecard.level_attempted;
        const score = scorecard.overall_score;
        
        // Calculate proficiency based on level and score
        let proficiency = 0;
        switch (level) {
          case 'beginner':
          case 'easy':
            proficiency = Math.min(score * 0.33, 33);
            break;
          case 'intermediate':
          case 'medium':
            proficiency = 33 + Math.min(score * 0.33, 33);
            break;
          case 'advanced':
          case 'hard':
            proficiency = 66 + Math.min(score * 0.34, 34);
            break;
        }

        const existing = skillMap.get(skillName);
        if (!existing || proficiency > existing.proficiency_score) {
          skillMap.set(skillName, {
            skill_name: skillName,
            current_level: level,
            proficiency_score: proficiency,
            last_assessed: scorecard.created_at,
            confidence_level: this.calculateConfidenceLevel(scorecard)
          });
        }
      });

      return Array.from(skillMap.values());
      
    } catch (error) {
      console.error('Error getting user skill profile:', error);
      return [];
    }
  }

  /**
   * Analyze how well a user fits a specific career
   */
  private static async analyzeCareerFit(
    career: any,
    userSkills: UserSkillProfile[],
    criData: CRICalculation | null
  ): Promise<CareerRecommendation> {
    
    const requiredSkills = career.required_skills || [];
    const skillGaps: SkillGap[] = [];
    let totalSkillMatch = 0;
    let skillsEvaluated = 0;

    // Analyze each required skill
    for (const requiredSkill of requiredSkills) {
      const userSkill = userSkills.find(s => 
        s.skill_name.toLowerCase() === requiredSkill.toLowerCase()
      );

      if (userSkill) {
        // User has this skill - check proficiency level
        const requiredProficiency = this.getRequiredProficiency(career.difficulty_level);
        const gap = requiredProficiency - userSkill.proficiency_score;
        
        if (gap > 0) {
          skillGaps.push({
            skill_name: requiredSkill,
            current_level: userSkill.current_level,
            required_level: this.proficiencyToLevel(requiredProficiency),
            gap_severity: gap > 40 ? 'HIGH' : gap > 20 ? 'MEDIUM' : 'LOW',
            recommended_actions: this.getSkillRecommendations(requiredSkill, gap)
          });
        }
        
        totalSkillMatch += Math.max(0, 100 - gap);
        skillsEvaluated++;
      } else {
        // User doesn't have this skill
        skillGaps.push({
          skill_name: requiredSkill,
          current_level: 'none',
          required_level: this.proficiencyToLevel(this.getRequiredProficiency(career.difficulty_level)),
          gap_severity: 'HIGH',
          recommended_actions: this.getSkillRecommendations(requiredSkill, 100)
        });
        skillsEvaluated++;
      }
    }

    // Calculate match percentage
    const skillMatchPercentage = skillsEvaluated > 0 ? totalSkillMatch / skillsEvaluated : 0;
    
    // Factor in CRI score if available
    const criBonus = criData ? Math.min(criData.final_cri * 0.2, 20) : 0;
    const finalMatchPercentage = Math.min(skillMatchPercentage + criBonus, 100);

    // Determine readiness level
    let _readinessLevel: 'READY' | 'NEARLY_READY' | 'NEEDS_DEVELOPMENT';
    if (finalMatchPercentage >= 80) {
      _readinessLevel = 'READY';
    } else if (finalMatchPercentage >= 60) {
      _readinessLevel = 'NEARLY_READY';
    } else {
      _readinessLevel = 'NEEDS_DEVELOPMENT';
    }

    // Estimate time to ready
    const highGaps = skillGaps.filter(g => g.gap_severity === 'HIGH').length;
    const mediumGaps = skillGaps.filter(g => g.gap_severity === 'MEDIUM').length;
    const estimatedTimeToReady = (highGaps * 3) + (mediumGaps * 1.5);

    return {
      career_id: career.id,
      career_name: career.name,
      career_description: career.description,
      match_percentage: Math.round(finalMatchPercentage),
      readiness_level: _readinessLevel,
      required_skills: requiredSkills,
      skill_gaps: skillGaps,
      estimated_time_to_ready: Math.ceil(estimatedTimeToReady),
      salary_range: career.average_salary_range || 'Not specified',
      job_market_demand: career.job_market_demand || 'Unknown',
      recommended_next_steps: this.generateNextSteps(skillGaps, _readinessLevel)
    };
  }

  /**
   * Calculate confidence level from scorecard data
   */
  private static calculateConfidenceLevel(scorecard: any): number {
    // Base confidence on score and consistency
    const baseConfidence = scorecard.overall_score;
    
    // Reduce confidence if there are inconsistencies in dimension scores
    const dimensionScores = scorecard.dimension_scores || {};
    const scores = Object.values(dimensionScores).map((d: any) => d.score || 0);
    const variance = this.calculateVariance(scores);
    const consistencyPenalty = Math.min(variance / 10, 20);
    
    return Math.max(baseConfidence - consistencyPenalty, 0);
  }

  /**
   * Get required proficiency level for a career difficulty
   */
  private static getRequiredProficiency(difficultyLevel: string): number {
    switch (difficultyLevel?.toLowerCase()) {
      case 'beginner': return 60;
      case 'intermediate': return 75;
      case 'advanced': return 85;
      case 'expert': return 95;
      default: return 70;
    }
  }

  /**
   * Convert proficiency score to level name
   */
  private static proficiencyToLevel(proficiency: number): string {
    if (proficiency >= 85) return 'advanced';
    if (proficiency >= 60) return 'intermediate';
    return 'beginner';
  }

  /**
   * Get skill-specific recommendations
   */
  private static getSkillRecommendations(skill: string, gap: number): string[] {
    const recommendations = [];
    
    if (gap > 60) {
      recommendations.push(`Start with ${skill} fundamentals course`);
      recommendations.push(`Practice basic ${skill} exercises daily`);
    } else if (gap > 30) {
      recommendations.push(`Take intermediate ${skill} assessment`);
      recommendations.push(`Build a project using ${skill}`);
    } else {
      recommendations.push(`Review advanced ${skill} concepts`);
      recommendations.push(`Practice ${skill} interview questions`);
    }

    return recommendations;
  }

  /**
   * Generate next steps based on skill gaps and readiness
   */
  private static generateNextSteps(skillGaps: SkillGap[], readinessLevel: string): string[] {
    const steps = [];

    if (readinessLevel === 'READY') {
      steps.push('Start applying for positions');
      steps.push('Prepare for technical interviews');
      steps.push('Build a portfolio showcasing your skills');
    } else if (readinessLevel === 'NEARLY_READY') {
      const highPriorityGaps = skillGaps.filter(g => g.gap_severity === 'HIGH');
      if (highPriorityGaps.length > 0) {
        steps.push(`Focus on improving ${highPriorityGaps[0].skill_name}`);
      }
      steps.push('Take practice assessments');
      steps.push('Consider internship or entry-level positions');
    } else {
      const topGaps = skillGaps.slice(0, 3);
      topGaps.forEach(gap => {
        steps.push(`Learn ${gap.skill_name} fundamentals`);
      });
      steps.push('Set up a structured learning plan');
    }

    return steps;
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
   * Get career recommendations for a specific user (admin function)
   */
  static async getRecommendationsForUser(userId: string): Promise<CareerRecommendation[]> {
    return this.generateRecommendations(userId);
  }

  /**
   * Save career recommendation to user profile
   */
  static async saveCareerChoice(careerId: string): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: user.id,
          career_id: careerId,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

      if (error) throw error;
    } catch (error) {
      console.error('Error saving career choice:', error);
      throw error;
    }
  }
}