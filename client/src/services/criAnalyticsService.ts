import { supabase } from '../config/supabase';

export interface CRIScore {
  userId: string;
  totalQuestions: number;
  correctAnswers: number;
  rawScore: number;
  percentageScore: number;
  skillBreakdown: SkillScore[];
  cognitiveProfile: CognitiveProfile;
  careerRecommendations: CareerRecommendation[];
}

export interface SkillScore {
  skill: string;
  totalQuestions: number;
  correctAnswers: number;
  percentage: number;
  level: 'Easy' | 'Medium' | 'Hard';
}

export interface CognitiveProfile {
  logicalReasoning: number;
  problemSolving: number;
  patternRecognition: number;
  analyticalThinking: number;
  overallCRI: number;
}

export interface CareerRecommendation {
  careerPath: string;
  matchPercentage: number;
  requiredSkills: string[];
  strengthAreas: string[];
  improvementAreas: string[];
  salaryRange: string;
  description: string;
}

export interface CRIAnalytics {
  totalUsers: number;
  totalAssessments: number;
  averageCRIScore: number;
  highPerformers: number;
  skillDistribution: SkillDistribution[];
  performanceTrends: PerformanceTrend[];
}

export interface SkillDistribution {
  skill: string;
  averageScore: number;
  totalAttempts: number;
  difficultyBreakdown: {
    easy: number;
    medium: number;
    hard: number;
  };
}

export interface PerformanceTrend {
  date: string;
  averageScore: number;
  totalAssessments: number;
}

class CRIAnalyticsService {
  /**
   * Calculate CRI score for a specific user
   */
  async calculateUserCRIScore(userId: string): Promise<CRIScore> {
    try {
      // Get all user evaluations with detailed results
      const { data: evaluations, error } = await supabase
        .from('user_progress')
        .select(`
          *,
          questions!inner(skill, level, difficulty_score)
        `)
        .eq('user_id', userId);

      if (error) throw error;

      if (!evaluations || evaluations.length === 0) {
        return {
          userId,
          totalQuestions: 0,
          correctAnswers: 0,
          rawScore: 0,
          percentageScore: 0,
          skillBreakdown: [],
          cognitiveProfile: {
            logicalReasoning: 0,
            problemSolving: 0,
            patternRecognition: 0,
            analyticalThinking: 0,
            overallCRI: 0
          },
          careerRecommendations: []
        };
      }

      // Calculate raw scores
      const totalQuestions = evaluations.length;
      const correctAnswers = evaluations.filter(e => e.is_correct).length;
      const rawScore = correctAnswers;
      const percentageScore = Math.round((correctAnswers / totalQuestions) * 100);

      // Calculate skill breakdown
      const skillBreakdown = this.calculateSkillBreakdown(evaluations);

      // Calculate cognitive profile
      const cognitiveProfile = this.calculateCognitiveProfile(evaluations, skillBreakdown);

      // Get career recommendations based on performance
      const careerRecommendations = await this.getCareerRecommendations(cognitiveProfile, skillBreakdown);

      return {
        userId,
        totalQuestions,
        correctAnswers,
        rawScore,
        percentageScore,
        skillBreakdown,
        cognitiveProfile,
        careerRecommendations
      };
    } catch (error) {
      console.error('Error calculating CRI score:', error);
      throw error;
    }
  }

  /**
   * Get overall CRI analytics for admin dashboard
   */
  async getCRIAnalytics(): Promise<CRIAnalytics> {
    try {
      // Get total users who have taken assessments
      const { data: userStats, error: userError } = await supabase
        .from('user_progress')
        .select('user_id');

      if (userError) throw userError;

      const totalUsers = userStats?.length || 0;

      // Get total assessments
      const { data: assessmentStats, error: assessmentError } = await supabase
        .from('user_progress')
        .select('id');

      if (assessmentError) throw assessmentError;

      const totalAssessments = assessmentStats?.length || 0;

      // Calculate average CRI score across all users
      const { data: scoreData, error: scoreError } = await supabase
        .from('user_progress')
        .select('is_correct');

      if (scoreError) throw scoreError;

      const correctAnswers = scoreData?.filter(s => s.is_correct).length || 0;
      const averageCRIScore = totalAssessments > 0 ? Math.round((correctAnswers / totalAssessments) * 100) : 0;

      // Calculate high performers (users with >90% score)
      const highPerformers = await this.calculateHighPerformers();

      // Get skill distribution
      const skillDistribution = await this.getSkillDistribution();

      // Get performance trends (last 30 days)
      const performanceTrends = await this.getPerformanceTrends();

      return {
        totalUsers,
        totalAssessments,
        averageCRIScore,
        highPerformers,
        skillDistribution,
        performanceTrends
      };
    } catch (error) {
      console.error('Error getting CRI analytics:', error);
      throw error;
    }
  }

  /**
   * Calculate skill breakdown for a user
   */
  private calculateSkillBreakdown(evaluations: any[]): SkillScore[] {
    const skillMap = new Map<string, { correct: number; total: number; levels: Set<string> }>();

    evaluations.forEach(evaluation => {
      const skill = evaluation.questions.skill;
      const level = evaluation.questions.level;
      const isCorrect = evaluation.is_correct;

      if (!skillMap.has(skill)) {
        skillMap.set(skill, { correct: 0, total: 0, levels: new Set() });
      }

      const skillData = skillMap.get(skill)!;
      skillData.total++;
      skillData.levels.add(level);
      if (isCorrect) {
        skillData.correct++;
      }
    });

    return Array.from(skillMap.entries()).map(([skill, data]) => ({
      skill,
      totalQuestions: data.total,
      correctAnswers: data.correct,
      percentage: Math.round((data.correct / data.total) * 100),
      level: this.determineDominantLevel(data.levels)
    }));
  }

  /**
   * Calculate cognitive profile based on performance
   */
  private calculateCognitiveProfile(evaluations: any[], skillBreakdown: SkillScore[]): CognitiveProfile {
    // Map skills to cognitive abilities
    const skillToCognitive = {
      'JavaScript': 'logicalReasoning',
      'Python': 'problemSolving',
      'React': 'patternRecognition',
      'AWS': 'analyticalThinking',
      'Node.js': 'logicalReasoning',
      'Docker': 'analyticalThinking'
    };

    const cognitiveScores = {
      logicalReasoning: [],
      problemSolving: [],
      patternRecognition: [],
      analyticalThinking: []
    };

    skillBreakdown.forEach(skill => {
      const cognitiveArea = skillToCognitive[skill.skill as keyof typeof skillToCognitive];
      if (cognitiveArea) {
        cognitiveScores[cognitiveArea as keyof typeof cognitiveScores].push(skill.percentage);
      }
    });

    // Calculate averages for each cognitive area
    const logicalReasoning = this.calculateAverage(cognitiveScores.logicalReasoning);
    const problemSolving = this.calculateAverage(cognitiveScores.problemSolving);
    const patternRecognition = this.calculateAverage(cognitiveScores.patternRecognition);
    const analyticalThinking = this.calculateAverage(cognitiveScores.analyticalThinking);

    const overallCRI = Math.round((logicalReasoning + problemSolving + patternRecognition + analyticalThinking) / 4);

    return {
      logicalReasoning,
      problemSolving,
      patternRecognition,
      analyticalThinking,
      overallCRI
    };
  }

  /**
   * Get career recommendations based on cognitive profile and skills
   */
  private async getCareerRecommendations(
    cognitiveProfile: CognitiveProfile, 
    skillBreakdown: SkillScore[]
  ): Promise<CareerRecommendation[]> {
    const recommendations: CareerRecommendation[] = [];

    // Define career paths with requirements
    const careerPaths = [
      {
        careerPath: 'Full Stack Developer',
        requiredSkills: ['JavaScript', 'React', 'Node.js'],
        minCRIScore: 70,
        salaryRange: '$70,000 - $120,000',
        description: 'Build end-to-end web applications using modern technologies'
      },
      {
        careerPath: 'DevOps Engineer',
        requiredSkills: ['AWS', 'Docker', 'Python'],
        minCRIScore: 75,
        salaryRange: '$80,000 - $140,000',
        description: 'Manage infrastructure and deployment pipelines'
      },
      {
        careerPath: 'Data Scientist',
        requiredSkills: ['Python', 'JavaScript'],
        minCRIScore: 80,
        salaryRange: '$90,000 - $150,000',
        description: 'Analyze data and build predictive models'
      },
      {
        careerPath: 'Frontend Developer',
        requiredSkills: ['JavaScript', 'React'],
        minCRIScore: 65,
        salaryRange: '$60,000 - $100,000',
        description: 'Create user interfaces and interactive web experiences'
      },
      {
        careerPath: 'Backend Developer',
        requiredSkills: ['Python', 'Node.js', 'AWS'],
        minCRIScore: 70,
        salaryRange: '$75,000 - $125,000',
        description: 'Build server-side applications and APIs'
      }
    ];

    careerPaths.forEach(career => {
      // Calculate match percentage based on skills and CRI score
      const skillMatches = career.requiredSkills.filter(skill => 
        skillBreakdown.some(s => s.skill === skill && s.percentage >= 60)
      );
      
      const skillMatchPercentage = (skillMatches.length / career.requiredSkills.length) * 100;
      const criMatchPercentage = Math.min((cognitiveProfile.overallCRI / career.minCRIScore) * 100, 100);
      
      const overallMatch = Math.round((skillMatchPercentage + criMatchPercentage) / 2);

      if (overallMatch >= 50) { // Only recommend if at least 50% match
        const strengthAreas = skillBreakdown
          .filter(s => career.requiredSkills.includes(s.skill) && s.percentage >= 70)
          .map(s => s.skill);

        const improvementAreas = career.requiredSkills.filter(skill => 
          !skillBreakdown.some(s => s.skill === skill && s.percentage >= 70)
        );

        recommendations.push({
          careerPath: career.careerPath,
          matchPercentage: overallMatch,
          requiredSkills: career.requiredSkills,
          strengthAreas,
          improvementAreas,
          salaryRange: career.salaryRange,
          description: career.description
        });
      }
    });

    // Sort by match percentage (highest first)
    return recommendations.sort((a, b) => b.matchPercentage - a.matchPercentage);
  }

  /**
   * Calculate high performers count
   */
  private async calculateHighPerformers(): Promise<number> {
    try {
      // Get all users and their scores
      const { data: users, error } = await supabase
        .from('user_progress')
        .select('user_id, is_correct');

      if (error) throw error;

      if (!users || users.length === 0) return 0;

      // Group by user and calculate their scores
      const userScores = new Map<string, { correct: number; total: number }>();

      users.forEach(record => {
        if (!userScores.has(record.user_id)) {
          userScores.set(record.user_id, { correct: 0, total: 0 });
        }
        const userScore = userScores.get(record.user_id)!;
        userScore.total++;
        if (record.is_correct) {
          userScore.correct++;
        }
      });

      // Count users with >90% score
      let highPerformers = 0;
      userScores.forEach(score => {
        const percentage = (score.correct / score.total) * 100;
        if (percentage > 90) {
          highPerformers++;
        }
      });

      return highPerformers;
    } catch (error) {
      console.error('Error calculating high performers:', error);
      return 0;
    }
  }

  /**
   * Get skill distribution analytics
   */
  private async getSkillDistribution(): Promise<SkillDistribution[]> {
    try {
      const { data, error } = await supabase
        .from('user_progress')
        .select(`
          is_correct,
          questions!inner(skill, level)
        `);

      if (error) throw error;

      const skillMap = new Map<string, {
        correct: number;
        total: number;
        easy: number;
        medium: number;
        hard: number;
      }>();

      data?.forEach(record => {
        const skill = (record.questions as any).skill;
        const level = (record.questions as any).level.toLowerCase();
        
        if (!skillMap.has(skill)) {
          skillMap.set(skill, { correct: 0, total: 0, easy: 0, medium: 0, hard: 0 });
        }

        const skillData = skillMap.get(skill)!;
        skillData.total++;
        if (record.is_correct) skillData.correct++;
        
        if (level === 'easy') skillData.easy++;
        else if (level === 'medium') skillData.medium++;
        else if (level === 'hard') skillData.hard++;
      });

      return Array.from(skillMap.entries()).map(([skill, data]) => ({
        skill,
        averageScore: Math.round((data.correct / data.total) * 100),
        totalAttempts: data.total,
        difficultyBreakdown: {
          easy: data.easy,
          medium: data.medium,
          hard: data.hard
        }
      }));
    } catch (error) {
      console.error('Error getting skill distribution:', error);
      return [];
    }
  }

  /**
   * Get performance trends over time
   */
  private async getPerformanceTrends(): Promise<PerformanceTrend[]> {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data, error } = await supabase
        .from('user_progress')
        .select('created_at, is_correct')
        .gte('created_at', thirtyDaysAgo.toISOString())
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Group by date
      const dateMap = new Map<string, { correct: number; total: number }>();

      data?.forEach(record => {
        const date = new Date(record.created_at).toISOString().split('T')[0];
        
        if (!dateMap.has(date)) {
          dateMap.set(date, { correct: 0, total: 0 });
        }

        const dateData = dateMap.get(date)!;
        dateData.total++;
        if (record.is_correct) dateData.correct++;
      });

      return Array.from(dateMap.entries()).map(([date, data]) => ({
        date,
        averageScore: Math.round((data.correct / data.total) * 100),
        totalAssessments: data.total
      }));
    } catch (error) {
      console.error('Error getting performance trends:', error);
      return [];
    }
  }

  /**
   * Helper methods
   */
  private determineDominantLevel(levels: Set<string>): 'Easy' | 'Medium' | 'Hard' {
    if (levels.has('Hard')) return 'Hard';
    if (levels.has('Medium')) return 'Medium';
    return 'Easy';
  }

  private calculateAverage(scores: number[]): number {
    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  }
}

export const criAnalyticsService = new CRIAnalyticsService();