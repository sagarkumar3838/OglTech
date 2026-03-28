-- ============================================================================
-- SIMPLE FIX FOR UUID TYPE MISMATCH - ADMIN DASHBOARD VIEWS
-- ============================================================================
-- This fixes the error: operator does not exist: uuid = text
-- The issue is in the admin dashboard views trying to join UUID with TEXT

-- STEP 1: Ensure user_profiles table exists with correct UUID type
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    display_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- STEP 2: Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- STEP 3: Create basic RLS policies
CREATE POLICY "Users can manage their own profile" ON user_profiles
    FOR ALL USING (auth.uid() = user_id);

-- STEP 4: Drop the problematic views
DROP VIEW IF EXISTS admin_user_performance CASCADE;
DROP VIEW IF EXISTS admin_question_analytics CASCADE;

-- STEP 5: Create a simple working admin view for users
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    COALESCE(up.display_name, 'Anonymous') as display_name,
    
    -- MCQ Performance (only from existing tables)
    COUNT(DISTINCT mcq.question_id) as mcq_questions_attempted,
    ROUND(AVG(CASE WHEN mcq.is_correct THEN 100.0 ELSE 0.0 END), 2) as mcq_avg_score,
    
    -- Activity
    MAX(mcq.created_at) as last_activity
    
FROM auth.users u
LEFT JOIN user_profiles up ON u.id = up.user_id  -- Both UUID now
LEFT JOIN user_progress mcq ON u.id = mcq.user_id
GROUP BY u.id, u.email, up.display_name;

-- STEP 6: Create a simple working admin view for questions
CREATE OR REPLACE VIEW admin_question_analytics AS
SELECT 
    'mcq' as question_type,
    pq.skill_name,
    pq.level,
    pq.id as question_id,
    COUNT(up.user_id) as total_attempts,
    ROUND(AVG(CASE WHEN up.is_correct THEN 100.0 ELSE 0.0 END), 2) as avg_score,
    COUNT(CASE WHEN up.is_correct THEN 1 END) as correct_answers,
    ROUND(
        CASE 
            WHEN COUNT(up.user_id) > 0 
            THEN COUNT(CASE WHEN up.is_correct THEN 1 END) * 100.0 / COUNT(up.user_id)
            ELSE 0 
        END, 2
    ) as success_rate
FROM practice_questions pq
LEFT JOIN user_progress up ON pq.id = up.question_id
GROUP BY pq.id, pq.skill_name, pq.level;

-- STEP 7: Test the views work
SELECT 'Testing views...' as status;

-- Test user performance view
SELECT COUNT(*) as total_users FROM admin_user_performance;

-- Test question analytics view  
SELECT COUNT(*) as total_questions FROM admin_question_analytics;

-- Show sample data
SELECT 'Sample user data:' as info;
SELECT * FROM admin_user_performance LIMIT 3;

SELECT 'Sample question data:' as info;
SELECT * FROM admin_question_analytics LIMIT 3;

SELECT '✅ FIXED! The UUID type mismatch error should be resolved.' as result;