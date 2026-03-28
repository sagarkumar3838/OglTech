-- ============================================================================
-- FIX UUID TYPE MISMATCH IN ADMIN DASHBOARD VIEWS
-- ============================================================================
-- This fixes the error: operator does not exist: uuid = text
-- The issue is that user_profiles.user_id might be TEXT instead of UUID

-- First, let's check the current column types
SELECT 
    table_name, 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name IN ('user_profiles', 'users') 
AND column_name IN ('id', 'user_id')
ORDER BY table_name, column_name;

-- Check if user_profiles table exists and its structure
SELECT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_name = 'user_profiles'
);

-- If user_profiles doesn't exist, create it with proper UUID type
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    display_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- If user_profiles exists but user_id is TEXT, convert it to UUID
-- First, check if we need to alter the column type
DO $$
DECLARE
    user_id_type TEXT;
BEGIN
    SELECT data_type INTO user_id_type
    FROM information_schema.columns 
    WHERE table_name = 'user_profiles' 
    AND column_name = 'user_id';
    
    -- If user_id is not UUID, convert it
    IF user_id_type IS NOT NULL AND user_id_type != 'uuid' THEN
        -- Drop foreign key constraint if it exists
        ALTER TABLE user_profiles DROP CONSTRAINT IF EXISTS user_profiles_user_id_fkey;
        
        -- Convert the column to UUID (this will fail if data can't be converted)
        ALTER TABLE user_profiles ALTER COLUMN user_id TYPE UUID USING user_id::UUID;
        
        -- Re-add the foreign key constraint
        ALTER TABLE user_profiles ADD CONSTRAINT user_profiles_user_id_fkey 
            FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Enable RLS on user_profiles if not already enabled
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON user_profiles;

CREATE POLICY "Users can view their own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = user_id);
    
CREATE POLICY "Users can update their own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = user_id);
    
CREATE POLICY "Users can insert their own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Now recreate the admin dashboard views with proper type casting
-- Drop existing views first
DROP VIEW IF EXISTS admin_user_performance;
DROP VIEW IF EXISTS admin_question_analytics;

-- ============================================================================
-- FIXED ADMIN DASHBOARD VIEWS
-- ============================================================================

-- User Performance Overview (FIXED)
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    up.display_name,
    
    -- MCQ Performance
    COUNT(DISTINCT mcq.question_id) as mcq_questions_attempted,
    AVG(CASE WHEN mcq.is_correct THEN 100.0 ELSE 0.0 END) as mcq_avg_score,
    
    -- Coding Performance
    COUNT(DISTINCT cs.question_id) as coding_questions_attempted,
    AVG(cs.score) as coding_avg_score,
    
    -- Scenario Performance
    COUNT(DISTINCT ss.question_id) as scenario_questions_attempted,
    AVG(ss.final_score) as scenario_avg_score,
    
    -- Overall CRI
    acri.final_cri,
    acri.career_readiness_level,
    acri.qualified_for_career,
    
    -- Activity Metrics
    GREATEST(
        COALESCE(MAX(mcq.created_at), '1970-01-01'::timestamp),
        COALESCE(MAX(cs.submitted_at), '1970-01-01'::timestamp),
        COALESCE(MAX(ss.submitted_at), '1970-01-01'::timestamp)
    ) as last_activity
    
FROM auth.users u
LEFT JOIN user_profiles up ON u.id = up.user_id  -- Both are now UUID
LEFT JOIN user_progress mcq ON u.id = mcq.user_id
LEFT JOIN user_coding_submissions cs ON u.id = cs.user_id
LEFT JOIN user_scenario_submissions ss ON u.id = ss.user_id
LEFT JOIN advanced_cri_calculations acri ON u.id = acri.user_id
GROUP BY u.id, u.email, up.display_name, acri.final_cri, acri.career_readiness_level, acri.qualified_for_career;

-- Question Performance Analytics (FIXED)
CREATE OR REPLACE VIEW admin_question_analytics AS
SELECT 
    'mcq' as question_type,
    pq.skill_name,
    pq.level,
    pq.id as question_id,
    COUNT(up.user_id) as total_attempts,
    AVG(CASE WHEN up.is_correct THEN 100.0 ELSE 0.0 END) as avg_score,
    COUNT(CASE WHEN up.is_correct THEN 1 END) as correct_answers,
    ROUND(COUNT(CASE WHEN up.is_correct THEN 1 END) * 100.0 / NULLIF(COUNT(up.user_id), 0), 2) as success_rate
FROM practice_questions pq
LEFT JOIN user_progress up ON pq.id = up.question_id
GROUP BY pq.id, pq.skill_name, pq.level

UNION ALL

SELECT 
    'coding' as question_type,
    cq.skill_name,
    cq.level,
    cq.id as question_id,
    COUNT(cs.user_id) as total_attempts,
    AVG(cs.score) as avg_score,
    COUNT(CASE WHEN cs.is_correct THEN 1 END) as correct_answers,
    ROUND(COUNT(CASE WHEN cs.is_correct THEN 1 END) * 100.0 / NULLIF(COUNT(cs.user_id), 0), 2) as success_rate
FROM coding_questions cq
LEFT JOIN user_coding_submissions cs ON cq.id = cs.question_id
GROUP BY cq.id, cq.skill_name, cq.level

UNION ALL

SELECT 
    'scenario' as question_type,
    sq.skill_name,
    sq.level,
    sq.id as question_id,
    COUNT(ss.user_id) as total_attempts,
    AVG(ss.final_score) as avg_score,
    COUNT(CASE WHEN ss.final_score >= 70 THEN 1 END) as correct_answers,
    ROUND(COUNT(CASE WHEN ss.final_score >= 70 THEN 1 END) * 100.0 / NULLIF(COUNT(ss.user_id), 0), 2) as success_rate
FROM scenario_questions sq
LEFT JOIN user_scenario_submissions ss ON sq.id = ss.question_id
GROUP BY sq.id, sq.skill_name, sq.level;

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Test the fixed views
SELECT 'Testing admin_user_performance view...' as status;
SELECT COUNT(*) as user_count FROM admin_user_performance;

SELECT 'Testing admin_question_analytics view...' as status;
SELECT COUNT(*) as question_count FROM admin_question_analytics;

-- Show column types to confirm fix
SELECT 
    'Column types after fix:' as status,
    table_name, 
    column_name, 
    data_type
FROM information_schema.columns 
WHERE table_name IN ('user_profiles', 'users') 
AND column_name IN ('id', 'user_id')
ORDER BY table_name, column_name;

COMMENT ON VIEW admin_user_performance IS 'Admin dashboard view showing user performance across all assessment stages - FIXED UUID type mismatch';
COMMENT ON VIEW admin_question_analytics IS 'Admin dashboard view showing question performance analytics - FIXED division by zero';