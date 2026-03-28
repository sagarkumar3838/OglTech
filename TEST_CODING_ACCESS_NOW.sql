-- ============================================================================
-- TEST CODING QUESTIONS ACCESS - SIMPLE VERSION
-- ============================================================================
-- This tests if the 403 errors are resolved and grants missing permissions

-- STEP 1: Test current access to coding_questions_bank
SELECT 'Testing coding_questions_bank access...' as status;

-- Try to access the table (this will show if 403 is fixed)
SELECT COUNT(*) as question_count FROM coding_questions_bank WHERE is_active = true;

-- STEP 2: Test access to coding_questions_csv_import
SELECT 'Testing coding_questions_csv_import access...' as status;
SELECT COUNT(*) as import_count FROM coding_questions_csv_import;

-- STEP 3: Grant any missing permissions (these will be ignored if already granted)
GRANT SELECT ON coding_questions_bank TO authenticated;
GRANT SELECT, INSERT, UPDATE ON coding_questions_csv_import TO authenticated;
GRANT ALL ON user_coding_assignments TO authenticated;
GRANT ALL ON coding_submissions TO authenticated;
GRANT SELECT ON ai_evaluation_logs TO authenticated;
GRANT SELECT ON proctoring_events TO authenticated;

-- STEP 4: Show current policies (for debugging)
SELECT 'Current RLS policies for coding_questions_bank:' as info;
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'coding_questions_bank';

SELECT 'Current RLS policies for coding_questions_csv_import:' as info;
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'coding_questions_csv_import';

-- SUCCESS MESSAGE
SELECT '✅ Access test complete! Check the results above.' as result;
SELECT 'If you see question counts, the 403 errors should be resolved.' as next_step;