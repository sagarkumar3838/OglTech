-- STEP 6: Test CRI System Setup
-- Run this to verify everything is working correctly

-- Test 1: Check if all tables exist
SELECT 
    'Tables Check' as test_name,
    CASE 
        WHEN COUNT(*) = 4 THEN 'PASS - All 4 CRI tables exist'
        ELSE 'FAIL - Missing tables: ' || (4 - COUNT(*))::text
    END as result
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('user_assessments', 'user_cri_metrics', 'cri_calculation_history', 'assessment_configurations');

-- Test 2: Check if assessment configurations were inserted
SELECT 
    'Configurations Check' as test_name,
    CASE 
        WHEN COUNT(*) > 0 THEN 'PASS - ' || COUNT(*)::text || ' assessment configurations found'
        ELSE 'FAIL - No assessment configurations found'
    END as result
FROM assessment_configurations;

-- Test 3: Check if admin view exists and is accessible
SELECT 
    'Admin View Check' as test_name,
    CASE 
        WHEN COUNT(*) >= 0 THEN 'PASS - Admin dashboard view is accessible'
        ELSE 'FAIL - Admin dashboard view not accessible'
    END as result
FROM admin_cri_dashboard;

-- Test 4: Check if helper function exists
SELECT 
    'Helper Function Check' as test_name,
    CASE 
        WHEN COUNT(*) > 0 THEN 'PASS - add_sample_cri_data_for_user function exists'
        ELSE 'FAIL - Helper function not found'
    END as result
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name = 'add_sample_cri_data_for_user';

-- Test 5: Show available assessment configurations
SELECT 
    'Available Configurations' as info,
    assessment_type,
    skill,
    level,
    total_questions,
    time_limit
FROM assessment_configurations 
ORDER BY assessment_type, skill, level;

-- Instructions for adding sample data
SELECT 
    'Next Steps' as info,
    'To add sample data, find a real user ID and run: SELECT add_sample_cri_data_for_user(''YOUR_USER_ID'');' as instruction;

-- Show how to find real user IDs
SELECT 
    'Find Real Users' as info,
    'Run this query to find real user IDs: SELECT id, email FROM auth.users LIMIT 5;' as instruction;