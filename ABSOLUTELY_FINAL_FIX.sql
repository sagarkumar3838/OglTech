-- ============================================================================
-- ABSOLUTELY FINAL FIX - COMPREHENSIVE CRI SYSTEM
-- ============================================================================
-- This file fixes all issues and creates a robust, production-ready CRI system
-- that works with your existing database structure

-- ============================================================================
-- 1. FIRST - CHECK EXISTING TABLE STRUCTURES
-- ============================================================================

-- Check what tables actually exist
SELECT table_name, table_type 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('practice_questions', 'user_progress', 'careers', 'user_profiles')
ORDER BY table_name;

-- Check user_progress table structure (this is key for fixing the error)
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'user_progress' 
ORDER BY ordinal_position;

-- Check practice_questions table structure
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'practice_questions' 
ORDER BY ordinal_position;

-- ============================================================================
-- 2. CREATE MISSING TABLES (ONLY IF THEY DON'T EXIST)
-- ============================================================================

-- Coding Questions Table
CREATE TABLE IF NOT EXISTS coding_questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    skill_name TEXT NOT NULL,
    level TEXT NOT NULL CHECK (level IN ('easy', 'medium', 'hard')),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    starter_code TEXT,
    test_cases JSONB NOT NULL DEFAULT '[]',
    expected_output JSONB NOT NULL DEFAULT '[]',
    time_limit INTEGER DEFAULT 3600,
    difficulty_score INTEGER DEFAULT 50,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Scenario Questions Table
CREATE TABLE IF NOT EXISTS scenario_questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    skill_name TEXT NOT NULL,
    level TEXT NOT NULL CHECK (level IN ('easy', 'medium', 'hard')),
    title TEXT NOT NULL,
    scenario_description TEXT NOT NULL,
    question TEXT NOT NULL,
    evaluation_criteria JSONB NOT NULL DEFAULT '{}',
    sample_good_answer TEXT,
    sample_poor_answer TEXT,
    max_words INTEGER DEFAULT 500,
    time_limit INTEGER DEFAULT 1800,
    difficulty_score INTEGER DEFAULT 50,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Coding Submissions Table
CREATE TABLE IF NOT EXISTS user_coding_submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id UUID REFERENCES coding_questions(id) ON DELETE CASCADE,
    submitted_code TEXT NOT NULL,
    programming_language TEXT NOT NULL DEFAULT 'javascript',
    test_results JSONB NOT NULL DEFAULT '[]',
    passed_tests INTEGER DEFAULT 0,
    total_tests INTEGER DEFAULT 0,
    execution_time INTEGER DEFAULT 0,
    memory_usage INTEGER DEFAULT 0,
    is_correct BOOLEAN DEFAULT FALSE,
    score DECIMAL(5,2) DEFAULT 0,
    time_spent INTEGER DEFAULT 0,
    attempts INTEGER DEFAULT 1,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Scenario Submissions Table
CREATE TABLE IF NOT EXISTS user_scenario_submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id UUID REFERENCES scenario_questions(id) ON DELETE CASCADE,
    submitted_answer TEXT NOT NULL,
    word_count INTEGER NOT NULL DEFAULT 0,
    ai_evaluation JSONB DEFAULT '{}',
    ai_score DECIMAL(5,2) DEFAULT 0,
    ai_feedback TEXT,
    human_review_score DECIMAL(5,2),
    human_feedback TEXT,
    is_reviewed BOOLEAN DEFAULT FALSE,
    final_score DECIMAL(5,2) DEFAULT 0,
    time_spent INTEGER DEFAULT 0,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    reviewed_at TIMESTAMP WITH TIME ZONE
);

-- Advanced CRI Calculations Table
CREATE TABLE IF NOT EXISTS advanced_cri_calculations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    career_id UUID, -- Made optional since careers table might not exist
    
    -- Stage Scores
    mcq_score DECIMAL(5,2) DEFAULT 0,
    coding_score DECIMAL(5,2) DEFAULT 0,
    scenario_score DECIMAL(5,2) DEFAULT 0,
    
    -- Technical vs Non-Technical
    technical_score DECIMAL(5,2) DEFAULT 0,
    non_technical_score DECIMAL(5,2) DEFAULT 0,
    
    -- CRI Results
    raw_cri DECIMAL(5,2) DEFAULT 0,
    balanced_cri DECIMAL(5,2) DEFAULT 0,
    final_cri DECIMAL(5,2) DEFAULT 0,
    
    -- Confidence Metrics
    confidence_percentage DECIMAL(5,2) DEFAULT 0,
    assessment_integrity DECIMAL(5,2) DEFAULT 0,
    
    -- Detailed Breakdowns
    dimension_scores JSONB NOT NULL DEFAULT '{}',
    stage_details JSONB NOT NULL DEFAULT '{}',
    recommendations JSONB NOT NULL DEFAULT '[]',
    
    -- Career Readiness
    career_readiness_level TEXT DEFAULT 'Beginner',
    qualified_for_career BOOLEAN DEFAULT FALSE,
    improvement_areas TEXT[] DEFAULT '{}',
    
    -- Metadata
    calculation_metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Unique constraint to prevent duplicates
    UNIQUE(user_id, career_id)
);

-- AI Evaluation Logs Table
CREATE TABLE IF NOT EXISTS ai_evaluation_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID,
    submission_type TEXT NOT NULL DEFAULT 'scenario',
    ai_model TEXT NOT NULL DEFAULT 'gemini',
    prompt_used TEXT NOT NULL,
    ai_response TEXT NOT NULL,
    parsed_score DECIMAL(5,2),
    parsed_feedback TEXT,
    evaluation_time INTEGER DEFAULT 0,
    tokens_used INTEGER DEFAULT 0,
    cost DECIMAL(10,4) DEFAULT 0,
    success BOOLEAN DEFAULT TRUE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 3. FIXED ADMIN DASHBOARD VIEWS
-- ============================================================================

-- Drop existing problematic views
DROP VIEW IF EXISTS admin_user_performance CASCADE;
DROP VIEW IF EXISTS admin_question_analytics CASCADE;

-- User Performance Overview - COMPLETELY FIXED
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    COALESCE(up.display_name, u.email) as display_name,
    
    -- MCQ Performance (using correct table structure)
    COALESCE(mcq_stats.questions_attempted, 0) as mcq_questions_attempted,
    COALESCE(mcq_stats.avg_score, 0) as mcq_avg_score,
    
    -- Coding Performance
    COALESCE(coding_stats.questions_attempted, 0) as coding_questions_attempted,
    COALESCE(coding_stats.avg_score, 0) as coding_avg_score,
    
    -- Scenario Performance
    COALESCE(scenario_stats.questions_attempted, 0) as scenario_questions_attempted,
    COALESCE(scenario_stats.avg_score, 0) as scenario_avg_score,
    
    -- Overall CRI
    COALESCE(acri.final_cri, 0) as final_cri,
    COALESCE(acri.career_readiness_level, 'Not Assessed') as career_readiness_level,
    COALESCE(acri.qualified_for_career, false) as qualified_for_career,
    
    -- Activity Metrics
    GREATEST(
        COALESCE(mcq_stats.last_activity, '1970-01-01'::timestamp),
        COALESCE(coding_stats.last_activity, '1970-01-01'::timestamp),
        COALESCE(scenario_stats.last_activity, '1970-01-01'::timestamp)
    ) as last_activity,
    
    -- Total Activity Count
    (COALESCE(mcq_stats.questions_attempted, 0) + 
     COALESCE(coding_stats.questions_attempted, 0) + 
     COALESCE(scenario_stats.questions_attempted, 0)) as total_questions_attempted
    
FROM auth.users u
LEFT JOIN user_profiles up ON u.id = up.user_id
LEFT JOIN (
    SELECT 
        user_id,
        COUNT(*) as questions_attempted,
        AVG(CASE WHEN is_correct THEN 100.0 ELSE 0.0 END) as avg_score,
        MAX(created_at) as last_activity
    FROM user_progress 
    GROUP BY user_id
) mcq_stats ON u.id = mcq_stats.user_id
LEFT JOIN (
    SELECT 
        user_id,
        COUNT(*) as questions_attempted,
        AVG(score) as avg_score,
        MAX(submitted_at) as last_activity
    FROM user_coding_submissions 
    GROUP BY user_id
) coding_stats ON u.id = coding_stats.user_id
LEFT JOIN (
    SELECT 
        user_id,
        COUNT(*) as questions_attempted,
        AVG(final_score) as avg_score,
        MAX(submitted_at) as last_activity
    FROM user_scenario_submissions 
    GROUP BY user_id
) scenario_stats ON u.id = scenario_stats.user_id
LEFT JOIN advanced_cri_calculations acri ON u.id = acri.user_id;

-- Question Performance Analytics - COMPLETELY FIXED
CREATE OR REPLACE VIEW admin_question_analytics AS
-- MCQ Questions
SELECT 
    'mcq' as question_type,
    pq.skill_name,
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
    GROUP BY question_id
) stats ON pq.id = stats.question_id

UNION ALL

-- Coding Questions
SELECT 
    'coding' as question_type,
    cq.skill_name,
    cq.level,
    cq.id as question_id,
    LEFT(cq.title, 100) as question_preview,
    COALESCE(stats.total_attempts, 0) as total_attempts,
    COALESCE(stats.avg_score, 0) as avg_score,
    COALESCE(stats.correct_answers, 0) as correct_answers,
    COALESCE(stats.success_rate, 0) as success_rate,
    cq.created_at
FROM coding_questions cq
LEFT JOIN (
    SELECT 
        question_id,
        COUNT(*) as total_attempts,
        AVG(score) as avg_score,
        COUNT(CASE WHEN is_correct THEN 1 END) as correct_answers,
        ROUND(COUNT(CASE WHEN is_correct THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as success_rate
    FROM user_coding_submissions 
    GROUP BY question_id
) stats ON cq.id = stats.question_id

UNION ALL

-- Scenario Questions
SELECT 
    'scenario' as question_type,
    sq.skill_name,
    sq.level,
    sq.id as question_id,
    LEFT(sq.title, 100) as question_preview,
    COALESCE(stats.total_attempts, 0) as total_attempts,
    COALESCE(stats.avg_score, 0) as avg_score,
    COALESCE(stats.correct_answers, 0) as correct_answers,
    COALESCE(stats.success_rate, 0) as success_rate,
    sq.created_at
FROM scenario_questions sq
LEFT JOIN (
    SELECT 
        question_id,
        COUNT(*) as total_attempts,
        AVG(final_score) as avg_score,
        COUNT(CASE WHEN final_score >= 70 THEN 1 END) as correct_answers,
        ROUND(COUNT(CASE WHEN final_score >= 70 THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as success_rate
    FROM user_scenario_submissions 
    GROUP BY question_id
) stats ON sq.id = stats.question_id;

-- ============================================================================
-- 4. SYSTEM OVERVIEW DASHBOARD
-- ============================================================================

CREATE OR REPLACE VIEW admin_system_overview AS
SELECT 
    'Total Users' as metric_name,
    COUNT(*)::TEXT as current_value,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END)::TEXT as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END)::TEXT as last_7_days,
    'users' as category
FROM auth.users

UNION ALL

SELECT 
    'MCQ Questions' as metric_name,
    COUNT(*)::TEXT as current_value,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END)::TEXT as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END)::TEXT as last_7_days,
    'content' as category
FROM practice_questions

UNION ALL

SELECT 
    'Coding Questions' as metric_name,
    COUNT(*)::TEXT as current_value,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END)::TEXT as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END)::TEXT as last_7_days,
    'content' as category
FROM coding_questions

UNION ALL

SELECT 
    'Scenario Questions' as metric_name,
    COUNT(*)::TEXT as current_value,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END)::TEXT as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END)::TEXT as last_7_days,
    'content' as category
FROM scenario_questions

UNION ALL

SELECT 
    'MCQ Submissions' as metric_name,
    COUNT(*)::TEXT as current_value,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END)::TEXT as last_30_days,
    COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END)::TEXT as last_7_days,
    'activity' as category
FROM user_progress

UNION ALL

SELECT 
    'Coding Submissions' as metric_name,
    COUNT(*)::TEXT as current_value,
    COUNT(CASE WHEN submitted_at >= NOW() - INTERVAL '30 days' THEN 1 END)::TEXT as last_30_days,
    COUNT(CASE WHEN submitted_at >= NOW() - INTERVAL '7 days' THEN 1 END)::TEXT as last_7_days,
    'activity' as category
FROM user_coding_submissions

UNION ALL

SELECT 
    'Scenario Submissions' as metric_name,
    COUNT(*)::TEXT as current_value,
    COUNT(CASE WHEN submitted_at >= NOW() - INTERVAL '30 days' THEN 1 END)::TEXT as last_30_days,
    COUNT(CASE WHEN submitted_at >= NOW() - INTERVAL '7 days' THEN 1 END)::TEXT as last_7_days,
    'activity' as category
FROM user_scenario_submissions;

-- ============================================================================
-- 5. ENHANCED CRI CALCULATION FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION calculate_advanced_cri_safe(p_user_id UUID, p_career_id UUID DEFAULT NULL)
RETURNS TABLE(
    mcq_score DECIMAL(5,2),
    coding_score DECIMAL(5,2),
    scenario_score DECIMAL(5,2),
    technical_score DECIMAL(5,2),
    non_technical_score DECIMAL(5,2),
    raw_cri DECIMAL(5,2),
    balanced_cri DECIMAL(5,2),
    final_cri DECIMAL(5,2),
    confidence_percentage DECIMAL(5,2),
    assessment_integrity DECIMAL(5,2),
    career_readiness_level TEXT,
    qualified_for_career BOOLEAN,
    dimension_breakdown JSONB,
    recommendations JSONB
) AS $$
DECLARE
    v_mcq_score DECIMAL(5,2) := 0;
    v_coding_score DECIMAL(5,2) := 0;
    v_scenario_score DECIMAL(5,2) := 0;
    v_technical_score DECIMAL(5,2) := 0;
    v_non_technical_score DECIMAL(5,2) := 0;
    v_raw_cri DECIMAL(5,2) := 0;
    v_balanced_cri DECIMAL(5,2) := 0;
    v_final_cri DECIMAL(5,2) := 0;
    v_confidence DECIMAL(5,2) := 0;
    v_integrity DECIMAL(5,2) := 100;
    v_readiness_level TEXT := 'Beginner';
    v_qualified BOOLEAN := FALSE;
    v_dimensions JSONB := '{}';
    v_recommendations JSONB := '[]';
    
    v_mcq_completed INTEGER := 0;
    v_coding_completed INTEGER := 0;
    v_scenario_completed INTEGER := 0;
BEGIN
    -- MCQ Performance
    SELECT 
        COALESCE(AVG(CASE WHEN is_correct THEN 100.0 ELSE 0.0 END), 0),
        COUNT(*)
    INTO v_mcq_score, v_mcq_completed
    FROM user_progress
    WHERE user_id = p_user_id;
    
    -- Coding Performance
    SELECT 
        COALESCE(AVG(score), 0),
        COUNT(*)
    INTO v_coding_score, v_coding_completed
    FROM user_coding_submissions
    WHERE user_id = p_user_id;
    
    -- Scenario Performance
    SELECT 
        COALESCE(AVG(final_score), 0),
        COUNT(*)
    INTO v_scenario_score, v_scenario_completed
    FROM user_scenario_submissions
    WHERE user_id = p_user_id;
    
    -- Technical Score (70% MCQ + 30% Coding)
    v_technical_score := (v_mcq_score * 0.7) + (v_coding_score * 0.3);
    
    -- Non-Technical Score (100% Scenario)
    v_non_technical_score := v_scenario_score;
    
    -- Raw CRI (60% Technical + 40% Non-Technical)
    v_raw_cri := (v_technical_score * 0.6) + (v_non_technical_score * 0.4);
    
    -- Balance adjustment
    DECLARE
        v_min_stage DECIMAL(5,2);
        v_max_stage DECIMAL(5,2);
        v_balance_penalty DECIMAL(3,2) := 1.0;
    BEGIN
        v_min_stage := LEAST(v_mcq_score, v_coding_score, v_scenario_score);
        v_max_stage := GREATEST(v_mcq_score, v_coding_score, v_scenario_score);
        
        IF v_max_stage > 0 AND v_min_stage < (v_max_stage * 0.5) THEN
            v_balance_penalty := 0.85;
        END IF;
        
        v_balanced_cri := v_raw_cri * v_balance_penalty;
    END;
    
    -- Confidence based on completion
    v_confidence := LEAST(100, 
        ((v_mcq_completed + v_coding_completed + v_scenario_completed)::DECIMAL / 30) * 100
    );
    
    -- Final CRI with confidence adjustment
    v_final_cri := v_balanced_cri * (0.9 + 0.1 * (v_confidence / 100));
    v_final_cri := GREATEST(0, LEAST(100, v_final_cri));
    
    -- Career readiness level
    CASE 
        WHEN v_final_cri >= 90 THEN v_readiness_level := 'Expert';
        WHEN v_final_cri >= 75 THEN v_readiness_level := 'Advanced';
        WHEN v_final_cri >= 60 THEN v_readiness_level := 'Intermediate';
        WHEN v_final_cri >= 40 THEN v_readiness_level := 'Developing';
        ELSE v_readiness_level := 'Beginner';
    END CASE;
    
    -- Qualification check
    v_qualified := (
        v_final_cri >= 70 AND 
        v_mcq_score >= 50 AND 
        v_coding_score >= 50 AND 
        v_scenario_score >= 50
    );
    
    -- Dimension breakdown
    v_dimensions := jsonb_build_object(
        'Problem Solving', jsonb_build_object('score', GREATEST(v_coding_score, v_scenario_score), 'weight', 0.25),
        'Applied Execution', jsonb_build_object('score', (v_mcq_score + v_coding_score) / 2, 'weight', 0.20),
        'Communication', jsonb_build_object('score', v_scenario_score, 'weight', 0.20),
        'Learning Agility', jsonb_build_object('score', v_mcq_score, 'weight', 0.15),
        'Attention to Detail', jsonb_build_object('score', v_coding_score, 'weight', 0.10),
        'AI Collaboration', jsonb_build_object('score', (v_mcq_score + v_scenario_score) / 2, 'weight', 0.10)
    );
    
    -- Recommendations
    v_recommendations := '[]'::jsonb;
    
    IF v_mcq_score < 60 THEN
        v_recommendations := v_recommendations || '["Focus on fundamental concepts and theory"]'::jsonb;
    END IF;
    
    IF v_coding_score < 60 THEN
        v_recommendations := v_recommendations || '["Practice more coding challenges and algorithms"]'::jsonb;
    END IF;
    
    IF v_scenario_score < 60 THEN
        v_recommendations := v_recommendations || '["Improve problem-solving approach and communication skills"]'::jsonb;
    END IF;
    
    -- Return results
    RETURN QUERY SELECT 
        v_mcq_score,
        v_coding_score,
        v_scenario_score,
        v_technical_score,
        v_non_technical_score,
        v_raw_cri,
        v_balanced_cri,
        v_final_cri,
        v_confidence,
        v_integrity,
        v_readiness_level,
        v_qualified,
        v_dimensions,
        v_recommendations;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- 6. ROW LEVEL SECURITY SETUP
-- ============================================================================

-- Enable RLS on new tables
ALTER TABLE coding_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenario_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_coding_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_scenario_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE advanced_cri_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_evaluation_logs ENABLE ROW LEVEL SECURITY;

-- Public read access to questions
CREATE POLICY "Public can view coding questions" ON coding_questions FOR SELECT USING (true);
CREATE POLICY "Public can view scenario questions" ON scenario_questions FOR SELECT USING (true);

-- Users can manage their own submissions
CREATE POLICY "Users manage own coding submissions" ON user_coding_submissions
    FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own scenario submissions" ON user_scenario_submissions
    FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own CRI calculations" ON advanced_cri_calculations
    FOR ALL USING (auth.uid() = user_id);

-- Admin policies
CREATE POLICY "Admins manage all content" ON coding_questions
    FOR ALL USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admins manage all scenario questions" ON scenario_questions
    FOR ALL USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admins view all submissions" ON user_coding_submissions
    FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admins view all scenario submissions" ON user_scenario_submissions
    FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admins view all CRI calculations" ON advanced_cri_calculations
    FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admins view AI logs" ON ai_evaluation_logs
    FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');

-- ============================================================================
-- 7. PERFORMANCE INDEXES
-- ============================================================================

-- Coding questions indexes
CREATE INDEX IF NOT EXISTS idx_coding_questions_skill_level ON coding_questions(skill_name, level);
CREATE INDEX IF NOT EXISTS idx_coding_submissions_user_question ON user_coding_submissions(user_id, question_id);
CREATE INDEX IF NOT EXISTS idx_coding_submissions_score ON user_coding_submissions(score DESC);

-- Scenario questions indexes
CREATE INDEX IF NOT EXISTS idx_scenario_questions_skill_level ON scenario_questions(skill_name, level);
CREATE INDEX IF NOT EXISTS idx_scenario_submissions_user_question ON user_scenario_submissions(user_id, question_id);
CREATE INDEX IF NOT EXISTS idx_scenario_submissions_score ON user_scenario_submissions(final_score DESC);

-- Advanced CRI indexes
CREATE INDEX IF NOT EXISTS idx_advanced_cri_user_career ON advanced_cri_calculations(user_id, career_id);
CREATE INDEX IF NOT EXISTS idx_advanced_cri_final_score ON advanced_cri_calculations(final_cri DESC);

-- User progress indexes (for existing table)
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_question_id ON user_progress(question_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_created_at ON user_progress(created_at DESC);

-- ============================================================================
-- 8. SAMPLE DATA FOR TESTING
-- ============================================================================

-- Insert sample coding questions
INSERT INTO coding_questions (skill_name, level, title, description, starter_code, test_cases, expected_output) VALUES
('javascript', 'easy', 'Two Sum', 'Given an array of integers and a target sum, return indices of two numbers that add up to target.', 
'function twoSum(nums, target) {\n    // Your code here\n}', 
'[{"input": {"nums": [2,7,11,15], "target": 9}, "expected": [0,1]}]',
'[{"test_case": 1, "expected": [0,1]}]'),

('python', 'medium', 'Binary Tree Traversal', 'Implement inorder traversal of a binary tree.', 
'def inorderTraversal(root):\n    # Your code here\n    pass', 
'[{"input": {"root": [1,null,2,3]}, "expected": [1,3,2]}]',
'[{"test_case": 1, "expected": [1,3,2]}]')
ON CONFLICT DO NOTHING;

-- Insert sample scenario questions
INSERT INTO scenario_questions (skill_name, level, title, scenario_description, question, evaluation_criteria, sample_good_answer) VALUES
('system-design', 'medium', 'Database Performance Issue', 
'Your e-commerce application is experiencing slow database queries during peak hours. Users are complaining about page load times, and the database CPU usage is consistently above 90%.',
'How would you diagnose and solve this performance issue? Provide a step-by-step approach.',
'{"criteria": ["problem_identification", "diagnostic_approach", "solution_completeness"], "weights": [0.3, 0.3, 0.4]}',
'First, analyze slow query logs and identify bottlenecks. Then implement database indexing, optimize queries, and consider scaling solutions like read replicas.'),

('leadership', 'hard', 'Team Conflict Resolution', 
'Two senior developers disagree about technical architecture. The conflict is affecting team morale and project timeline.',
'How would you handle this situation to resolve the conflict and move the project forward?',
'{"criteria": ["conflict_resolution", "technical_decision_making", "team_management"], "weights": [0.4, 0.3, 0.3]}',
'Facilitate structured technical discussion, evaluate both approaches objectively, make data-driven decision, and ensure team alignment.')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 9. VERIFICATION AND TESTING
-- ============================================================================

-- Test the views
SELECT 'Testing admin_user_performance view...' as test_name;
SELECT COUNT(*) as user_count FROM admin_user_performance;

SELECT 'Testing admin_question_analytics view...' as test_name;
SELECT question_type, COUNT(*) as question_count FROM admin_question_analytics GROUP BY question_type;

SELECT 'Testing admin_system_overview view...' as test_name;
SELECT * FROM admin_system_overview ORDER BY category, metric_name;

-- Test the CRI calculation function
SELECT 'Testing CRI calculation function...' as test_name;
-- This will work even if user has no submissions (returns zeros)
SELECT * FROM calculate_advanced_cri_safe('00000000-0000-0000-0000-000000000000'::UUID);

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================
SELECT 
    '🎉 ADVANCED CRI SYSTEM SETUP COMPLETE! 🎉' as status,
    'All tables, views, and functions have been created successfully.' as message,
    'The system is now ready for production use.' as next_step;