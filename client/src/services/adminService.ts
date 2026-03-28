import { supabase } from '../config/supabase';

// Types for admin data
export interface AdminUserPerformance {
  user_id: string;
  email: string;
  display_name: string;
  user_created_at: string;
  profile_created_at: string | null;
}

export interface AdminQuestionAnalytics {
  question_type: string;
  skill_name: string;
  level: string;
  question_id: string;
  total_attempts: number;
  avg_score: number;
  correct_answers: number;
  success_rate: number;
}

export interface AdminStats {
  totalUsers: number;
  totalQuestions: number;
  activeUsers: number;
  avgPerformance: number;
}

class AdminService {
  // Get user performance data
  async getUserPerformance(): Promise<AdminUserPerformance[]> {
    try {
      const { data, error } = await supabase
        .from('admin_user_performance')
        .select('*')
        .order('user_created_at', { ascending: false });

      if (error) {
        console.error('Error fetching user performance:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error in getUserPerformance:', error);
      throw error;
    }
  }

  // Get question analytics data
  async getQuestionAnalytics(): Promise<AdminQuestionAnalytics[]> {
    try {
      const { data, error } = await supabase
        .from('admin_question_analytics')
        .select('*')
        .order('total_attempts', { ascending: false });

      if (error) {
        console.error('Error fetching question analytics:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error in getQuestionAnalytics:', error);
      throw error;
    }
  }

  // Get admin dashboard stats
  async getAdminStats(): Promise<AdminStats> {
    try {
      // Get user count
      const { count: totalUsers, error: userError } = await supabase
        .from('admin_user_performance')
        .select('*', { count: 'exact', head: true });

      if (userError) {
        console.error('Error counting users:', userError);
        throw userError;
      }

      // Get question count
      const { count: totalQuestions, error: questionError } = await supabase
        .from('admin_question_analytics')
        .select('*', { count: 'exact', head: true });

      if (questionError) {
        console.error('Error counting questions:', questionError);
        throw questionError;
      }

      // Get active users (users created in last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { count: activeUsers, error: activeError } = await supabase
        .from('admin_user_performance')
        .select('*', { count: 'exact', head: true })
        .gte('user_created_at', thirtyDaysAgo.toISOString());

      if (activeError) {
        console.error('Error counting active users:', activeError);
        throw activeError;
      }

      return {
        totalUsers: totalUsers || 0,
        totalQuestions: totalQuestions || 0,
        activeUsers: activeUsers || 0,
        avgPerformance: 0, // Will be calculated when we have real performance data
      };
    } catch (error) {
      console.error('Error in getAdminStats:', error);
      throw error;
    }
  }

  // Get user profiles
  async getUserProfiles() {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching user profiles:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error in getUserProfiles:', error);
      throw error;
    }
  }

  // Create or update user profile
  async upsertUserProfile(userId: string, profileData: {
    display_name?: string;
    avatar_url?: string;
    bio?: string;
  }) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: userId,
          ...profileData,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error('Error upserting user profile:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error in upsertUserProfile:', error);
      throw error;
    }
  }
}

export const adminService = new AdminService();