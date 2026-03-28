-- ============================================================================
-- VERIFY CODING SYSTEM SETUP - COMPREHENSIVE DATABASE CHECK
-- ============================================================================
-- This script checks if the production-ready coding system is properly set up

-- STEP 1: Check if all required tables exist
-- ============================================================================

SELECT 
    'TABLE CHECK' as check_type,
    table_name,
    CASE 
        WHEN table_name IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM (
    VALUES 
        ('coding_questions_bank'),
        ('user_coding_assignments'),
        ('coding_submissions'),
        ('ai_evaluation_logs'),
        ('proctoring_events'),
        ('coding_questions_csv_import')
) AS expected_tables(table_name)
LEFT JOIN information_schema.tables t 
    ON t.table_name = expected_tables.table_name 
    AND t.table_schema = 'public'
ORDER BY expected_tables.table_name;

-- STEP 2: Check if all required functions exist
-- ============================================================================

SELECT 
    'FUNCTION CHECK' as check_type,
    routine_name as function_name,
    CASE 
        WHEN routine_name IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM (
    VALUES 
        ('assign_unique_question'),
        ('handle_tab_switch'),
        ('bulk_approve_by_quality'),
        ('get_csv_import_summary'),
        ('update_csv_quality_checks')
) AS expected_functions(routine_name)
LEFT JOIN information_schema.routines r 
    ON r.routine_name = expected_functions.routine_name 
    AND r.routine_schema = 'public'
ORDER BY expected_functions.routine_name;

-- STEP 3: Check if all required views exist
-- ============================================================================

SELECT 
    'VIEW CHECK' as check_type,
    table_name as view_name,
    CASE 
        WHEN table_name IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM (
    VALUES 
        ('coding_question_stats'),
        ('user_coding_progress'),
        ('csv_import_stats'),
        ('csv_questions_ready_to_process')
) AS expected_views(table_name)
LEFT JOIN information_schema.views v 
    ON v.table_name = expected_views.table_name 
    AND v.table_schema = 'public'
ORDER BY expected_views.table_name;

-- STEP 4: Check table structures and key columns
-- ============================================================================

-- Check coding_questions_bank structure
SELECT 
    'CODING_QUESTIONS_BANK COLUMNS' as check_type,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'coding_questions_bank' 
  AND table_schema = 'public'
ORDER BY ordinal_position;

-- Check coding_questions_csv_import structure
SELECT 
    'CSV_IMPORT_TABLE COLUMNS' as check_type,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'coding_questions_csv_import' 
  AND table_schema = 'public'
ORDER BY ordinal_position;

-- STEP 5: Check if sample questions exist
-- ============================================================================

SELECT 
    'SAMPLE QUESTIONS CHECK' as check_type,
    COUNT(*) as total_questions,
    COUNT(CASE WHEN programming_language = 'javascript' THEN 1 END) as javascript_questions,
    COUNT(CASE WHEN programming_language = 'python' THEN 1 END) as python_questions,
    COUNT(CASE WHEN difficulty_level = 'easy' THEN 1 END) as easy_questions,
    COUNT(CASE WHEN difficulty_level = 'medium' THEN 1 END) as medium_questions,
    COUNT(CASE WHEN difficulty_level = 'hard' THEN 1 END) as hard_questions
FROM coding_questions_bank
WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'coding_questions_bank');

-- STEP 6: Check RLS (Row Level Security) status
-- ============================================================================

SELECT 
    'RLS CHECK' as check_type,
    schemaname,
    tablename,
    rowsecurity as rls_enabled,
    CASE 
        WHEN rowsecurity THEN '✅ ENABLED'
        ELSE '❌ DISABLED'
    END as status
FROM pg_tables 
WHERE tablename IN (
    'coding_questions_bank',
    'user_coding_assignments', 
    'coding_submissions',
    'ai_evaluation_logs',
    'proctoring_events',
    'coding_questions_csv_import'
)
AND schemaname = 'public';

-- STEP 7: Check indexes for performance
-- ============================================================================

SELECT 
    'INDEX CHECK' as check_type,
    indexname,
    tablename,
    indexdef
FROM pg_indexes 
WHERE tablename IN (
    'coding_questions_bank',
    'user_coding_assignments',
    'coding_submissions',
    'ai_evaluation_logs',
    'proctoring_events',
    'coding_questions_csv_import'
)
AND schemaname = 'public'
ORDER BY tablename, indexname;

-- STEP 8: Check triggers
-- ============================================================================

SELECT 
    'TRIGGER CHECK' as check_type,
    trigger_name,
    event_object_table as table_name,
    action_timing,
    event_manipulation
FROM information_schema.triggers 
WHERE event_object_schema = 'public'
  AND event_object_table IN (
      'coding_questions_bank',
      'user_coding_assignments',
      'coding_submissions',
      'ai_evaluation_logs',
      'proctoring_events',
      'coding_questions_csv_import'
  )
ORDER BY event_object_table, trigger_name;

-- STEP 9: Overall system status summary
-- ============================================================================

WITH system_check AS (
    SELECT 
        -- Count tables
        (SELECT COUNT(*) FROM information_schema.tables 
         WHERE table_schema = 'public' 
         AND table_name IN ('coding_questions_bank', 'user_coding_assignments', 'coding_submissions', 'ai_evaluation_logs', 'proctoring_events', 'coding_questions_csv_import')) as tables_count,
        
        -- Count functions
        (SELECT COUNT(*) FROM information_schema.routines 
         WHERE routine_schema = 'public' 
         AND routine_name IN ('assign_unique_question', 'handle_tab_switch', 'bulk_approve_by_quality', 'get_csv_import_summary', 'update_csv_quality_checks')) as functions_count,
        
        -- Count views
        (SELECT COUNT(*) FROM information_schema.views 
         WHERE table_schema = 'public' 
         AND table_name IN ('coding_question_stats', 'user_coding_progress', 'csv_import_stats', 'csv_questions_ready_to_process')) as views_count,
        
        -- Count sample questions
        (SELECT COUNT(*) FROM coding_questions_bank 
         WHERE EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'coding_questions_bank')) as sample_questions_count
)
SELECT 
    'SYSTEM STATUS SUMMARY' as check_type,
    CASE 
        WHEN tables_count = 6 AND functions_count = 5 AND views_count = 4 THEN '🎉 FULLY SETUP'
        WHEN tables_count >= 4 THEN '⚠️ PARTIALLY SETUP'
        ELSE '❌ NOT SETUP'
    END as overall_status,
    tables_count || '/6 tables' as tables_status,
    functions_count || '/5 functions' as functions_status,
    views_count || '/4 views' as views_status,
    sample_questions_count || ' sample questions' as questions_status
FROM system_check;

-- STEP 10: Next steps recommendations
-- ============================================================================

SELECT 
    'RECOMMENDATIONS' as check_type,
    CASE 
        WHEN (SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'coding_questions_bank') = 0 THEN
            '❌ Run PRODUCTION_READY_CODING_SYSTEM_SYNTAX_FIXED.sql first'
        WHEN (SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'coding_questions_csv_import') = 0 THEN
            '❌ Run CREATE_CSV_IMPORT_TABLE_FIXED.sql next'
        WHEN (SELECT COUNT(*) FROM coding_questions_bank) = 0 THEN
            '⚠️ System setup complete but no sample questions found'
        ELSE
            '✅ System fully operational! Ready to use CSV import and coding challenges'
    END as recommendation;