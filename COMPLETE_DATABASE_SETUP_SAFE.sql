-- ============================================================================
-- COMPLETE DATABASE SETUP - SAFE VERSION
-- ============================================================================
-- This script safely creates all necessary tables for the CRI workflow system
-- by checking what exists first and only creating what's missing.

-- Step 1: Create admin_profiles table (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'admin_profiles') THEN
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
        
        CREATE INDEX idx_admin_profiles_user_id ON admin_profiles(user_id);
        CREATE INDEX idx_admin_profiles_role ON admin_profiles(role);
        CREATE INDEX idx_admin_profiles_active ON admin_profiles(is_active);
        
        ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;
        
        RAISE NOTICE 'Created admin_profiles table';
    ELSE
        RAISE NOTICE 'admin_profiles table already exists';
    END IF;
END $$;

-- Step 2: Create cri_config table (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'cri_config') THEN
        CREATE TABLE cri_config (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            dimension_name TEXT NOT NULL UNIQUE,
            weight DECIMAL(3,2) NOT NULL CHECK (weight >= 0 AND weight <= 1),
            description TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        ALTER TABLE cri_config ENABLE ROW LEVEL SECURITY;
        
        RAISE NOTICE 'Created cri_config table';
    ELSE
        RAISE NOTICE 'cri_config table already exists';
    END IF;
END $$;

-- Step 3: Create cri_calculations table (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'cri_calculations') THEN
        CREATE TABLE cri_calculations (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
            career_id UUID, -- Will reference careers table if it exists
            raw_cri DECIMAL(5,2) NOT NULL CHECK (raw_cri >= 0 AND raw_cri <= 100),
            balanced_cri DECIMAL(5,2) NOT NULL CHECK (balanced_cri >= 0 AND balanced_cri <= 100),
            final_cri DECIMAL(5,2) NOT NULL CHECK (final_cri >= 0 AND final_cri <= 100),
            confidence_percentage DECIMAL(5,2) NOT NULL CHECK (confidence_percentage >= 0 AND confidence_percentage <= 100),
            assessment_integrity DECIMAL(5,2) NOT NULL CHECK (assessment_integrity >= 0 AND assessment_integrity <= 100),
            dimension_scores JSONB NOT NULL DEFAULT '{}',
            calculation_metadata JSONB DEFAULT '{}',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        CREATE INDEX idx_cri_calculations_user_id ON cri_calculations(user_id);
        CREATE INDEX idx_cri_calculations_career_id ON cri_calculations(career_id);
        CREATE INDEX idx_cri_calculations_final_cri ON cri_calculations(final_cri);
        
        ALTER TABLE cri_calculations ENABLE ROW LEVEL SECURITY;
        
        RAISE NOTICE 'Created cri_calculations table';
    ELSE
        RAISE NOTICE 'cri_calculations table already exists';
    END IF;
END $$;

-- Step 4: Create cri_dimension_scores table (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'cri_dimension_scores') THEN
        CREATE TABLE cri_dimension_scores (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
            dimension_name TEXT NOT NULL,
            raw_score DECIMAL(5,2) NOT NULL CHECK (raw_score >= 0 AND raw_score <= 100),
            weighted_score DECIMAL(5,2) NOT NULL CHECK (weighted_score >= 0),
            skill_count INTEGER DEFAULT 0,
            total_questions_attempted INTEGER DEFAULT 0,
            correct_answers INTEGER DEFAULT 0,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        CREATE INDEX idx_cri_dimension_scores_user_id ON cri_dimension_scores(user_id);
        CREATE INDEX idx_cri_dimension_scores_dimension ON cri_dimension_scores(dimension_name);
        
        ALTER TABLE cri_dimension_scores ENABLE ROW LEVEL SECURITY;
        
        RAISE NOTICE 'Created cri_dimension_scores table';
    ELSE
        RAISE NOTICE 'cri_dimension_scores table already exists';
    END IF;
END $$;

-- Step 5: Insert default CRI configuration (if table is empty)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'cri_config') THEN
        IF NOT EXISTS (SELECT FROM cri_config LIMIT 1) THEN
            INSERT INTO cri_config (dimension_name, weight, description) VALUES
            ('Problem Solving', 0.25, 'Ability to analyze and solve complex technical problems'),
            ('Applied Execution', 0.20, 'Practical implementation and coding skills'),
            ('Communication', 0.20, 'Technical communication and collaboration abilities'),
            ('Learning Agility', 0.15, 'Capacity to learn and adapt to new technologies'),
            ('Attention to Detail', 0.10, 'Precision and accuracy in technical work'),
            ('AI Collaboration', 0.10, 'Ability to work effectively with AI tools and systems');
            
            RAISE NOTICE 'Inserted default CRI configuration';
        ELSE
            RAISE NOTICE 'CRI configuration already exists';
        END IF;
    END IF;
END $$;

-- Step 6: Create RLS policies for all CRI tables
-- Admin profiles policies
DROP POLICY IF EXISTS "Admins can view all admin profiles" ON admin_profiles;
DROP POLICY IF EXISTS "Admins can update their own profile" ON admin_profiles;
DROP POLICY IF EXISTS "Super admins can manage all admin profiles" ON admin_profiles;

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

-- CRI config policies (read-only for authenticated users)
DROP POLICY IF EXISTS "Anyone can read CRI config" ON cri_config;
CREATE POLICY "Anyone can read CRI config" ON cri_config
    FOR SELECT USING (auth.role() = 'authenticated');

-- CRI calculations policies (users can only see their own)
DROP POLICY IF EXISTS "Users can view own CRI calculations" ON cri_calculations;
DROP POLICY IF EXISTS "Users can insert own CRI calculations" ON cri_calculations;
DROP POLICY IF EXISTS "Users can update own CRI calculations" ON cri_calculations;

CREATE POLICY "Users can view own CRI calculations" ON cri_calculations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own CRI calculations" ON cri_calculations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own CRI calculations" ON cri_calculations
    FOR UPDATE USING (auth.uid() = user_id);

-- CRI dimension scores policies (users can only see their own)
DROP POLICY IF EXISTS "Users can view own dimension scores" ON cri_dimension_scores;
DROP POLICY IF EXISTS "Users can insert own dimension scores" ON cri_dimension_scores;
DROP POLICY IF EXISTS "Users can update own dimension scores" ON cri_dimension_scores;

CREATE POLICY "Users can view own dimension scores" ON cri_dimension_scores
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own dimension scores" ON cri_dimension_scores
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own dimension scores" ON cri_dimension_scores
    FOR UPDATE USING (auth.uid() = user_id);

-- Step 7: Create helper functions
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

-- Step 8: Create admin dashboard view using only existing tables
CREATE OR REPLACE VIEW admin_dashboard_stats AS
SELECT 
    -- Count from user_profiles if it exists, otherwise from auth.users
    (CASE 
        WHEN EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_profiles') 
        THEN (SELECT COUNT(DISTINCT user_id) FROM user_profiles)
        ELSE (SELECT COUNT(*) FROM auth.users)
    END) as total_users,
    
    -- Count active users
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
    
    -- Count recent assessments
    (CASE 
        WHEN EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'scorecards') 
        THEN (SELECT COUNT(*) FROM scorecards WHERE created_at > NOW() - INTERVAL '7 days')
        ELSE 0
    END) as assessments_7d,
    
    -- Average CRI score
    (CASE 
        WHEN EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'cri_calculations') 
        THEN COALESCE((SELECT ROUND(AVG(final_cri), 2) FROM cri_calculations), 0)
        ELSE 0
    END) as avg_cri_score,
    
    -- Count users with CRI
    (CASE 
        WHEN EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'cri_calculations') 
        THEN (SELECT COUNT(DISTINCT user_id) FROM cri_calculations)
        ELSE 0
    END) as users_with_cri;

-- Step 9: Grant permissions
GRANT SELECT ON admin_dashboard_stats TO authenticated;
GRANT ALL ON admin_profiles TO authenticated;
GRANT SELECT ON cri_config TO authenticated;
GRANT ALL ON cri_calculations TO authenticated;
GRANT ALL ON cri_dimension_scores TO authenticated;
GRANT EXECUTE ON FUNCTION is_admin(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_admin_role(UUID) TO authenticated;

-- Step 10: Show completion status
SELECT 
    'Database setup completed successfully!' as status,
    NOW() as completed_at;

-- Show what tables now exist
SELECT 
    'Existing tables after setup:' as info,
    table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('admin_profiles', 'cri_config', 'cri_calculations', 'cri_dimension_scores', 'user_profiles', 'scorecards', 'careers')
ORDER BY table_name;