-- ============================================
-- DIAGNOSE TABLE STRUCTURE AND FIX ISSUES
-- ============================================

-- First, let's see what tables exist
SELECT table_name, table_schema 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'security_events', 'blocked_ips', 'rate_limits', 'ai_provider_stats',
    'evaluation_audit_log', 'user_security_profiles', 'programming_languages',
    'question_categories', 'coding_questions', 'question_hints', 'user_question_attempts'
)
ORDER BY table_name;

-- Check if security_events table exists and its structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'security_events' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Check if any of our tables exist
SELECT 
    'security_events' as table_name,
    CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'security_events' AND table_schema = 'public') 
         THEN 'EXISTS' ELSE 'MISSING' END as status
UNION ALL
SELECT 
    'coding_questions' as table_name,
    CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'coding_questions' AND table_schema = 'public') 
         THEN 'EXISTS' ELSE 'MISSING' END as status
UNION ALL
SELECT 
    'user_question_attempts' as table_name,
    CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_question_attempts' AND table_schema = 'public') 
         THEN 'EXISTS' ELSE 'MISSING' END as status;