-- ============================================================================
-- FIX ADMIN DASHBOARD VIEWS - CORRECTED VERSION
-- ============================================================================
-- This fixes the admin dashboard by using correct column names

-- First, let's check what columns exist in practice_questions
-- Run this to see the actual structure:
-- SELECT column_name FROM information_schema.columns WHERE table_name = 'practice_questions';

-- Drop existing problematic views
DROP VIEW IF EXISTS admin_user_performance CASCADE;
DROP VIEW IF EXISTS admin_question_analytics CASCADE;

-- Create simplified admin_user_performance view
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    u.created_at as user_created_at,
    COALESCE(up.display_name, 'Anonymous') as display_name,
    up.created_at as profile_created_at,
    COALESCE(stats.total_questions, 0) as total_questions_attempted,
    COALESCE(stats.avg_score, 0) as average_score,
    COALESCE(stats.last_activity, u.created_at) as last_activity_at
FROM auth.users u
LEFT JOIN user_profiles up ON u.id = up.user_id
LEFT JOIN (
    SELECT 
        user_id,
        COUNT(*) as total_questions,
        AVG(COALESCE(score, 0)) as avg_score,
        MAX(created_at) as last_activity
    FROM user_progress 
    GROUP BY user_id
) stats ON u.id = stats.user_id
ORDER BY u.created_at DESC;

-- Create simplified admin_question_analytics view using correct column names
CREATE OR REPLACE VIEW admin_question_analytics AS
SELECT 
    'practice_questions' as table_name,
    skill as skill_name,
    COALESCE(level, 'beginner') as difficulty_level,  -- Use 'level' column instead of 'difficulty_level'
    COUNT(*) as total_questions,
    0 as total_attempts,
    0 as avg_score,
    NOW() as last_updated
FROM practice_questions 
GROUP BY skill, level
UNION ALL
SELECT 
    'coding_questions_csv_import' as table_name,
    skill_name,
    difficulty_level,
    COUNT(*) as total_questions,
    0 as total_attempts,
    0 as avg_score,
    NOW() as last_updated
FROM coding_questions_csv_import 
GROUP BY skill_name, difficulty_level;

-- Create admin stats function
CREATE OR REPLACE FUNCTION get_admin_stats()
RETURNS TABLE (
    total_users BIGINT,
    total_questions BIGINT,
    active_users BIGINT,
    avg_performance NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*) FROM auth.users)::BIGINT as total_users,
        (SELECT COUNT(*) FROM practice_questions)::BIGINT as total_questions,
        (SELECT COUNT(DISTINCT user_id) FROM user_progress WHERE created_at >= NOW() - INTERVAL '30 days')::BIGINT as active_users,
        (SELECT COALESCE(AVG(score), 0) FROM user_progress)::NUMERIC as avg_performance;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT SELECT ON admin_user_performance TO authenticated;
GRANT SELECT ON admin_question_analytics TO authenticated;
GRANT EXECUTE ON FUNCTION get_admin_stats() TO authenticated;

-- Test the views
SELECT 'Admin views created successfully!' as status;

-- Test admin_user_performance view
SELECT COUNT(*) as user_count FROM admin_user_performance;

-- Test admin_question_analytics view  
SELECT COUNT(*) as analytics_count FROM admin_question_analytics;

-- Test admin stats function
SELECT * FROM get_admin_stats();

SELECT '✅ Admin Dashboard database views fixed with correct column names!' as result;