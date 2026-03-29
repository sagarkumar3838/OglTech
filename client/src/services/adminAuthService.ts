import { supabase } from '../config/supabase';

export interface AdminProfile {
  id: string;
  user_id: string;
  role: 'admin' | 'super_admin' | 'moderator';
  permissions: string[];
  department?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  last_login?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  display_name: string;
  admin_profile: AdminProfile;
}

export class AdminAuthService {
  
  /**
   * Check if current user is an admin
   */
  static async isCurrentUserAdmin(): Promise<boolean> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const { data: adminProfile } = await supabase
        .from('admin_profiles')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      return !!adminProfile;
    } catch (error) {
      console.error('Error checking admin status:', error);
      return false;
    }
  }

  /**
   * Get current user's admin profile
   */
  static async getCurrentAdminProfile(): Promise<AdminProfile | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data: adminProfile, error } = await supabase
        .from('admin_profiles')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (error) throw error;
      return adminProfile;
    } catch (error) {
      console.error('Error fetching admin profile:', error);
      return null;
    }
  }

  /**
   * Get all admin users
   */
  static async getAllAdminUsers(): Promise<AdminUser[]> {
    try {
      const { data: adminProfiles, error } = await supabase
        .from('admin_profiles')
        .select(`
          *,
          user:auth.users(id, email, user_metadata)
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform the data to match our interface
      return ((adminProfiles as any[]) || []).map(profile => ({
        id: profile.user_id,
        email: profile.user?.email || '',
        display_name: profile.user?.user_metadata?.display_name || 'Unknown',
        admin_profile: {
          id: profile.id,
          user_id: profile.user_id,
          role: profile.role,
          permissions: profile.permissions,
          department: profile.department,
          is_active: profile.is_active,
          created_at: profile.created_at,
          updated_at: profile.updated_at,
          last_login: profile.last_login
        }
      }));
    } catch (error) {
      console.error('Error fetching admin users:', error);
      return [];
    }
  }

  /**
   * Create admin profile for a user
   */
  static async createAdminProfile(
    userId: string, 
    role: 'admin' | 'super_admin' | 'moderator' = 'admin',
    permissions: string[] = ['read'],
    department?: string
  ): Promise<AdminProfile | null> {
    try {
      const { data: adminProfile, error } = await supabase
        .from('admin_profiles')
        .insert({
          user_id: userId,
          role,
          permissions,
          department,
          is_active: true
        })
        .select()
        .single();

      if (error) throw error;
      return adminProfile;
    } catch (error) {
      console.error('Error creating admin profile:', error);
      return null;
    }
  }

  /**
   * Update admin profile
   */
  static async updateAdminProfile(
    adminId: string,
    updates: Partial<Pick<AdminProfile, 'role' | 'permissions' | 'department' | 'is_active'>>
  ): Promise<AdminProfile | null> {
    try {
      const { data: adminProfile, error } = await supabase
        .from('admin_profiles')
        .update(updates)
        .eq('id', adminId)
        .select()
        .single();

      if (error) throw error;
      return adminProfile;
    } catch (error) {
      console.error('Error updating admin profile:', error);
      return null;
    }
  }

  /**
   * Deactivate admin profile
   */
  static async deactivateAdminProfile(adminId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('admin_profiles')
        .update({ is_active: false })
        .eq('id', adminId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error deactivating admin profile:', error);
      return false;
    }
  }

  /**
   * Update last login timestamp
   */
  static async updateLastLogin(userId: string): Promise<void> {
    try {
      await supabase
        .from('admin_profiles')
        .update({ last_login: new Date().toISOString() })
        .eq('user_id', userId);
    } catch (error) {
      console.error('Error updating last login:', error);
    }
  }

  /**
   * Check if user has specific permission
   */
  static async hasPermission(permission: string, userId?: string): Promise<boolean> {
    try {
      const targetUserId = userId || (await supabase.auth.getUser()).data.user?.id;
      if (!targetUserId) return false;

      const { data: adminProfile } = await supabase
        .from('admin_profiles')
        .select('permissions')
        .eq('user_id', targetUserId)
        .eq('is_active', true)
        .single();

      return adminProfile?.permissions?.includes(permission) || false;
    } catch (error) {
      console.error('Error checking permission:', error);
      return false;
    }
  }

  /**
   * Get admin dashboard statistics
   */
  static async getAdminDashboardStats(): Promise<any> {
    try {
      const { data: stats, error } = await supabase
        .from('admin_dashboard_stats')
        .select('*')
        .single();

      if (error) throw error;
      return stats;
    } catch (error) {
      console.error('Error fetching admin dashboard stats:', error);
      return null;
    }
  }

  /**
   * Validate admin access code
   */
  static validateAdminCode(code: string): boolean {
    const validCodes = [
      'ADMIN2024',
      'SKILLEVAL_ADMIN', 
      'SUPER_ADMIN',
      'DEV_ADMIN_2024'
    ];
    return validCodes.includes(code.toUpperCase());
  }

  /**
   * Get role-based permissions
   */
  static getRolePermissions(role: 'admin' | 'super_admin' | 'moderator'): string[] {
    const permissions = {
      'moderator': ['read', 'moderate_content'],
      'admin': ['read', 'write', 'delete', 'manage_users', 'moderate_content'],
      'super_admin': ['read', 'write', 'delete', 'manage_users', 'manage_system', 'moderate_content', 'manage_admins']
    };

    return permissions[role] || ['read'];
  }
}