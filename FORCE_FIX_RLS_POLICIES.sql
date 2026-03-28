-- ============================================================================
-- FORCE FIX RLS POLICIES - REPLACE EXISTING RESTRICTIVE POLICIES
-- ============================================================================
-- This replaces existing policies with more permissive ones

-- STEP 1: Drop and recreate coding_questions_bank policies
DROP POLICY IF EXISTS "Allow authenticated users to read active coding questions" ON coding_questions_bank;
DROP POLICY IF EXISTS "Users can view active coding questions" ON coding_questions_bank;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON coding_questions_bank;

-- Create new permissive policy
CREATE POLICY "coding_questions_bank_read_policy" 
ON coding_questions_bank FOR SELECT 
TO authenticated 
USING (true);

-- STEP 2: Drop and recreate coding_questions_csv_import policies
DROP POLICY IF EXISTS "Allow authenticated users to read CSV imports" ON coding_questions_csv_import;
DROP POLICY IF EXISTS "Allow authenticated users to insert CSV imports" ON coding_questions_csv_import;
DROP POLICY IF EXISTS "Allow authenticated users to update CSV imports" ON coding_questions_csv_import;
DROP POLICY IF EXISTS "Authenticated users can view CSV imports" ON coding_questions_csv_import;
DROP POLICY IF EXISTS "Authenticated users can insert CSV imports" ON coding_questions_csv_import;
DROP POLICY IF EXISTS "Users can update their own CSV imports" ON coding_questions_csv_import;

-- Create new permissive policies
CREATE POLICY "csv_import_read_policy" 
ON coding_questions_csv_import FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "csv_import_insert_policy" 
ON coding_questions_csv_import FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "csv_import_update_policy" 
ON coding_questions_csv_import FOR UPDATE 
TO authenticated 
USING (true);

-- STEP 3: Grant permissions
GRANT SELECT ON coding_questions_bank TO authenticated;
GRANT SELECT, INSERT, UPDATE ON coding_questions_csv_import TO authenticated;

-- STEP 4: Test the fix
SELECT 'Testing fixed access...' as status;
SELECT COUNT(*) as question_count FROM coding_questions_bank;
SELECT COUNT(*) as import_count FROM coding_questions_csv_import;

SELECT '✅ RLS policies forcefully fixed!' as result;