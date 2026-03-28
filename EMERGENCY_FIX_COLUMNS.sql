
-- ============================================================================
-- EMERGENCY FIX - ADD MISSING COLUMNS
-- ============================================================================
-- Run this SQL in your Supabase SQL Editor

-- Add missing columns to practice_questions table
ALTER TABLE practice_questions 
ADD COLUMN IF NOT EXISTS skill_name TEXT,
ADD COLUMN IF NOT EXISTS question_type TEXT DEFAULT 'mcq',
ADD COLUMN IF NOT EXISTS options JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS correct_answer TEXT,
ADD COLUMN IF NOT EXISTS explanation TEXT,
ADD COLUMN IF NOT EXISTS difficulty_score INTEGER DEFAULT 50,
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

-- Add missing columns to user_progress table
ALTER TABLE user_progress 
ADD COLUMN IF NOT EXISTS question_id UUID REFERENCES practice_questions(id),
ADD COLUMN IF NOT EXISTS selected_answer TEXT,
ADD COLUMN IF NOT EXISTS is_correct BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS score DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS time_spent INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS attempts INTEGER DEFAULT 1;

-- Create working admin views
DROP VIEW IF EXISTS admin_user_performance CASCADE;
DROP VIEW IF EXISTS admin_question_analytics CASCADE;

-- User Performance Overview (using actual column names)
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    COALESCE(up.display_name, u.email) as display_name,
    
    -- MCQ Performance (using actual columns)
    COALESCE(mcq_stats.questions_attempted, 0) as mcq_questions_attempted,
    COALESCE(mcq_stats.avg_score, 0) as mcq_avg_score,
    COALESCE(mcq_stats.correct_answers, 0) as mcq_correct_answers,
    
    -- Overall metrics
    COALESCE(mcq_stats.last_activity, '1970-01-01'::timestamp) as last_activity,
    COALESCE(mcq_stats.questions_attempted, 0) as total_questions_attempted
    
FROM auth.users u
LEFT JOIN user_progress up ON u.id = up.user_id
LEFT JOIN (
    SELECT 
        user_id,
        COUNT(*) as questions_attempted,
        AVG(CASE WHEN is_correct THEN 100.0 ELSE 0.0 END) as avg_score,
        COUNT(CASE WHEN is_correct THEN 1 END) as correct_answers,
        MAX(created_at) as last_activity
    FROM user_progress 
    WHERE question_id IS NOT NULL
    GROUP BY user_id
) mcq_stats ON u.id = mcq_stats.user_id;

-- Question Performance Analytics (using actual column names)
CREATE OR REPLACE VIEW admin_question_analytics AS
SELECT 
    'mcq' as question_type,
    COALESCE(pq.skill_name, 'Unknown') as skill_name,
    pq.level,
    pq.id as question_id,
    LEFT(pq.question, 100) as question_preview,
    COALESCE(stats.total_attempts, 0) as total_attempts,
    COALESCE(stats.avg_score, 0) as avg_score,
    COALESCE(stats.correct_answers, 0) as correct_answers,
    COALESCE(stats.success_rate, 0) as success_rate,
    pq.created_at
FROM practice_questions pq
LEFT JOIN (
    SELECT 
        question_id,
        COUNT(*) as total_attempts,
        AVG(CASE WHEN is_correct THEN 100.0 ELSE 0.0 END) as avg_score,
        COUNT(CASE WHEN is_correct THEN 1 END) as correct_answers,
        ROUND(COUNT(CASE WHEN is_correct THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as success_rate
    FROM user_progress 
    WHERE question_id IS NOT NULL
    GROUP BY question_id
) stats ON pq.id = stats.question_id;

-- Test the views
SELECT 'Views created successfully!' as status;
                        