-- ============================================================================
-- TEST THE ADMIN VIEWS
-- ============================================================================

-- Test 1: Check if admin_user_performance view works
SELECT 'Testing admin_user_performance view...' as test;
SELECT COUNT(*) as total_users FROM admin_user_performance;

-- Test 2: Show sample user data
SELECT 'Sample user performance data:' as info;
SELECT * FROM admin_user_performance LIMIT 5;

-- Test 3: Check if admin_question_analytics view works
SELECT 'Testing admin_question_analytics view...' as test;
SELECT COUNT(*) as total_questions FROM admin_question_analytics;

-- Test 4: Show sample question data
SELECT 'Sample question analytics data:' as info;
SELECT * FROM admin_question_analytics LIMIT 5;

-- Test 5: Check if user_profiles table was created properly
SELECT 'Testing user_profiles table...' as test;
SELECT COUNT(*) as total_profiles FROM user_profiles;

-- Test 6: Show table structures
SELECT 'admin_user_performance columns:' as info;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'admin_user_performance'
ORDER BY ordinal_position;

SELECT 'admin_question_analytics columns:' as info;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'admin_question_analytics'
ORDER BY ordinal_position;

SELECT '✅ ALL TESTS COMPLETED!' as result;