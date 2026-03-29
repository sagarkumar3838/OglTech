-- Diagnose current database structure
-- Run this first to see what tables and columns exist

-- Check what tables exist
SELECT 
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- Check user_profiles table structure (if it exists)
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'user_profiles'
ORDER BY ordinal_position;

-- Check if auth.users exists and its structure
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'auth' 
AND table_name = 'users'
ORDER BY ordinal_position;

-- Check existing assessment-related tables
SELECT 
    table_name
FROM information_schema.tables 
WHERE table_schema = 'public'
AND table_name LIKE '%assessment%'
OR table_name LIKE '%cri%'
OR table_name LIKE '%evaluation%'
ORDER BY table_name;