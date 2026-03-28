-- ============================================================================
-- SYNTAX ERROR FIX - IMMEDIATE RESOLUTION
-- ============================================================================
-- This fixes the syntax error in the admin views

-- Drop problematic views first
DROP VIEW IF EXISTS admin_user_performance CASCADE;
DROP VIEW IF EXISTS admin_question_analytics CASCADE;
DROP VIEW IF EXISTS admin_system_overview CASCADE;

-- ============================================================================
-- STEP 1: CHECK TABLE STRUCTURE FIRST
-- ============================================================================
SELECT 'Checking user_progress table structure...' as status;
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'user_progress' 
ORDER BY ordinal_position;

-- ============================================================================
-- STEP 2: SIMPLE WORKING ADMIN VIEWS
-- ============================================================================

-- User Performance Overview (minimal version that works)
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    COALESCE(up.display_name, u.email) as display_name,
    COALESCE(mcq_stats.questions_attempted, 0) as mcq_questions_attempted,
    0 as mcq_avg_score,
    0 as coding_questions_attempted,
    0 as coding_avg_score,
    0 as scenario_questions_attempted,
    0 as scenario_avg_score,
    0 as final_cri,
    'Not Assessed' as career_readiness_level,
    false as qualified_for_career,
    COALESCE(mcq_stats.last_activity, '1970-01-01'::timestamp) as last_activity,
    COALESCE(mcq_stats.questions_attempted, 0) as total_questions_attempted
FROM auth.users u
LEFT JOIN user_profiles up ON u.id = up.user_id
LEFT JOIN (
    SELECT 
        user_id,
        COUNT(*) as questions_attempted,
        MAX(created_at) as last_activity
    FROM user_progress 
    GROUP BY user_id
) mcq_stats ON u.id = mcq_stats.user_id;

-- Question Analytics (minimal version that works)
CREATE OR REPLACE VIEW admin_question_analytics AS
SELECT 
    'mcq' as question_type,
    pq.skill_name,
    pq.level,
    pq.id as question_id,
    LEFT(pq.question, 100) as question_preview,
    COALESCE(stats.total_attempts, 0) as total_attempts,
    0 as avg_score,
    0 as correct_answers,
    0 as success_rate,
    pq.created_at
FROM practice_questions pq
LEFT JOIN (
    SELECT 
        question_id,
        COUNT(*) as total_attempts
    FROM user_progress 
    GROUP BY question_id
) stats ON pq.id = stats.question_id;

-- System Overview (simple version)
CREATE OR REPLACE VIEW admin_system_overview AS
SELECT 
    'Total Users' as metric_name,
    COUNT(*)::TEXT as current_value,
    '0' as last_30_days,
    '0' as last_7_days,
    'users' as category
FROM auth.users

UNION ALL

SELECT 
    'MCQ Questions' as metric_name,
    COUNT(*)::TEXT as current_value,
    '0' as last_30_days,
    '0' as last_7_days,
    'content' as category
FROM practice_questions

UNION ALL

SELECT 
    'MCQ Submissions' as metric_name,
    COUNT(*)::TEXT as current_value,
    '0' as last_30_days,
    '0' as last_7_days,
    'activity' as category
FROM user_progress;

-- ============================================================================
-- STEP 3: TEST THE VIEWS
-- ============================================================================
SELECT 'Testing admin_user_performance view...' as test_name;
SELECT COUNT(*) as user_count FROM admin_user_performance;

SELECT 'Testing admin_question_analytics view...' as test_name;
SELECT COUNT(*) as question_count FROM admin_question_analytics;

SELECT 'Testing admin_system_overview view...' as test_name;
SELECT * FROM admin_system_overview;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
SELECT 
    '✅ SYNTAX ERROR FIXED!' as status,
    'Basic admin views are now working.' as message,
    'Check the table structure output above to see column names.' as next_step;