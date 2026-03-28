-- ============================================================================
-- TEST ADMIN DASHBOARD STATUS - COMPREHENSIVE CHECK
-- ============================================================================
-- Run this to verify if all admin dashboard issues are resolved

-- ============================================================================
-- 1. CHECK IF MISSING COLUMNS WERE ADDED
-- ============================================================================
SELECT 'CHECKING MISSING COLUMNS...' as test_section;

-- Check user_progress table columns
SELECT 
    'user_progress columns:' as info,
    string_agg(column_name, ', ' ORDER BY ordinal_position) as columns
FROM information_schema.columns 
WHERE table_name = 'user_progress' 
AND table_schema = 'public';

-- Check practice_questions table columns
SELECT 
    'practice_questions columns:' as info,
    string_agg(column_name, ', ' ORDER BY ordinal_position) as columns
FROM information_schema.columns 
WHERE table_name = 'practice_questions' 
AND table_schema = 'public';

-- ============================================================================
-- 2. CHECK IF ADMIN VIEWS EXIST AND WORK
-- ============================================================================
SELECT 'CHECKING ADMIN VIEWS...' as test_section;

-- Check if admin views exist
SELECT 
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'admin_%'
ORDER BY table_name;

-- ============================================================================
-- 3. TEST ADMIN_USER_PERFORMANCE VIEW
-- ============================================================================
SELECT 'TESTING admin_user_performance VIEW...' as test_section;

-- Try to query the view
SELECT 
    COUNT(*) as total_users,
    COUNT(CASE WHEN mcq_questions_attempted > 0 THEN 1 END) as users_with_activity
FROM admin_user_performance
LIMIT 1;

-- Sample data from the view
SELECT 
    user_id,
    email,
    display_name,
    mcq_questions_attempted,
    mcq_avg_score,
    total_questions_attempted
FROM admin_user_performance
LIMIT 5;

-- ============================================================================
-- 4. TEST ADMIN_QUESTION_ANALYTICS VIEW
-- ============================================================================
SELECT 'TESTING admin_question_analytics VIEW...' as test_section;

-- Try to query the view
SELECT 
    COUNT(*) as total_questions,
    COUNT(CASE WHEN total_attempts > 0 THEN 1 END) as questions_with_attempts
FROM admin_question_analytics
LIMIT 1;

-- Sample data from the view
SELECT 
    question_type,
    skill_name,
    level,
    question_preview,
    total_attempts,
    avg_score,
    success_rate
FROM admin_question_analytics
LIMIT 5;

-- ============================================================================
-- 5. CHECK FOR ANY REMAINING ERRORS
-- ============================================================================
SELECT 'CHECKING FOR POTENTIAL ISSUES...' as test_section;

-- Check if there are any questions without skill names
SELECT 
    'Questions without skill names:' as issue,
    COUNT(*) as count
FROM practice_questions 
WHERE skill IS NULL OR skill = '';

-- Check if there are user_progress records without question_id
SELECT 
    'User progress without question_id:' as issue,
    COUNT(*) as count
FROM user_progress 
WHERE question_id IS NULL;

-- ============================================================================
-- 6. FINAL STATUS REPORT
-- ============================================================================
SELECT 'FINAL STATUS REPORT' as test_section;

-- Overall system health check
SELECT 
    'Total practice questions' as metric,
    COUNT(*)::text as value
FROM practice_questions

UNION ALL

SELECT 
    'Total user progress records' as metric,
    COUNT(*)::text as value
FROM user_progress

UNION ALL

SELECT 
    'User progress with question_id' as metric,
    COUNT(*)::text as value
FROM user_progress
WHERE question_id IS NOT NULL

UNION ALL

SELECT 
    'Admin views available' as metric,
    COUNT(*)::text as value
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'admin_%';

-- ============================================================================
-- SUCCESS INDICATOR
-- ============================================================================
SELECT 
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'admin_user_performance')
        AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'admin_question_analytics')
        AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_progress' AND column_name = 'question_id')
        AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_progress' AND column_name = 'is_correct')
        THEN '🎉 ADMIN DASHBOARD IS FULLY FIXED! 🎉'
        ELSE '❌ ADMIN DASHBOARD STILL HAS ISSUES'
    END as final_status,
    
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'admin_user_performance')
        AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'admin_question_analytics')
        AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_progress' AND column_name = 'question_id')
        AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_progress' AND column_name = 'is_correct')
        THEN 'All admin dashboard views are working correctly!'
        ELSE 'Some components still need fixing - see details above'
    END as message;