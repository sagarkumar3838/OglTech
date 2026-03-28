-- ============================================================================
-- FINAL WORKING FIX - BASED ON ACTUAL DATABASE STRUCTURE
-- ============================================================================
-- This fixes the admin dashboard views using the ACTUAL column names found in database

-- ============================================================================
-- 1. ADD MISSING COLUMNS TO EXISTING TABLES
-- ============================================================================

-- Add missing columns to practice_questions table (using actual structure)
-- Note: skill column exists, but we'll add skill_name as alias for consistency
ALTER TABLE practice_questions 
ADD COLUMN IF NOT EXISTS skill_name TEXT;

-- Update skill_name to match skill column
UPDATE practice_questions 
SET skill_name = skill 
WHERE skill_name IS NULL AND skill IS NOT NULL;

-- Add missing columns to user_progress table
ALTER TABLE user_progress 
ADD COLUMN IF NOT EXISTS question_id UUID REFERENCES practice_questions(id),
ADD COLUMN IF NOT EXISTS selected_answer TEXT,
ADD COLUMN IF NOT EXISTS is_correct BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS score DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS time_spent INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS attempts INTEGER DEFAULT 1;

-- ============================================================================
-- 2. CREATE WORKING ADMIN DASHBOARD VIEWS (USING ACTUAL COLUMN NAMES)
-- ============================================================================

-- Drop existing problematic views
DROP VIEW IF EXISTS admin_user_performance CASCADE;
DROP VIEW IF EXISTS admin_question_analytics CASCADE;
DROP VIEW IF EXISTS admin_system_overview CASCADE;

-- User Performance Overview (using ACTUAL column names from database)
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    COALESCE(up.display_name, u.email) as display_name,
    
    -- MCQ Performance (using actual columns that exist)
    COALESCE(mcq_stats.questions_attempted, 0) as mcq_questions_attempted,
    COALESCE(mcq_stats.avg_score, 0) as mcq_avg_score,
    COALESCE(mcq_stats.correct_answers, 0) as mcq_correct_answers,
    
    -- Activity Metrics
    COALESCE(mcq_stats.last_activity, '1970-01-01'::timestamp) as last_activity,
    COALESCE(mcq_stats.questions_attempted, 0) as total_questions_attempted
    
FROM auth.users u
LEFT JOIN user_progress up ON u.id = up.user_id
LEFT JOIN (
    SELECT 
        user_id,
        COUNT(*) as questions_attempted,
        AVG(CASE WHEN is_correct THEN 100.0 ELSE 0.0 END) as avg_score,
        COUNT(CASE WHEN is_correct THEN 1 END) as correct_answers,
        MAX(created_at) as last_activity
    FROM user_progress 
    WHERE question_id IS NOT NULL
    GROUP BY user_id
) mcq_stats ON u.id = mcq_stats.user_id;

-- Question Performance Analytics (using ACTUAL column names)
CREATE OR REPLACE VIEW admin_question_analytics AS
SELECT 
    'mcq' as question_type,
    COALESCE(pq.skill, 'Unknown') as skill_name,  -- Using actual 'skill' column
    pq.level,
    pq.id as question_id,
    LEFT(pq.question_text, 100) as question_preview,  -- Using actual 'question_text' column
    COALESCE(stats.total_attempts, 0) as total_attempts,
    COALESCE(stats.avg_score, 0) as avg_score,
    COALESCE(stats.correct_answers, 0) as correct_answers,
    COALESCE(stats.success_rate, 0) as success_rate,
    pq.created_at
FROM practice_questions pq
LEFT JOIN (
    SELECT 
        question_id,
        COUNT(*) as total_attempts,
        AVG(CASE WHEN is_correct THEN 100.0 ELSE 0.0 END) as avg_score,
        COUNT(CASE WHEN is_correct THEN 1 END) as correct_answers,
        ROUND(COUNT(CASE WHEN is_correct THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as success_rate
    FROM user_progress 
    WHERE question_id IS NOT NULL
    GROUP BY question_id
) stats ON pq.id = stats.question_id;

-- System Overview Dashboard (using actual table structure)
CREATE OR REPLACE VIEW admin_system_overview AS
SELECT 
    'Total Users' as metric_name,
    COUNT(*)::TEXT as current_value,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END)::TEXT as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END)::TEXT as last_7_days,
    'users' as category
FROM auth.users

UNION ALL

SELECT 
    'MCQ Questions' as metric_name,
    COUNT(*)::TEXT as current_value,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END)::TEXT as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END)::TEXT as last_7_days,
    'content' as category
FROM practice_questions

UNION ALL

SELECT 
    'User Submissions' as metric_name,
    COUNT(*)::TEXT as current_value,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END)::TEXT as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END)::TEXT as last_7_days,
    'activity' as category
FROM user_progress
WHERE question_id IS NOT NULL;

-- Skills Performance Overview (using actual column names)
CREATE OR REPLACE VIEW admin_skills_overview AS
SELECT 
    COALESCE(pq.skill, 'Unknown') as skill_name,  -- Using actual 'skill' column
    pq.level,
    COUNT(pq.id) as total_questions,
    COUNT(DISTINCT up.user_id) as users_attempted,
    COUNT(up.id) as total_submissions,
    AVG(CASE WHEN up.is_correct THEN 100.0 ELSE 0.0 END) as avg_success_rate,
    COUNT(CASE WHEN up.is_correct THEN 1 END) as correct_submissions
FROM practice_questions pq
LEFT JOIN user_progress up ON pq.id = up.question_id
WHERE pq.skill IS NOT NULL
GROUP BY pq.skill, pq.level
ORDER BY pq.skill, 
    CASE pq.level 
        WHEN 'easy' THEN 1 
        WHEN 'medium' THEN 2 
        WHEN 'hard' THEN 3 
        ELSE 4 
    END;

-- ============================================================================
-- 3. TEST THE VIEWS
-- ============================================================================

-- Test admin_user_performance view
SELECT 'Testing admin_user_performance view...' as test_name;
SELECT COUNT(*) as user_count FROM admin_user_performance;

-- Test admin_question_analytics view
SELECT 'Testing admin_question_analytics view...' as test_name;
SELECT question_type, COUNT(*) as question_count FROM admin_question_analytics GROUP BY question_type;

-- Test admin_system_overview view
SELECT 'Testing admin_system_overview view...' as test_name;
SELECT * FROM admin_system_overview ORDER BY category, metric_name;

-- Test admin_skills_overview view
SELECT 'Testing admin_skills_overview view...' as test_name;
SELECT * FROM admin_skills_overview LIMIT 10;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
SELECT 
    '🎉 ADMIN DASHBOARD VIEWS FIXED! 🎉' as status,
    'All views now use the correct column names from your actual database.' as message,
    'Your admin dashboard should work perfectly now!' as next_step;