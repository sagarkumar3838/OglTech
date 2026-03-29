-- Test CRI Assessment System
-- Run this after setting up the CRI system to verify it works

-- First, let's check if all tables were created
SELECT 
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('user_assessments', 'user_cri_metrics', 'cri_calculation_history', 'assessment_configurations')
ORDER BY table_name;

-- Check if assessment configurations were inserted
SELECT 
    assessment_type,
    skill,
    level,
    total_questions,
    time_limit
FROM assessment_configurations
ORDER BY assessment_type, skill, level;

-- Insert a test user assessment (replace with actual user_id)
-- You'll need to replace 'your-user-id-here' with an actual UUID from auth.users
/*
INSERT INTO user_assessments (
    user_id,
    assessment_type,
    skill,
    level,
    score,
    total_questions,
    correct_answers,
    time_spent,
    skill_breakdown
) VALUES (
    'your-user-id-here'::uuid,
    'mcq',
    'JavaScript',
    'intermediate',
    85,
    25,
    21,
    35,
    '{
        "problemSolving": 88,
        "appliedExecution": 82,
        "communication": 85,
        "learningAgility": 86,
        "attentionToDetail": 80,
        "aiCollaboration": 78
    }'::jsonb
);
*/

-- Check if the view works
SELECT COUNT(*) as total_records FROM admin_cri_dashboard;

-- Test the functions exist
SELECT 
    routine_name,
    routine_type
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN ('update_updated_at_column', 'create_cri_history_entry');

-- Check RLS policies
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE tablename IN ('user_assessments', 'user_cri_metrics', 'cri_calculation_history', 'assessment_configurations')
ORDER BY tablename, policyname;

-- Verify indexes were created
SELECT 
    indexname,
    tablename,
    indexdef
FROM pg_indexes 
WHERE tablename IN ('user_assessments', 'user_cri_metrics', 'cri_calculation_history')
ORDER BY tablename, indexname;