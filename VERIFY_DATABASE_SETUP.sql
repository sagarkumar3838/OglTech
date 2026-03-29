-- ============================================================================
-- VERIFY DATABASE SETUP - Check existing tables and create missing ones
-- ============================================================================

-- First, let's see what CRI-related tables already exist
SELECT 
    table_name,
    'EXISTS' as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'admin_profiles', 
    'cri_config', 
    'cri_calculations', 
    'cri_dimension_scores',
    'user_career_selections',
    'career_recommendations'
)
ORDER BY table_name;

-- Check if the main tables we need exist
SELECT 
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_profiles') 
        THEN 'EXISTS' 
        ELSE 'MISSING' 
    END as user_profiles_status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'careers') 
        THEN 'EXISTS' 
        ELSE 'MISSING' 
    END as careers_status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'scorecards') 
        THEN 'EXISTS' 
        ELSE 'MISSING' 
    END as scorecards_status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'practice_questions') 
        THEN 'EXISTS' 
        ELSE 'MISSING' 
    END as practice_questions_status;

-- Show sample data from existing tables
SELECT 'user_profiles' as table_name, COUNT(*) as record_count FROM user_profiles
UNION ALL
SELECT 'careers' as table_name, COUNT(*) as record_count FROM careers
UNION ALL
SELECT 'scorecards' as table_name, COUNT(*) as record_count FROM scorecards
UNION ALL
SELECT 'practice_questions' as table_name, COUNT(*) as record_count FROM practice_questions;

-- Check if we have any CRI data
SELECT 
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'cri_calculations') 
        THEN (SELECT COUNT(*)::text FROM cri_calculations)
        ELSE 'TABLE_MISSING' 
    END as cri_calculations_count;