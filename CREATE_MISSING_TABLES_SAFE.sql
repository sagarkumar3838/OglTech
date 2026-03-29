-- ============================================================================
-- CREATE MISSING TABLES SAFELY - Only create what doesn't exist
-- ============================================================================
-- Based on your existing database structure, this script will create only missing tables

-- Step 1: Create admin_profiles table (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'admin_profiles') THEN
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
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'cri_config') THEN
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

-- Step 3: Create cri_calculations table (if not exists) - THIS IS THE MISSING ONE
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'cri_calculations') THEN
        CREATE TABLE cri_calculations (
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
        
        CREATE INDEX idx_cri_calculations_user_id ON cri_calculations(user_id);
        CREATE INDEX idx_cri_calculations_career_id ON cri_calculations(career_id);
        
        ALTER TABLE cri_calculations ENABLE ROW LEVEL SECURITY;
        
        RAISE NOTICE 'Created cri_calculations table';
    ELSE
        RAISE NOTICE 'cri_calculations table already exists';
    END IF;
END $$;

-- Step 4: Create cri_dimension_scores table (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'cri_dimension_scores') THEN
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
        
        ALTER TABLE cri_dimension_scores ENABLE ROW LEVEL SECURITY;
        
        RAISE NOTICE 'Created cri_dimension_scores table';
    ELSE
        RAISE NOTICE 'cri_dimension_scores table already exists';
    END IF;
END $$;

-- Step 5: Insert CRI configuration data (if table is empty)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'cri_config') THEN
        IF NOT EXISTS (SELECT 1 FROM cri_config LIMIT 1) THEN
            INSERT INTO cri_config (dimension_name, weight, description) VALUES
            ('Problem Solving', 0.25, 'Ability to analyze and solve complex technical problems'),
            ('Applied Execution', 0.20, 'Practical implementation and coding skills'),
            ('Communication', 0.20, 'Technical communication and collaboration abilities'),
            ('Learning Agility', 0.15, 'Capacity to learn and adapt to new technologies'),
            ('Attention to Detail', 0.10, 'Precision and accuracy in technical work'),
            ('AI Collaboration', 0.10, 'Ability to work effectively with AI tools and systems');
            
            RAISE NOTICE 'Inserted CRI configuration data';
        ELSE
            RAISE NOTICE 'CRI configuration data already exists';
        END IF;
    END IF;
END $$;

-- Step 6: Create RLS policies for new tables
DO $$ 
BEGIN
    -- Admin profiles policies
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'admin_profiles') THEN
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
            
        RAISE NOTICE 'Created admin_profiles RLS policies';
    END IF;

    -- CRI policies
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'cri_config') THEN
        DROP POLICY IF EXISTS "Anyone can read CRI config" ON cri_config;
        CREATE POLICY "Anyone can read CRI config" ON cri_config
            FOR SELECT USING (auth.role() = 'authenticated');
            
        RAISE NOTICE 'Created cri_config RLS policies';
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'cri_calculations') THEN
        DROP POLICY IF EXISTS "Users can view own CRI calculations" ON cri_calculations;
        DROP POLICY IF EXISTS "Users can insert own CRI calculations" ON cri_calculations;
        DROP POLICY IF EXISTS "Users can update own CRI calculations" ON cri_calculations;

        CREATE POLICY "Users can view own CRI calculations" ON cri_calculations
            FOR SELECT USING (auth.uid() = user_id);

        CREATE POLICY "Users can insert own CRI calculations" ON cri_calculations
            FOR INSERT WITH CHECK (auth.uid() = user_id);

        CREATE POLICY "Users can update own CRI calculations" ON cri_calculations
            FOR UPDATE USING (auth.uid() = user_id);
            
        RAISE NOTICE 'Created cri_calculations RLS policies';
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'cri_dimension_scores') THEN
        DROP POLICY IF EXISTS "Users can view own dimension scores" ON cri_dimension_scores;
        DROP POLICY IF EXISTS "Users can insert own dimension scores" ON cri_dimension_scores;
        DROP POLICY IF EXISTS "Users can update own dimension scores" ON cri_dimension_scores;

        CREATE POLICY "Users can view own dimension scores" ON cri_dimension_scores
            FOR SELECT USING (auth.uid() = user_id);

        CREATE POLICY "Users can insert own dimension scores" ON cri_dimension_scores
            FOR INSERT WITH CHECK (auth.uid() = user_id);

        CREATE POLICY "Users can update own dimension scores" ON cri_dimension_scores
            FOR UPDATE USING (auth.uid() = user_id);
            
        RAISE NOTICE 'Created cri_dimension_scores RLS policies';
    END IF;
END $$;

-- Step 7: Create helper functions (if they don't exist)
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

-- Step 8: Create admin dashboard view using your existing tables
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

-- Step 9: Create updated admin views that work with your existing structure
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

-- Step 10: Grant permissions
GRANT SELECT ON admin_dashboard_stats TO authenticated;
GRANT SELECT ON admin_user_performance_updated TO authenticated;
GRANT ALL ON admin_profiles TO authenticated;
GRANT SELECT ON cri_config TO authenticated;
GRANT ALL ON cri_calculations TO authenticated;
GRANT ALL ON cri_dimension_scores TO authenticated;
GRANT EXECUTE ON FUNCTION is_admin(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_admin_role(UUID) TO authenticated;

-- Step 11: Show completion status
SELECT 
    'Database setup completed successfully!' as status,
    'Missing tables have been created' as result,
    NOW() as completed_at;

-- Step 12: Final verification
SELECT 
    table_name,
    'NOW EXISTS' as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('admin_profiles', 'cri_config', 'cri_calculations', 'cri_dimension_scores')
ORDER BY table_name;