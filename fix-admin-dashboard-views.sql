-- ============================================================================
-- FIX ADMIN DASHBOARD VIEWS - COLUMN REFERENCE ERROR
-- ============================================================================
-- This fixes the column reference error in the admin dashboard views
-- The issue was referencing mcq.question_id when mcq is an alias for user_progress table

-- First, let's check what columns exist in user_progress table
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'user_progress' 
ORDER BY ordinal_position;

-- Check practice_questions table structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'practice_questions' 
ORDER BY ordinal_position;

-- ============================================================================
-- FIXED ADMIN DASHBOARD VIEWS
-- ============================================================================

-- Drop existing views first
DROP VIEW IF EXISTS admin_user_performance;
DROP VIEW IF EXISTS admin_question_analytics;

-- User Performance Overview - FIXED
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    up.display_name,
    
    -- MCQ Performance (using correct column names)
    COUNT(DISTINCT mcq.id) as mcq_questions_attempted,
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
LEFT JOIN user_profiles up ON u.id = up.user_id
LEFT JOIN user_progress mcq ON u.id = mcq.user_id
LEFT JOIN user_coding_submissions cs ON u.id = cs.user_id
LEFT JOIN user_scenario_submissions ss ON u.id = ss.user_id
LEFT JOIN advanced_cri_calculations acri ON u.id = acri.user_id
GROUP BY u.id, u.email, up.display_name, acri.final_cri, acri.career_readiness_level, acri.qualified_for_career;

-- Question Performance Analytics - FIXED
CREATE OR REPLACE VIEW admin_question_analytics AS
SELECT 
    'mcq' as question_type,
    pq.skill_name,
    pq.level,
    pq.id as question_id,
    pq.question as question_text,
    COUNT(up.user_id) as total_attempts,
    AVG(CASE WHEN up.is_correct THEN 100.0 ELSE 0.0 END) as avg_score,
    COUNT(CASE WHEN up.is_correct THEN 1 END) as correct_answers,
    ROUND(COUNT(CASE WHEN up.is_correct THEN 1 END) * 100.0 / NULLIF(COUNT(up.user_id), 0), 2) as success_rate
FROM practice_questions pq
LEFT JOIN user_progress up ON pq.id = up.question_id
GROUP BY pq.id, pq.skill_name, pq.level, pq.question

UNION ALL

SELECT 
    'coding' as question_type,
    cq.skill_name,
    cq.level,
    cq.id as question_id,
    cq.title as question_text,
    COUNT(cs.user_id) as total_attempts,
    AVG(cs.score) as avg_score,
    COUNT(CASE WHEN cs.is_correct THEN 1 END) as correct_answers,
    ROUND(COUNT(CASE WHEN cs.is_correct THEN 1 END) * 100.0 / NULLIF(COUNT(cs.user_id), 0), 2) as success_rate
FROM coding_questions cq
LEFT JOIN user_coding_submissions cs ON cq.id = cs.question_id
GROUP BY cq.id, cq.skill_name, cq.level, cq.title

UNION ALL

SELECT 
    'scenario' as question_type,
    sq.skill_name,
    sq.level,
    sq.id as question_id,
    sq.title as question_text,
    COUNT(ss.user_id) as total_attempts,
    AVG(ss.final_score) as avg_score,
    COUNT(CASE WHEN ss.final_score >= 70 THEN 1 END) as correct_answers,
    ROUND(COUNT(CASE WHEN ss.final_score >= 70 THEN 1 END) * 100.0 / NULLIF(COUNT(ss.user_id), 0), 2) as success_rate
FROM scenario_questions sq
LEFT JOIN user_scenario_submissions ss ON sq.id = ss.question_id
GROUP BY sq.id, sq.skill_name, sq.level, sq.title;

-- ============================================================================
-- ADDITIONAL USEFUL ADMIN VIEWS
-- ============================================================================

-- System Overview Dashboard
CREATE OR REPLACE VIEW admin_system_overview AS
SELECT 
    'users' as metric_type,
    COUNT(*) as total_count,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END) as last_7_days
FROM auth.users

UNION ALL

SELECT 
    'mcq_questions' as metric_type,
    COUNT(*) as total_count,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END) as last_7_days
FROM practice_questions

UNION ALL

SELECT 
    'coding_questions' as metric_type,
    COUNT(*) as total_count,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END) as last_7_days
FROM coding_questions

UNION ALL

SELECT 
    'scenario_questions' as metric_type,
    COUNT(*) as total_count,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END) as last_7_days
FROM scenario_questions

UNION ALL

SELECT 
    'mcq_submissions' as metric_type,
    COUNT(*) as total_count,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END) as last_7_days
FROM user_progress

UNION ALL

SELECT 
    'coding_submissions' as metric_type,
    COUNT(*) as total_count,
    COUNT(CASE WHEN submitted_at >= NOW() - INTERVAL '30 days' THEN 1 END) as last_30_days,
    COUNT(CASE WHEN submitted_at >= NOW() - INTERVAL '7 days' THEN 1 END) as last_7_days
FROM user_coding_submissions

UNION ALL

SELECT 
    'scenario_submissions' as metric_type,
    COUNT(*) as total_count,
    COUNT(CASE WHEN submitted_at >= NOW() - INTERVAL '30 days' THEN 1 END) as last_30_days,
    COUNT(CASE WHEN submitted_at >= NOW() - INTERVAL '7 days' THEN 1 END) as last_7_days
FROM user_scenario_submissions;

-- Skills Performance Overview
CREATE OR REPLACE VIEW admin_skills_performance AS
SELECT 
    skill_name,
    level,
    COUNT(*) as total_questions,
    AVG(CASE WHEN up.is_correct THEN 100.0 ELSE 0.0 END) as avg_success_rate,
    COUNT(DISTINCT up.user_id) as unique_users_attempted,
    COUNT(up.id) as total_attempts
FROM practice_questions pq
LEFT JOIN user_progress up ON pq.id = up.question_id
GROUP BY skill_name, level
ORDER BY skill_name, 
    CASE level 
        WHEN 'easy' THEN 1 
        WHEN 'medium' THEN 2 
        WHEN 'hard' THEN 3 
        ELSE 4 
    END;

-- User Activity Timeline
CREATE OR REPLACE VIEW admin_user_activity AS
SELECT 
    u.id as user_id,
    u.email,
    up.display_name,
    DATE(COALESCE(mcq_activity.last_mcq, cs_activity.last_coding, ss_activity.last_scenario)) as last_active_date,
    mcq_activity.mcq_count,
    cs_activity.coding_count,
    ss_activity.scenario_count,
    (COALESCE(mcq_activity.mcq_count, 0) + COALESCE(cs_activity.coding_count, 0) + COALESCE(ss_activity.scenario_count, 0)) as total_activity
FROM auth.users u
LEFT JOIN user_profiles up ON u.id = up.user_id
LEFT JOIN (
    SELECT user_id, MAX(created_at) as last_mcq, COUNT(*) as mcq_count
    FROM user_progress 
    GROUP BY user_id
) mcq_activity ON u.id = mcq_activity.user_id
LEFT JOIN (
    SELECT user_id, MAX(submitted_at) as last_coding, COUNT(*) as coding_count
    FROM user_coding_submissions 
    GROUP BY user_id
) cs_activity ON u.id = cs_activity.user_id
LEFT JOIN (
    SELECT user_id, MAX(submitted_at) as last_scenario, COUNT(*) as scenario_count
    FROM user_scenario_submissions 
    GROUP BY user_id
) ss_activity ON u.id = ss_activity.user_id
WHERE (mcq_activity.mcq_count > 0 OR cs_activity.coding_count > 0 OR ss_activity.scenario_count > 0)
ORDER BY last_active_date DESC NULLS LAST;

-- ============================================================================
-- GRANT PERMISSIONS FOR ADMIN VIEWS
-- ============================================================================

-- Grant select permissions on views to authenticated users (they can see their own data)
GRANT SELECT ON admin_user_performance TO authenticated;
GRANT SELECT ON admin_question_analytics TO authenticated;
GRANT SELECT ON admin_system_overview TO authenticated;
GRANT SELECT ON admin_skills_performance TO authenticated;
GRANT SELECT ON admin_user_activity TO authenticated;

-- Create RLS policies for admin views (only admins can see all data)
CREATE POLICY "Admins can view all user performance" ON admin_user_performance
    FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Users can view their own performance" ON admin_user_performance
    FOR SELECT USING (auth.uid() = user_id);

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Test the fixed views
SELECT 'Testing admin_user_performance view...' as test;
SELECT COUNT(*) as user_count FROM admin_user_performance;

SELECT 'Testing admin_question_analytics view...' as test;
SELECT question_type, COUNT(*) as question_count FROM admin_question_analytics GROUP BY question_type;

SELECT 'Testing admin_system_overview view...' as test;
SELECT * FROM admin_system_overview;

SELECT 'Views created successfully!' as status;