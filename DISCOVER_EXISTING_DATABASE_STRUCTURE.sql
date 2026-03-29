-- ============================================================================
-- DATABASE STRUCTURE DISCOVERY SCRIPT
-- ============================================================================
-- This script will show you exactly what tables, columns, and relationships
-- exist in your current Supabase database so we can write proper SQL queries.

-- 1. LIST ALL TABLES IN THE DATABASE
SELECT 
    schemaname,
    tablename,
    tableowner,
    hasindexes,
    hasrules,
    hastriggers
FROM pg_tables 
WHERE schemaname NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
ORDER BY schemaname, tablename;



-- 3. CHECK FOR EXISTING CRI-RELATED TABLES
SELECT table_name 
FROM information_schema.tables 
WHERE table_name LIKE '%cri%' 
   OR table_name LIKE '%career%'
   OR table_name LIKE '%admin%'
   OR table_name LIKE '%profile%'
   OR table_name LIKE '%scorecard%'
   OR table_name LIKE '%question%'
   OR table_name LIKE '%practice%'
   OR table_name LIKE '%user%';

-- 4. CHECK FOREIGN KEY RELATIONSHIPS
SELECT
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY';

-- 5. CHECK EXISTING VIEWS
SELECT 
    schemaname,
    viewname,
    viewowner
FROM pg_views 
WHERE schemaname NOT IN ('information_schema', 'pg_catalog')
ORDER BY schemaname, viewname;

-- 6. CHECK EXISTING FUNCTIONS
SELECT 
    n.nspname as schema_name,
    p.proname as function_name,
    pg_get_function_result(p.oid) as return_type,
    pg_get_function_arguments(p.oid) as arguments
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
ORDER BY schema_name, function_name;

-- 7. CHECK RLS POLICIES
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
ORDER BY schemaname, tablename, policyname;

-- 8. SPECIFIC TABLE STRUCTURE CHECKS
-- Check if these common tables exist and show their structure

-- Check user_profiles table
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'user_profiles'
ORDER BY ordinal_position;

-- Check scorecards table  
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'scorecards'
ORDER BY ordinal_position;

-- Check practice_questions table
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'practice_questions'
ORDER BY ordinal_position;

-- Check careers table
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'careers'
ORDER BY ordinal_position;

-- 9. CHECK FOR ANY EXISTING ADMIN OR CRI TABLES
SELECT 
    table_name,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name IN (
    'admin_profiles',
    'cri_calculations', 
    'cri_config',
    'cri_dimension_scores'
)
ORDER BY table_name, ordinal_position;

-- 10. COUNT RECORDS IN KEY TABLES (if they exist)
DO $$
DECLARE
    table_record RECORD;
    sql_query TEXT;
    row_count INTEGER;
BEGIN
    FOR table_record IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('user_profiles', 'scorecards', 'practice_questions', 'careers', 'questions')
    LOOP
        sql_query := 'SELECT COUNT(*) FROM ' || table_record.table_name;
        EXECUTE sql_query INTO row_count;
        RAISE NOTICE 'Table %: % records', table_record.table_name, row_count;
    END LOOP;
END $$;