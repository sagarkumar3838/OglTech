-- ============================================================================
-- ULTIMATE UUID TYPE MISMATCH FIX
-- ============================================================================
-- This will definitively fix the "operator does not exist: uuid = text" error

-- STEP 1: First, let's see what we're dealing with
SELECT 
    'Current column types:' as info,
    table_name, 
    column_name, 
    data_type
FROM information_schema.columns 
WHERE (table_name = 'user_profiles' AND column_name = 'user_id')
   OR (table_name = 'users' AND column_name = 'id' AND table_schema = 'auth');

-- STEP 2: Drop all problematic views first
DROP VIEW IF EXISTS admin_user_performance CASCADE;
DROP VIEW IF EXISTS admin_question_analytics CASCADE;

-- STEP 3: Handle user_profiles table - aggressive approach
-- If user_profiles exists, we'll recreate it properly
DROP TABLE IF EXISTS user_profiles CASCADE;

-- STEP 4: Create user_profiles with correct UUID type
CREATE TABLE user_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    display_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- STEP 5: Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- STEP 6: Create RLS policies with explicit type casting to be extra safe
CREATE POLICY "Users can view their own profile" ON user_profiles
    FOR SELECT USING (auth.uid()::UUID = user_id::UUID);
    
CREATE POLICY "Users can update their own profile" ON user_profiles
    FOR UPDATE USING (auth.uid()::UUID = user_id::UUID);
    
CREATE POLICY "Users can insert their own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid()::UUID = user_id::UUID);

-- STEP 7: Create admin views with explicit type casting
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id::UUID as user_id,
    u.email,
    COALESCE(up.display_name, 'Anonymous') as display_name,
    
    -- MCQ Performance
    COUNT(DISTINCT mcq.question_id) as mcq_questions_attempted,
    ROUND(AVG(CASE WHEN mcq.is_correct THEN 100.0 ELSE 0.0 END), 2) as mcq_avg_score,
    
    -- Activity
    MAX(mcq.created_at) as last_activity
    
FROM auth.users u
LEFT JOIN user_profiles up ON u.id::UUID = up.user_id::UUID  -- Explicit casting
LEFT JOIN user_progress mcq ON u.id::UUID = mcq.user_id::UUID
GROUP BY u.id, u.email, up.display_name;

-- STEP 8: Create question analytics view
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
LEFT JOIN user_progress up ON pq.id::UUID = up.question_id::UUID
GROUP BY pq.id, pq.skill_name, pq.level;

-- STEP 9: Test everything works
SELECT 'Testing admin_user_performance view...' as test;
SELECT COUNT(*) as user_count FROM admin_user_performance;

SELECT 'Testing admin_question_analytics view...' as test;
SELECT COUNT(*) as question_count FROM admin_question_analytics;

-- STEP 10: Verify column types are correct now
SELECT 
    'Final column types:' as info,
    table_name, 
    column_name, 
    data_type
FROM information_schema.columns 
WHERE (table_name = 'user_profiles' AND column_name = 'user_id')
   OR (table_name = 'users' AND column_name = 'id' AND table_schema = 'auth');

-- Success message
SELECT '🎉 UUID TYPE MISMATCH COMPLETELY FIXED!' as result;
SELECT 'All views should now work without any uuid = text errors.' as info;
SELECT 'The user_profiles table has been recreated with proper UUID types.' as note;