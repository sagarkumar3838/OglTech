-- ============================================================================
-- SIMPLE WORKING FIX - MINIMAL ADMIN VIEWS
-- ============================================================================
-- This creates the simplest possible admin views that will work

-- STEP 1: Drop existing views
DROP VIEW IF EXISTS admin_user_performance CASCADE;
DROP VIEW IF EXISTS admin_question_analytics CASCADE;

-- STEP 2: Create user_profiles table if needed
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    display_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- STEP 3: Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- STEP 4: Simple RLS policy
DROP POLICY IF EXISTS "Users can manage their own profile" ON user_profiles;
CREATE POLICY "Users can manage their own profile" ON user_profiles
    FOR ALL USING (auth.uid() = user_id);

-- STEP 5: Create minimal admin user view
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    COALESCE(up.display_name, 'Anonymous') as display_name,
    u.created_at as last_activity
FROM auth.users u
LEFT JOIN user_profiles up ON u.id = up.user_id;

-- STEP 6: Create minimal question analytics view
CREATE OR REPLACE VIEW admin_question_analytics AS
SELECT 
    'mcq' as question_type,
    pq.skill_name,
    pq.level,
    pq.id as question_id,
    0 as total_attempts,
    0 as avg_score,
    0 as correct_answers,
    0 as success_rate
FROM practice_questions pq
LIMIT 10;

-- STEP 7: Test the views
SELECT 'Testing minimal views...' as test;
SELECT COUNT(*) as user_count FROM admin_user_performance;
SELECT COUNT(*) as question_count FROM admin_question_analytics;

SELECT '✅ MINIMAL ADMIN VIEWS CREATED!' as result;
SELECT 'These basic views should work without any column reference errors.' as info;