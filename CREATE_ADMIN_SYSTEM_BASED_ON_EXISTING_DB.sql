-- ============================================================================
-- ADMIN SYSTEM CREATION - BASED ON EXISTING DATABASE STRUCTURE
-- ============================================================================
-- This script creates the admin system using your existing database structure
-- I can see you have: users, user_profiles, careers, scorecards, practice_questions, etc.

-- Step 1: Create admin_profiles table (if not exists)
CREATE TABLE IF NOT EXISTS admin_profiles (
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

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_admin_profiles_user_id ON admin_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_profiles_role ON admin_profiles(role);
CREATE INDEX IF NOT EXISTS idx_admin_profiles_active ON admin_profiles(is_active);

-- Enable RLS
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;

-- Step 2: Create CRI tables (if not exist)
CREATE TABLE IF NOT EXISTS cri_config (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dimension_name TEXT NOT NULL UNIQUE,
    weight DECIMAL(3,2) NOT NULL CHECK (weight >= 0 AND weight <= 1),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cri_calculations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    career_id UUID REFERENCES careers(id), -- Using your existing careers table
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

CREATE TABLE IF NOT EXISTS cri_dimension_scores (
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

-- Create indexes for CRI tables
CREATE INDEX IF NOT EXISTS idx_cri_calculations_user_id ON cri_calculations(user_id);
CREATE INDEX IF NOT EXISTS idx_cri_calculations_career_id ON cri_calculations(career_id);
CREATE INDEX IF NOT EXISTS idx_cri_dimension_scores_user_id ON cri_dimension_scores(user_id);

-- Enable RLS on CRI tables
ALTER TABLE cri_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE cri_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE cri_dimension_scores ENABLE ROW LEVEL SECURITY;

-- Step 3: Insert CRI configuration data
INSERT INTO cri_config (dimension_name, weight, description) VALUES
('Problem Solving', 0.25, 'Ability to analyze and solve complex technical problems'),
('Applied Execution', 0.20, 'Practical implementation and coding skills'),
('Communication', 0.20, 'Technical communication and collaboration abilities'),
('Learning Agility', 0.15, 'Capacity to learn and adapt to new technologies'),
('Attention to Detail', 0.10, 'Precision and accuracy in technical work'),
('AI Collaboration', 0.10, 'Ability to work effectively with AI tools and systems')
ON CONFLICT (dimension_name) DO NOTHING;

-- Step 4: Create RLS policies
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

-- CRI policies
DROP POLICY IF EXISTS "Anyone can read CRI config" ON cri_config;
CREATE POLICY "Anyone can read CRI config" ON cri_config
    FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can view own CRI calculations" ON cri_calculations;
DROP POLICY IF EXISTS "Users can insert own CRI calculations" ON cri_calculations;
DROP POLICY IF EXISTS "Users can update own CRI calculations" ON cri_calculations;

CREATE POLICY "Users can view own CRI calculations" ON cri_calculations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own CRI calculations" ON cri_calculations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own CRI calculations" ON cri_calculations
    FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own dimension scores" ON cri_dimension_scores;
DROP POLICY IF EXISTS "Users can insert own dimension scores" ON cri_dimension_scores;
DROP POLICY IF EXISTS "Users can update own dimension scores" ON cri_dimension_scores;

CREATE POLICY "Users can view own dimension scores" ON cri_dimension_scores
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own dimension scores" ON cri_dimension_scores
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own dimension scores" ON cri_dimension_scores
    FOR UPDATE USING (auth.uid() = user_id);

-- Step 5: Create helper functions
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

-- Step 6: Create admin dashboard view using your existing tables
CREATE OR REPLACE VIEW admin_dashboard_stats AS
SELECT 
    -- Total users from user_profiles (I can see this table exists)
    COALESCE((SELECT COUNT(DISTINCT user_id) FROM user_profiles), 0) as total_users,
    
    -- Active users (last 30 days)
    COALESCE((SELECT COUNT(DISTINCT user_id) FROM user_profiles WHERE created_at > NOW() - INTERVAL '30 days'), 0) as active_users_30d,
    
    -- Total assessments from scorecards (I can see this table exists)
    COALESCE((SELECT COUNT(*) FROM scorecards), 0) as total_assessments,
    
    -- Recent assessments (last 7 days)
    COALESCE((SELECT COUNT(*) FROM scorecards WHERE created_at > NOW() - INTERVAL '7 days'), 0) as assessments_7d,
    
    -- Average CRI score (will be 0 initially until CRI calculations are done)
    COALESCE((SELECT ROUND(AVG(final_cri), 2) FROM cri_calculations), 0) as avg_cri_score,
    
    -- Users with CRI calculations
    COALESCE((SELECT COUNT(DISTINCT user_id) FROM cri_calculations), 0) as users_with_cri,
    
    -- Additional stats from your existing tables
    COALESCE((SELECT COUNT(*) FROM practice_questions), 0) as total_practice_questions,
    COALESCE((SELECT COUNT(*) FROM careers), 0) as total_careers;

-- Step 7: Create updated admin views that work with your existing structure
CREATE OR REPLACE VIEW admin_user_performance_updated AS
SELECT 
    up.user_id,
    up.display_name,
    up.created_at as user_created_at,
    up.career_id,
    c.name as career_name,
    COUNT(DISTINCT s.id) as total_assessments,
    ROUND(AVG(s.overall_score), 2) as avg_score,
    MAX(s.created_at) as last_assessment_date,
    COALESCE(cri.final_cri, 0) as cri_score
FROM user_profiles up
LEFT JOIN careers c ON up.career_id = c.id
LEFT JOIN scorecards s ON up.user_id = s.user_id
LEFT JOIN cri_calculations cri ON up.user_id = cri.user_id
GROUP BY up.user_id, up.display_name, up.created_at, up.career_id, c.name, cri.final_cri;

-- Step 8: Grant permissions
GRANT SELECT ON admin_dashboard_stats TO authenticated;
GRANT SELECT ON admin_user_performance_updated TO authenticated;
GRANT ALL ON admin_profiles TO authenticated;
GRANT SELECT ON cri_config TO authenticated;
GRANT ALL ON cri_calculations TO authenticated;
GRANT ALL ON cri_dimension_scores TO authenticated;
GRANT EXECUTE ON FUNCTION is_admin(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_admin_role(UUID) TO authenticated;

-- Step 9: Show completion status
SELECT 
    'Admin system created successfully!' as status,
    'Tables created: admin_profiles, cri_config, cri_calculations, cri_dimension_scores' as tables_created,
    'Views created: admin_dashboard_stats, admin_user_performance_updated' as views_created,
    'Functions created: is_admin(), get_admin_role()' as functions_created,
    NOW() as completed_at;

-- Step 10: Verify what was created
SELECT 
    table_name,
    'EXISTS' as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('admin_profiles', 'cri_config', 'cri_calculations', 'cri_dimension_scores')
ORDER BY table_name;