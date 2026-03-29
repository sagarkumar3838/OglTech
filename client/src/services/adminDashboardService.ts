// ============================================================================
// ADMIN DASHBOARD SERVICE
// ============================================================================
// This service provides comprehensive admin analytics and user management

import { supabase } from '../config/supabase';

export interface AdminUserOverview {
  user_id: string;
  email: string;
  display_name: string;
  mcq_questions_attempted: number;
  mcq_avg_score: number;
  coding_questions_attempted: number;
  coding_avg_score: number;
  scenario_questions_attempted: number;
  scenario_avg_score: number;
  final_cri: number;
  career_readiness_level: string;
  qualified_for_career: boolean;
  last_activity: string;
}

export interface AdminQuestionAnalytics {
  question_type: string;
  skill_name: string;
  level: string;
  question_id: string;
  total_attempts: number;
  avg_score: number;
  success_rate: number;
}

export interface AdminSystemMetrics {
  total_users: number;
  active_users_30d: number;
  total_assessments: number;
  avg_completion_rate: number;
  top_skills: Array<{ skill: string; attempts: number }>;
  cri_distribution: Array<{ level: string; count: number }>;
}

export class AdminDashboardService {
  
  // ==========================================================================
  // USER MANAGEMENT AND ANALYTICS
  // ==========================================================================
  
  /**
   * Get comprehensive overview of all users
   */
  static async getUserOverview(): Promise<AdminUserOverview[]> {
    const { data, error } = await supabase
      .from('admin_user_performance')
      .select('*')
      .order('last_activity', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Get detailed user performance data
   */
  static async getUserDetails(userId: string): Promise<any> {
    // Get user basic info
    const { data: userInfo } = await supabase
      .from('user_profiles')
      .select('*, auth.users(email)')
      .eq('user_id', userId)
      .maybeSingle();

    // Get MCQ performance
    const { data: mcqData } = await supabase
      .from('user_progress')
      .select('*, practice_questions(skill_name, level, question_text)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    // Get coding performance
    const { data: codingData } = await supabase
      .from('user_coding_submissions')
      .select('*, coding_questions(title, skill_name, level)')
      .eq('user_id', userId)
      .order('submitted_at', { ascending: false });

    // Get scenario performance
    const { data: scenarioData } = await supabase
      .from('user_scenario_submissions')
      .select('*, scenario_questions(title, skill_name, level)')
      .eq('user_id', userId)
      .order('submitted_at', { ascending: false });

    // Get CRI history
    const { data: criHistory } = await supabase
      .from('advanced_cri_calculations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    return {
      user_info: userInfo,
      mcq_performance: mcqData,
      coding_performance: codingData,
      scenario_performance: scenarioData,
      cri_history: criHistory
    };
  }

  /**
   * Get system-wide metrics and analytics
   */
  static async getSystemMetrics(): Promise<AdminSystemMetrics> {
    // Total users
    const { count: totalUsers } = await supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true });

    // Active users in last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const { count: activeUsers } = await supabase
      .from('user_progress')
      .select('user_id', { count: 'exact', head: true })
      .gte('created_at', thirtyDaysAgo.toISOString());

    // Total assessments
    const [mcqCount, codingCount, scenarioCount] = await Promise.all([
      supabase.from('user_progress').select('*', { count: 'exact', head: true }),
      supabase.from('user_coding_submissions').select('*', { count: 'exact', head: true }),
      supabase.from('user_scenario_submissions').select('*', { count: 'exact', head: true })
    ]);

    const totalAssessments = (mcqCount.count || 0) + (codingCount.count || 0) + (scenarioCount.count || 0);

    // Top skills by attempts
    const { data: skillData } = await supabase
      .from('user_progress')
      .select('practice_questions(skill_name)')
      .limit(1000);

    const skillCounts = skillData?.reduce((acc: any, item: any) => {
      const skill = item.practice_questions?.skill_name;
      if (skill) {
        acc[skill] = (acc[skill] || 0) + 1;
      }
      return acc;
    }, {}) || {};

    const topSkills = Object.entries(skillCounts)
      .map(([skill, attempts]) => ({ skill, attempts: attempts as number }))
      .sort((a, b) => b.attempts - a.attempts)
      .slice(0, 10);

    // CRI distribution
    const { data: criData } = await supabase
      .from('advanced_cri_calculations')
      .select('career_readiness_level');

    const criDistribution = criData?.reduce((acc: any, item: any) => {
      const level = item.career_readiness_level || 'Unknown';
      acc[level] = (acc[level] || 0) + 1;
      return acc;
    }, {}) || {};

    const criDistributionArray = Object.entries(criDistribution)
      .map(([level, count]) => ({ level, count: count as number }));

    return {
      total_users: totalUsers || 0,
      active_users_30d: activeUsers || 0,
      total_assessments: totalAssessments,
      avg_completion_rate: 0, // Calculate based on your completion criteria
      top_skills: topSkills,
      cri_distribution: criDistributionArray
    };
  }
  // ==========================================================================
  // QUESTION ANALYTICS AND MANAGEMENT
  // ==========================================================================
  
  /**
   * Get question performance analytics
   */
  static async getQuestionAnalytics(): Promise<AdminQuestionAnalytics[]> {
    const { data, error } = await supabase
      .from('admin_question_analytics')
      .select('*')
      .order('total_attempts', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Get AI evaluation statistics
   */
  static async getAIEvaluationStats(): Promise<any> {
    const { data: logs } = await supabase
      .from('ai_evaluation_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1000);

    if (!logs) return null;

    const totalEvaluations = logs.length;
    const successfulEvaluations = logs.filter(log => log.success).length;
    const avgScore = logs.reduce((sum, log) => sum + (log.parsed_score || 0), 0) / totalEvaluations;
    const totalCost = logs.reduce((sum, log) => sum + (log.cost || 0), 0);
    const avgTokens = logs.reduce((sum, log) => sum + (log.tokens_used || 0), 0) / totalEvaluations;

    // Group by AI model
    const modelStats = logs.reduce((acc: any, log) => {
      const model = log.ai_model;
      if (!acc[model]) {
        acc[model] = { count: 0, success: 0, cost: 0, tokens: 0 };
      }
      acc[model].count++;
      if (log.success) acc[model].success++;
      acc[model].cost += log.cost || 0;
      acc[model].tokens += log.tokens_used || 0;
      return acc;
    }, {});

    return {
      total_evaluations: totalEvaluations,
      success_rate: (successfulEvaluations / totalEvaluations) * 100,
      average_score: avgScore,
      total_cost: totalCost,
      average_tokens: avgTokens,
      model_breakdown: modelStats
    };
  }

  // ==========================================================================
  // USER ACTIONS AND MANAGEMENT
  // ==========================================================================
  
  /**
   * Update user's scenario submission score (manual review)
   */
  static async updateScenarioScore(
    submissionId: string, 
    humanScore: number, 
    humanFeedback: string
  ): Promise<void> {
    const { error } = await supabase
      .from('user_scenario_submissions')
      .update({
        human_review_score: humanScore,
        human_feedback: humanFeedback,
        final_score: humanScore, // Override AI score with human score
        is_reviewed: true,
        reviewed_at: new Date().toISOString()
      })
      .eq('id', submissionId);

    if (error) throw error;
  }

  /**
   * Recalculate CRI for a specific user (admin action)
   */
  static async recalculateUserCRI(userId: string, careerId?: string): Promise<any> {
    const { data, error } = await supabase.rpc('calculate_advanced_cri', {
      p_user_id: userId,
      p_career_id: careerId || null
    });

    if (error) throw error;
    return data?.[0];
  }

  /**
   * Get users requiring manual review
   */
  static async getUsersNeedingReview(): Promise<any[]> {
    const { data, error } = await supabase
      .from('user_scenario_submissions')
      .select(`
        *,
        auth.users(email),
        user_profiles(display_name),
        scenario_questions(title, skill_name)
      `)
      .eq('is_reviewed', false)
      .lt('ai_score', 70) // Flag low AI scores for review
      .order('submitted_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  // ==========================================================================
  // EXPORT AND REPORTING
  // ==========================================================================
  
  /**
   * Export user data for reporting
   */
  static async exportUserData(format: 'csv' | 'json' = 'csv'): Promise<string> {
    const users = await this.getUserOverview();
    
    if (format === 'json') {
      return JSON.stringify(users, null, 2);
    }
    
    // CSV format
    const headers = [
      'Email', 'Display Name', 'MCQ Score', 'Coding Score', 'Scenario Score',
      'Final CRI', 'Readiness Level', 'Qualified', 'Last Activity'
    ];
    
    const csvRows = [
      headers.join(','),
      ...users.map(user => [
        user.email,
        user.display_name || '',
        user.mcq_avg_score?.toFixed(2) || '0',
        user.coding_avg_score?.toFixed(2) || '0',
        user.scenario_avg_score?.toFixed(2) || '0',
        user.final_cri?.toFixed(2) || '0',
        user.career_readiness_level || 'Unknown',
        user.qualified_for_career ? 'Yes' : 'No',
        user.last_activity || ''
      ].join(','))
    ];
    
    return csvRows.join('\n');
  }

  /**
   * Generate comprehensive report for a user
   */
  static async generateUserReport(userId: string): Promise<any> {
    const userDetails = await this.getUserDetails(userId);
    const criResult = await this.recalculateUserCRI(userId);
    
    return {
      user_info: userDetails.user_info,
      performance_summary: {
        mcq: {
          total_questions: userDetails.mcq_performance?.length || 0,
          correct_answers: userDetails.mcq_performance?.filter((q: any) => q.is_correct).length || 0,
          accuracy: userDetails.mcq_performance?.length ? 
            (userDetails.mcq_performance.filter((q: any) => q.is_correct).length / userDetails.mcq_performance.length) * 100 : 0
        },
        coding: {
          total_submissions: userDetails.coding_performance?.length || 0,
          solved_problems: userDetails.coding_performance?.filter((s: any) => s.is_correct).length || 0,
          average_score: userDetails.coding_performance?.length ?
            userDetails.coding_performance.reduce((sum: number, s: any) => sum + s.score, 0) / userDetails.coding_performance.length : 0
        },
        scenario: {
          total_submissions: userDetails.scenario_performance?.length || 0,
          average_score: userDetails.scenario_performance?.length ?
            userDetails.scenario_performance.reduce((sum: number, s: any) => sum + s.final_score, 0) / userDetails.scenario_performance.length : 0
        }
      },
      cri_analysis: criResult,
      detailed_submissions: {
        mcq: userDetails.mcq_performance,
        coding: userDetails.coding_performance,
        scenario: userDetails.scenario_performance
      },
      recommendations: this.generateUserRecommendations(userDetails, criResult)
    };
  }

  /**
   * Generate personalized recommendations for user improvement
   */
  private static generateUserRecommendations(userDetails: any, criResult: any): string[] {
    const recommendations: string[] = [];
    
    // Analyze MCQ performance
    if (criResult?.mcq_score < 60) {
      recommendations.push('Focus on strengthening fundamental theoretical knowledge');
    }
    
    // Analyze coding performance
    if (criResult?.coding_score < 60) {
      recommendations.push('Practice more coding problems and algorithm challenges');
    }
    
    // Analyze scenario performance
    if (criResult?.scenario_score < 60) {
      recommendations.push('Improve problem-solving approach and communication skills');
    }
    
    // Overall CRI recommendations
    if (criResult?.final_cri < 70) {
      recommendations.push('Complete more assessments across all categories to improve overall readiness');
    }
    
    return recommendations;
  }
}