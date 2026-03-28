-- ============================================================================
-- DISCOVER REAL COLUMNS - NO MORE ASSUMPTIONS!
-- ============================================================================
-- This will show us exactly what columns exist in each table

-- Drop any existing problematic views first
DROP VIEW IF EXISTS admin_user_performance CASCADE;
DROP VIEW IF EXISTS admin_question_analytics CASCADE;
DROP VIEW IF EXISTS admin_system_overview CASCADE;

-- ============================================================================
-- DISCOVER ALL TABLE STRUCTURES
-- ============================================================================

SELECT '=== USER_PROGRESS TABLE COLUMNS ===' as info;
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'user_progress' 
ORDER BY ordinal_position;

SELECT '=== PRACTICE_QUESTIONS TABLE COLUMNS ===' as info;
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'practice_questions' 
ORDER BY ordinal_position;

SELECT '=== USER_PROFILES TABLE COLUMNS ===' as info;
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'user_profiles' 
ORDER BY ordinal_position;

-- ============================================================================
-- SAMPLE DATA FROM EACH TABLE (to understand relationships)
-- ============================================================================

SELECT '=== SAMPLE USER_PROGRESS DATA ===' as info;
SELECT * FROM user_progress LIMIT 3;

SELECT '=== SAMPLE PRACTICE_QUESTIONS DATA ===' as info;
SELECT * FROM practice_questions LIMIT 3;

SELECT '=== SAMPLE USER_PROFILES DATA ===' as info;
SELECT * FROM user_profiles LIMIT 3;

-- ============================================================================
-- COUNT RECORDS IN EACH TABLE
-- ============================================================================

SELECT '=== TABLE RECORD COUNTS ===' as info;
SELECT 
    'user_progress' as table_name,
    COUNT(*) as record_count
FROM user_progress

UNION ALL

SELECT 
    'practice_questions' as table_name,
    COUNT(*) as record_count
FROM practice_questions

UNION ALL

SELECT 
    'user_profiles' as table_name,
    COUNT(*) as record_count
FROM user_profiles;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
SELECT 
    '✅ TABLE DISCOVERY COMPLETE!' as status,
    'Now we can see the real column names and create proper views.' as message;