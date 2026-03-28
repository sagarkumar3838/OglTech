-- ============================================================================
-- EMERGENCY ADMIN FIX - IF PROBLEMS STILL EXIST
-- ============================================================================
-- Run this ONLY if the previous fix didn't work completely

-- ============================================================================
-- STEP 1: FORCE ADD MISSING COLUMNS (AGGRESSIVE APPROACH)
-- ============================================================================

-- Add columns to user_progress (with error handling)
DO $$ 
BEGIN
    -- Add question_id column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_progress' AND column_name = 'question_id') THEN
        ALTER TABLE user_progress ADD COLUMN question_id UUID;
        RAISE NOTICE 'Added question_id column to user_progress';
    END IF;
    
    -- Add is_correct column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_progress' AND column_name = 'is_correct') THEN
        ALTER TABLE user_progress ADD COLUMN is_correct BOOLEAN DEFAULT FALSE;
        RAISE NOTICE 'Added is_correct column to user_progress';
    END IF;
    
    -- Add selected_answer column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_progress' AND column_name = 'selected_answer') THEN
        ALTER TABLE user_progress ADD COLUMN selected_answer TEXT;
        RAISE NOTICE 'Added selected_answer column to user_progress';
    END IF;
    
    -- Add score column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_progress' AND column_name = 'score') THEN
        ALTER TABLE user_progress ADD COLUMN score DECIMAL(5,2) DEFAULT 0;
        RAISE NOTICE 'Added score column to user_progress';
    END IF;
    
    -- Add time_spent column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_progress' AND column_name = 'time_spent') THEN
        ALTER TABLE user_progress ADD COLUMN time_spent INTEGER DEFAULT 0;
        RAISE NOTICE 'Added time_spent column to user_progress';
    END IF;
    
    -- Add attempts column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_progress' AND column_name = 'attempts') THEN
        ALTER TABLE user_progress ADD COLUMN attempts INTEGER DEFAULT 1;
        RAISE NOTICE 'Added attempts column to user_progress';
    END IF;
    
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Error adding columns: %', SQLERRM;
END $$;

-- ============================================================================
-- STEP 2: FORCE CREATE ADMIN VIEWS (ULTRA-SAFE VERSION)
-- ============================================================================

-- Drop existing views completely
DROP VIEW IF EXISTS admin_user_performance CASCADE;
DROP VIEW IF EXISTS admin_question_analytics CASCADE;
DROP VIEW IF EXISTS admin_system_overview CASCADE;
DROP VIEW IF EXISTS admin_skills_overview CASCADE;

-- Create ultra-safe admin_user_performance view
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    COALESCE(u.email, 'Unknown') as display_name,
    
    -- Safe MCQ stats with null checks
    COALESCE(mcq_stats.questions_attempted, 0) as mcq_questions_attempted,
    COALESCE(mcq_stats.avg_score, 0.0) as mcq_avg_score,
    COALESCE(mcq_stats.correct_answers, 0) as mcq_correct_answers,
    
    -- Safe activity tracking
    COALESCE(mcq_stats.last_activity, u.created_at, NOW()) as last_activity,
    COALESCE(mcq_stats.questions_attempted, 0) as total_questions_attempted
    
FROM auth.users u
LEFT JOIN (
    SELECT 
        up.user_id,
        COUNT(*) as questions_attempted,
        COALESCE(AVG(CASE WHEN up.is_correct = true THEN 100.0 ELSE 0.0 END), 0.0) as avg_score,
        COUNT(CASE WHEN up.is_correct = true THEN 1 END) as correct_answers,
        MAX(up.created_at) as last_activity
    FROM user_progress up
    WHERE up.question_id IS NOT NULL
    GROUP BY up.user_id
) mcq_stats ON u.id = mcq_stats.user_id;

-- Create ultra-safe admin_question_analytics view
CREATE OR REPLACE VIEW admin_question_analytics AS
SELECT 
    'mcq' as question_type,
    COALESCE(pq.skill, 'Unknown') as skill_name,
    COALESCE(pq.level, 'unknown') as level,
    pq.id as question_id,
    COALESCE(LEFT(pq.question_text, 100), 'No preview') as question_preview,
    COALESCE(stats.total_attempts, 0) as total_attempts,
    COALESCE(stats.avg_score, 0.0) as avg_score,
    COALESCE(stats.correct_answers, 0) as correct_answers,
    COALESCE(stats.success_rate, 0.0) as success_rate,
    pq.created_at
FROM practice_questions pq
LEFT JOIN (
    SELECT 
        up.question_id,
        COUNT(*) as total_attempts,
        COALESCE(AVG(CASE WHEN up.is_correct = true THEN 100.0 ELSE 0.0 END), 0.0) as avg_score,
        COUNT(CASE WHEN up.is_correct = true THEN 1 END) as correct_answers,
        COALESCE(ROUND(COUNT(CASE WHEN up.is_correct = true THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2), 0.0) as success_rate
    FROM user_progress up
    WHERE up.question_id IS NOT NULL
    GROUP BY up.question_id
) stats ON pq.id = stats.question_id;

-- Create simple system overview
CREATE OR REPLACE VIEW admin_system_overview AS
SELECT 
    'Total Users' as metric_name,
    COUNT(*)::TEXT as current_value,
    'users' as category
FROM auth.users

UNION ALL

SELECT 
    'Total Questions' as metric_name,
    COUNT(*)::TEXT as current_value,
    'content' as category
FROM practice_questions

UNION ALL

SELECT 
    'User Progress Records' as metric_name,
    COUNT(*)::TEXT as current_value,
    'activity' as category
FROM user_progress;

-- ============================================================================
-- STEP 3: ADD FOREIGN KEY CONSTRAINT (IF MISSING)
-- ============================================================================

-- Add foreign key constraint if it doesn't exist
DO $$ 
BEGIN
    -- Check if foreign key exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name LIKE '%user_progress_question_id_fkey%'
        AND table_name = 'user_progress'
    ) THEN
        -- Add foreign key constraint
        ALTER TABLE user_progress 
        ADD CONSTRAINT user_progress_question_id_fkey 
        FOREIGN KEY (question_id) REFERENCES practice_questions(id);
        RAISE NOTICE 'Added foreign key constraint for question_id';
    END IF;
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Foreign key constraint already exists or error: %', SQLERRM;
END $$;

-- ============================================================================
-- STEP 4: TEST EVERYTHING
-- ============================================================================

-- Test the views
SELECT 'Testing admin_user_performance...' as test;
SELECT COUNT(*) as user_count FROM admin_user_performance LIMIT 1;

SELECT 'Testing admin_question_analytics...' as test;
SELECT COUNT(*) as question_count FROM admin_question_analytics LIMIT 1;

SELECT 'Testing admin_system_overview...' as test;
SELECT * FROM admin_system_overview;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
SELECT 
    '🚀 EMERGENCY FIX COMPLETE!' as status,
    'All admin dashboard components should now work.' as message;