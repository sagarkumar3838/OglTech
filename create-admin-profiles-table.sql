-- ============================================================================
-- ADMIN PROFILES TABLE CREATION - SAFE VERSION
-- ============================================================================
-- This script creates the admin_profiles table ONLY if it doesn't exist
-- and uses existing table structures from your database.

-- First, let's check what tables exist
DO $$
BEGIN
    -- Check if admin_profiles table already exists
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'admin_profiles') THEN
        RAISE NOTICE 'admin_profiles table already exists, skipping creation';
    ELSE
        RAISE NOTICE 'Creating admin_profiles table...';
        
        -- Create admin_profiles table
        CREATE TABLE admin_profiles (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
            role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin', 'moderator')),
            permissions TEXT[] NOT NULL DEFAULT ARRAY['read'],
            department TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            last_login TIMESTAMP WITH TIME ZONE,
            is_active BOOLEAN DEFAULT true
        );

        -- Create indexes for better performance
        CREATE INDEX idx_admin_profiles_user_id ON admin_profiles(user_id);
        CREATE INDEX idx_admin_profiles_role ON admin_profiles(role);
        CREATE INDEX idx_admin_profiles_active ON admin_profiles(is_active);

        RAISE NOTICE 'admin_profiles table created successfully';
    END IF;
END $$;

-- Enable Row Level Security
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Admins can view all admin profiles" ON admin_profiles;
DROP POLICY IF EXISTS "Admins can update their own profile" ON admin_profiles;
DROP POLICY IF EXISTS "Super admins can manage all admin profiles" ON admin_profiles;

-- Create RLS policies for admin_profiles
CREATE POLICY "Admins can view all admin profiles" ON admin_profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM admin_profiles ap 
            WHERE ap.user_id = auth.uid() 
            AND ap.is_active = true
        )
    );

CREATE POLICY "Admins can update their own profile" ON admin_profiles
    FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Super admins can manage all admin profiles" ON admin_profiles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_profiles ap 
            WHERE ap.user_id = auth.uid() 
            AND ap.role = 'super_admin' 
            AND ap.is_active = true
        )
    );

-- Create or replace function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_admin_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS trigger_admin_profiles_updated_at ON admin_profiles;

-- Create trigger for updated_at
CREATE TRIGGER trigger_admin_profiles_updated_at
    BEFORE UPDATE ON admin_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_admin_profiles_updated_at();

-- Create admin dashboard view ONLY using existing tables
CREATE OR REPLACE VIEW admin_dashboard_stats AS
SELECT 
    -- Count from user_profiles if it exists, otherwise from auth.users
    (CASE 
        WHEN EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_profiles') 
        THEN (SELECT COUNT(DISTINCT user_id) FROM user_profiles)
        ELSE (SELECT COUNT(*) FROM auth.users)
    END) as total_users,
    
    -- Count active users from user_profiles if it exists
    (CASE 
        WHEN EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_profiles') 
        THEN (SELECT COUNT(DISTINCT user_id) FROM user_profiles WHERE created_at > NOW() - INTERVAL '30 days')
        ELSE (SELECT COUNT(*) FROM auth.users WHERE created_at > NOW() - INTERVAL '30 days')
    END) as active_users_30d,
    
    -- Count from scorecards if it exists
    (CASE 
        WHEN EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'scorecards') 
        THEN (SELECT COUNT(*) FROM scorecards)
        ELSE 0
    END) as total_assessments,
    
    -- Count recent assessments from scorecards if it exists
    (CASE 
        WHEN EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'scorecards') 
        THEN (SELECT COUNT(*) FROM scorecards WHERE created_at > NOW() - INTERVAL '7 days')
        ELSE 0
    END) as assessments_7d,
    
    -- Average CRI score if cri_calculations exists
    (CASE 
        WHEN EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'cri_calculations') 
        THEN (SELECT ROUND(AVG(final_cri), 2) FROM cri_calculations)
        ELSE 0
    END) as avg_cri_score,
    
    -- Count users with CRI if cri_calculations exists
    (CASE 
        WHEN EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'cri_calculations') 
        THEN (SELECT COUNT(DISTINCT user_id) FROM cri_calculations)
        ELSE 0
    END) as users_with_cri;

-- Grant permissions to authenticated users (will be filtered by RLS)
GRANT SELECT ON admin_dashboard_stats TO authenticated;
GRANT ALL ON admin_profiles TO authenticated;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_uuid UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM admin_profiles 
        WHERE user_id = user_uuid 
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get user admin role
CREATE OR REPLACE FUNCTION get_admin_role(user_uuid UUID DEFAULT auth.uid())
RETURNS TEXT AS $$
DECLARE
    user_role TEXT;
BEGIN
    SELECT role INTO user_role
    FROM admin_profiles 
    WHERE user_id = user_uuid 
    AND is_active = true;
    
    RETURN COALESCE(user_role, 'user');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION is_admin(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_admin_role(UUID) TO authenticated;

-- Show what we created
SELECT 'Admin profiles table setup completed' as status;

-- Show existing tables for reference
SELECT 'Existing tables:' as info;
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;