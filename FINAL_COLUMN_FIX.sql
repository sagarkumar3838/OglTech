-- ============================================================================
-- FINAL COLUMN FIX - DISCOVER AND FIX ALL COLUMN ISSUES
-- ============================================================================

-- Drop all problematic views first
DROP VIEW IF EXISTS admin_user_performance CASCADE;
DROP VIEW IF EXISTS admin_question_analytics CASCADE;
DROP VIEW IF EXISTS admin_system_overview CASCADE;

-- ============================================================================
-- STEP 1: DISCOVER ACTUAL TABLE STRUCTURES
-- ============================================================================

SELECT 'USER_PROGRESS TABLE STRUCTURE:' as info;
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'user_progress' 
ORDER BY ordinal_position;

SELECT 'PRACTICE_QUESTIONS TABLE STRUCTURE:' as info;
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'practice_questions' 
ORDER BY ordinal_position;

-- ============================================================================
-- STEP 2: SAFE ADMIN VIEWS (NO COLUMN ASSUMPTIONS)
-- ============================================================================

-- User Performance Overview (ultra-safe version)
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    COALESCE(up.display_name, u.email) as display_name,
    COALESCE(mcq_stats.total_submissions, 0) as mcq_questions_attempted,
    0 as mcq_avg_score, -- Placeholder
    0 as coding_questions_attempted,
    0 as coding_avg_score,
    0 as scenario_questions_attempted,
    0 as scenario_avg_score,
    0 as final_cri,
    'Not Assessed' as career_readiness_level,
    false as qualified_for_career,
    COALESCE(mcq_stats.last_activity, '1970-01-01'::timestamp) as last_activity,
    COALESCE(mcq_stats.total_submissions, 0) as total_questions_attempted
FROM auth.users u
LEFT JOIN user_profiles up ON u.id = up.user_id
LEFT JOIN (
    SELECT 
        user_id,
        COUNT(*) as total_submissions,
        MAX(created_at) as last_activity
    FROM user_progress 
    GROUP BY user_id
) mcq_stats ON u.id = mcq_stats.user_id;

-- Question Analytics (ultra-safe version - just count questions)
CREATE OR REPLACE VIEW admin_question_analytics AS
SELECT 
    'mcq' as question_type,
    pq.skill_name,
    pq.level,
    pq.id as question_id,
    LEFT(pq.question, 100) as question_preview,
    0 as total_attempts, -- Placeholder until we know how to join
    0 as avg_score,
    0 as correct_answers,
    0 as success_rate,
    pq.created_at
FROM practice_questions pq;

-- System Overview (safe version)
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
    'User Progress Records' as metric_name,
    COUNT(*)::TEXT as current_value,
    '0' as last_30_days,
    '0' as last_7_days,
    'activity' as category
FROM user_progress;

-- ============================================================================
-- STEP 3: TEST THE SAFE VIEWS
-- ============================================================================

SELECT 'Testing admin_user_performance view...' as test_name;
SELECT COUNT(*) as user_count FROM admin_user_performance LIMIT 5;

SELECT 'Testing admin_question_analytics view...' as test_name;
SELECT COUNT(*) as question_count FROM admin_question_analytics LIMIT 5;

SELECT 'Testing admin_system_overview view...' as test_name;
SELECT * FROM admin_system_overview;

-- ============================================================================
-- STEP 4: SAMPLE DATA FROM TABLES
-- ============================================================================

SELECT 'SAMPLE USER_PROGRESS DATA (first 3 rows):' as info;
SELECT * FROM user_progress LIMIT 3;

SELECT 'SAMPLE PRACTICE_QUESTIONS DATA (first 3 rows):' as info;
SELECT * FROM practice_questions LIMIT 3;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
SELECT 
    '✅ SAFE VIEWS CREATED!' as status,
    'Check the table structures and sample data above.' as message,
    'Now we can see what columns actually exist and fix the joins.' as next_step;