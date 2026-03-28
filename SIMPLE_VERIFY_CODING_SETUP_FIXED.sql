-- ============================================================================
-- SIMPLE CODING SYSTEM VERIFICATION - FIXED VERSION
-- ============================================================================
-- This script checks if the production-ready coding system is properly set up

-- STEP 1: Check if main coding tables exist
-- ============================================================================

SELECT 
    'MAIN TABLES CHECK' as check_type,
    COUNT(CASE WHEN table_name = 'coding_questions_bank' THEN 1 END) as coding_questions_bank,
    COUNT(CASE WHEN table_name = 'user_coding_assignments' THEN 1 END) as user_coding_assignments,
    COUNT(CASE WHEN table_name = 'coding_submissions' THEN 1 END) as coding_submissions,
    COUNT(CASE WHEN table_name = 'ai_evaluation_logs' THEN 1 END) as ai_evaluation_logs,
    COUNT(CASE WHEN table_name = 'proctoring_events' THEN 1 END) as proctoring_events,
    COUNT(CASE WHEN table_name = 'coding_questions_csv_import' THEN 1 END) as csv_import_table
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN (
      'coding_questions_bank', 
      'user_coding_assignments', 
      'coding_submissions', 
      'ai_evaluation_logs', 
      'proctoring_events', 
      'coding_questions_csv_import'
  );

-- STEP 2: Check if functions exist
-- ============================================================================

SELECT 
    'FUNCTIONS CHECK' as check_type,
    COUNT(CASE WHEN routine_name = 'assign_unique_question' THEN 1 END) as assign_unique_question,
    COUNT(CASE WHEN routine_name = 'handle_tab_switch' THEN 1 END) as handle_tab_switch,
    COUNT(CASE WHEN routine_name = 'bulk_approve_by_quality' THEN 1 END) as bulk_approve_by_quality,
    COUNT(CASE WHEN routine_name = 'get_csv_import_summary' THEN 1 END) as get_csv_import_summary,
    COUNT(CASE WHEN routine_name = 'update_csv_quality_checks' THEN 1 END) as update_csv_quality_checks
FROM information_schema.routines 
WHERE routine_schema = 'public' 
  AND routine_name IN (
      'assign_unique_question', 
      'handle_tab_switch', 
      'bulk_approve_by_quality', 
      'get_csv_import_summary', 
      'update_csv_quality_checks'
  );

-- STEP 3: Check if views exist
-- ============================================================================

SELECT 
    'VIEWS CHECK' as check_type,
    COUNT(CASE WHEN table_name = 'coding_question_stats' THEN 1 END) as coding_question_stats,
    COUNT(CASE WHEN table_name = 'user_coding_progress' THEN 1 END) as user_coding_progress,
    COUNT(CASE WHEN table_name = 'csv_import_stats' THEN 1 END) as csv_import_stats,
    COUNT(CASE WHEN table_name = 'csv_questions_ready_to_process' THEN 1 END) as csv_questions_ready_to_process
FROM information_schema.views 
WHERE table_schema = 'public' 
  AND table_name IN (
      'coding_question_stats', 
      'user_coding_progress', 
      'csv_import_stats', 
      'csv_questions_ready_to_process'
  );

-- STEP 4: Check sample questions (if table exists)
-- ============================================================================

SELECT 
    'SAMPLE QUESTIONS' as check_type,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'coding_questions_bank' AND table_schema = 'public')
        THEN (
            SELECT CONCAT(
                'Total: ', COUNT(*), 
                ' | JS: ', COUNT(CASE WHEN programming_language = 'javascript' THEN 1 END),
                ' | Python: ', COUNT(CASE WHEN programming_language = 'python' THEN 1 END),
                ' | Easy: ', COUNT(CASE WHEN difficulty_level = 'easy' THEN 1 END),
                ' | Medium: ', COUNT(CASE WHEN difficulty_level = 'medium' THEN 1 END),
                ' | Hard: ', COUNT(CASE WHEN difficulty_level = 'hard' THEN 1 END)
            )
            FROM coding_questions_bank
        )
        ELSE 'Table does not exist'
    END as question_stats;

-- STEP 5: List all coding-related tables that exist
-- ============================================================================

SELECT 
    'EXISTING TABLES' as check_type,
    string_agg(table_name || ' (' || table_type || ')', ', ' ORDER BY table_name) as tables_found
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND (
      table_name LIKE '%coding%' OR 
      table_name LIKE '%csv%' OR
      table_name IN ('user_coding_assignments', 'ai_evaluation_logs', 'proctoring_events')
  );

-- STEP 6: Overall system status
-- ============================================================================

WITH counts AS (
    SELECT 
        (SELECT COUNT(*) FROM information_schema.tables 
         WHERE table_schema = 'public' 
         AND table_name IN ('coding_questions_bank', 'user_coding_assignments', 'coding_submissions', 'ai_evaluation_logs', 'proctoring_events', 'coding_questions_csv_import')) as tables_count,
        
        (SELECT COUNT(*) FROM information_schema.routines 
         WHERE routine_schema = 'public' 
         AND routine_name IN ('assign_unique_question', 'handle_tab_switch', 'bulk_approve_by_quality', 'get_csv_import_summary', 'update_csv_quality_checks')) as functions_count,
        
        (SELECT COUNT(*) FROM information_schema.views 
         WHERE table_schema = 'public' 
         AND table_name IN ('coding_question_stats', 'user_coding_progress', 'csv_import_stats', 'csv_questions_ready_to_process')) as views_count
)
SELECT 
    'SYSTEM STATUS' as check_type,
    CASE 
        WHEN tables_count = 6 AND functions_count = 5 AND views_count = 4 THEN '🎉 FULLY SETUP - READY TO USE!'
        WHEN tables_count >= 4 THEN '⚠️ PARTIALLY SETUP - Some components missing'
        WHEN tables_count > 0 THEN '🔧 BASIC SETUP - Need to run remaining SQL files'
        ELSE '❌ NOT SETUP - Need to run SQL files'
    END as status,
    tables_count || '/6 tables' as tables_status,
    functions_count || '/5 functions' as functions_status,
    views_count || '/4 views' as views_status
FROM counts;

-- STEP 7: Next steps recommendation
-- ============================================================================

SELECT 
    'NEXT STEPS' as check_type,
    CASE 
        WHEN NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'coding_questions_bank' AND table_schema = 'public') THEN
            '1️⃣ Run PRODUCTION_READY_CODING_SYSTEM_SYNTAX_FIXED.sql first'
        WHEN NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'coding_questions_csv_import' AND table_schema = 'public') THEN
            '2️⃣ Run CREATE_CSV_IMPORT_TABLE_FIXED.sql next'
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'coding_questions_bank' AND table_schema = 'public') 
             AND (SELECT COUNT(*) FROM coding_questions_bank) = 0 THEN
            '3️⃣ System ready! No sample questions found - upload CSV files to add questions'
        ELSE
            '✅ SYSTEM FULLY OPERATIONAL! Go to Admin Dashboard → CSV Import tab to start using'
    END as recommendation;