-- ============================================================================
-- DISCOVER ACTUAL DATABASE STRUCTURE
-- ============================================================================
-- This will show us exactly what tables and columns exist

-- 1. Show all tables in the public schema
SELECT 
    'All tables in database:' as info,
    table_name
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- 2. Show all columns for any table with "question" in the name
SELECT 
    'Columns in question-related tables:' as info,
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name LIKE '%question%'
ORDER BY table_name, ordinal_position;

-- 3. Show all columns for any table with "progress" in the name
SELECT 
    'Columns in progress-related tables:' as info,
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name LIKE '%progress%'
ORDER BY table_name, ordinal_position;

-- 4. Show all columns for user_profiles if it exists
SELECT 
    'Columns in user_profiles table:' as info,
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'user_profiles'
ORDER BY ordinal_position;

-- 5. Show auth.users structure
SELECT 
    'Columns in auth.users table:' as info,
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'users' AND table_schema = 'auth'
ORDER BY ordinal_position;