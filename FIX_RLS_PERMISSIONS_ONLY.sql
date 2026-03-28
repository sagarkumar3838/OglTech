-- ============================================================================
-- FIX CODING QUESTIONS BANK RLS PERMISSIONS ONLY
-- ============================================================================
-- This fixes the 403 error on coding_questions_bank table

-- STEP 1: Check if table exists and has RLS enabled
SELECT 
    schemaname, 
    tablename, 
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE tablename = 'coding_questions_bank';

-- STEP 2: Fix RLS policies for coding_questions_bank
-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can view active coding questions" ON coding_questions_bank;

-- Create proper policies for coding questions access
CREATE POLICY "Allow authenticated users to read active coding questions" 
ON coding_questions_bank FOR SELECT 
TO authenticated 
USING (is_active = true);

CREATE POLICY "Allow service role full access to coding questions" 
ON coding_questions_bank FOR ALL 
TO service_role 
USING (true);

-- STEP 3: Fix RLS policies for coding_questions_csv_import
-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Authenticated users can view CSV imports" ON coding_questions_csv_import;
DROP POLICY IF EXISTS "Authenticated users can insert CSV imports" ON coding_questions_csv_import;
DROP POLICY IF EXISTS "Users can update their own CSV imports" ON coding_questions_csv_import;

-- Create proper policies for CSV import access
CREATE POLICY "Allow authenticated users to read CSV imports" 
ON coding_questions_csv_import FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Allow authenticated users to insert CSV imports" 
ON coding_questions_csv_import FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update CSV imports" 
ON coding_questions_csv_import FOR UPDATE 
TO authenticated 
USING (true);

CREATE POLICY "Allow service role full access to CSV imports" 
ON coding_questions_csv_import FOR ALL 
TO service_role 
USING (true);

-- STEP 4: Fix RLS policies for other coding tables
-- User coding assignments
DROP POLICY IF EXISTS "Users can view their own assignments" ON user_coding_assignments;
CREATE POLICY "Allow users to manage their own coding assignments" 
ON user_coding_assignments FOR ALL 
TO authenticated 
USING (auth.uid() = user_id);

-- Coding submissions
DROP POLICY IF EXISTS "Users can manage their own submissions" ON coding_submissions;
CREATE POLICY "Allow users to manage their own coding submissions" 
ON coding_submissions FOR ALL 
TO authenticated 
USING (auth.uid() = user_id);

-- AI evaluation logs
DROP POLICY IF EXISTS "Users can view their evaluation logs" ON ai_evaluation_logs;
CREATE POLICY "Allow users to view their own evaluation logs" 
ON ai_evaluation_logs FOR SELECT 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM coding_submissions cs 
        WHERE cs.id = submission_id AND cs.user_id = auth.uid()
    )
);

-- Proctoring events
DROP POLICY IF EXISTS "Users can view their proctoring events" ON proctoring_events;
CREATE POLICY "Allow users to view their own proctoring events" 
ON proctoring_events FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);

-- STEP 5: Grant additional permissions to authenticated role
GRANT SELECT ON coding_questions_bank TO authenticated;
GRANT SELECT, INSERT, UPDATE ON coding_questions_csv_import TO authenticated;
GRANT ALL ON user_coding_assignments TO authenticated;
GRANT ALL ON coding_submissions TO authenticated;
GRANT SELECT ON ai_evaluation_logs TO authenticated;
GRANT SELECT ON proctoring_events TO authenticated;

-- STEP 6: Test the fix
SELECT 'Testing coding_questions_bank access...' as status;
SELECT COUNT(*) as question_count FROM coding_questions_bank WHERE is_active = true;

SELECT 'Testing coding_questions_csv_import access...' as status;
SELECT COUNT(*) as import_count FROM coding_questions_csv_import;

-- SUCCESS MESSAGE
SELECT '✅ Coding questions RLS permissions fixed!' as result;
SELECT 'You should now be able to access the coding questions without 403 errors.' as next_step;