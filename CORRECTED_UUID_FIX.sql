-- ============================================================================
-- CORRECTED UUID TYPE MISMATCH FIX
-- ============================================================================
-- This fixes the UUID type issue AND uses correct column names

-- STEP 1: Drop problematic views first
DROP VIEW IF EXISTS admin_user_performance CASCADE;
DROP VIEW IF EXISTS admin_question_analytics CASCADE;

-- STEP 2: Handle user_profiles table - recreate with correct UUID type
DROP TABLE IF EXISTS user_profiles CASCADE;

CREATE TABLE user_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    display_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- STEP 3: Enable RLS and create policies
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own profile" ON user_profiles
    FOR ALL USING (auth.uid()::UUID = user_id::UUID);

-- STEP 4: Create a simple admin view that works with existing tables
-- Let's use the actual column names from user_progress table
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id::UUID as user_id,
    u.email,
    COALESCE(up.display_name, 'Anonymous') as display_name,
    
    -- MCQ Performance - using correct column names
    COUNT(DISTINCT prog.id) as questions_attempted,
    ROUND(AVG(CASE WHEN prog.is_correct THEN 100.0 ELSE 0.0 END), 2) as avg_score,
    
    -- Activity
    MAX(prog.created_at) as last_activity
    
FROM auth.users u
LEFT JOIN user_profiles up ON u.id::UUID = up.user_id::UUID
LEFT JOIN user_progress prog ON u.id::UUID = prog.user_id::UUID
GROUP BY u.id, u.email, up.display_name;

-- STEP 5: Create question analytics view with correct column references
CREATE OR REPLACE VIEW admin_question_analytics AS
SELECT 
    'mcq' as question_type,
    pq.skill_name,
    pq.level,
    pq.id as question_id,
    COUNT(prog.user_id) as total_attempts,
    ROUND(AVG(CASE WHEN prog.is_correct THEN 100.0 ELSE 0.0 END), 2) as avg_score,
    COUNT(CASE WHEN prog.is_correct THEN 1 END) as correct_answers,
    ROUND(
        CASE 
            WHEN COUNT(prog.user_id) > 0 
            THEN COUNT(CASE WHEN prog.is_correct THEN 1 END) * 100.0 / COUNT(prog.user_id)
            ELSE 0 
        END, 2
    ) as success_rate
FROM practice_questions pq
LEFT JOIN user_progress prog ON pq.id::UUID = prog.question_id::UUID
GROUP BY pq.id, pq.skill_name, pq.level;

-- STEP 6: Test the views
SELECT 'Testing admin_user_performance view...' as test;
SELECT COUNT(*) as user_count FROM admin_user_performance;

SELECT 'Testing admin_question_analytics view...' as test;
SELECT COUNT(*) as question_count FROM admin_question_analytics;

-- STEP 7: Show sample data to verify it works
SELECT 'Sample user performance data:' as info;
SELECT * FROM admin_user_performance LIMIT 3;

SELECT 'Sample question analytics data:' as info;
SELECT * FROM admin_question_analytics LIMIT 3;

SELECT '✅ CORRECTED UUID FIX COMPLETE!' as result;
SELECT 'Views should now work with correct column names and UUID types.' as info;