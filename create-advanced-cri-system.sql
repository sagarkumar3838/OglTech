-- ============================================================================
-- ADVANCED CRI SYSTEM - THREE-STAGE ASSESSMENT PIPELINE
-- ============================================================================
-- This system implements a comprehensive 3-stage assessment:
-- Stage 1: MCQ Questions (existing practice_questions)
-- Stage 2: Coding Questions (new coding_questions table)
-- Stage 3: Scenario-Based Questions (new scenario_questions table)
-- Final: AI-verified CRI calculation with admin dashboard
-- ============================================================================

-- ============================================================================
-- 1. CODING QUESTIONS TABLE
-- ============================================================================
-- Stores coding challenges and their solutions
CREATE TABLE IF NOT EXISTS coding_questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    skill_name TEXT NOT NULL,                          -- Programming language/skill
    level TEXT NOT NULL CHECK (level IN ('easy', 'medium', 'hard')),
    title TEXT NOT NULL,                               -- Question title
    description TEXT NOT NULL,                         -- Problem description
    starter_code TEXT,                                 -- Initial code template
    test_cases JSONB NOT NULL,                         -- Test cases for validation
    expected_output JSONB NOT NULL,                    -- Expected outputs
    time_limit INTEGER DEFAULT 3600,                  -- Time limit in seconds (1 hour default)
    difficulty_score INTEGER DEFAULT 50,              -- Difficulty rating (1-100)
    tags TEXT[],                                       -- Tags for categorization
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 2. SCENARIO-BASED QUESTIONS TABLE
-- ============================================================================
-- Stores real-world scenario questions requiring written solutions
CREATE TABLE IF NOT EXISTS scenario_questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    skill_name TEXT NOT NULL,                          -- Domain/skill area
    level TEXT NOT NULL CHECK (level IN ('easy', 'medium', 'hard')),
    title TEXT NOT NULL,                               -- Scenario title
    scenario_description TEXT NOT NULL,                -- Detailed scenario
    question TEXT NOT NULL,                            -- Specific question to answer
    evaluation_criteria JSONB NOT NULL,               -- Criteria for AI evaluation
    sample_good_answer TEXT,                           -- Example of good answer
    sample_poor_answer TEXT,                           -- Example of poor answer
    max_words INTEGER DEFAULT 500,                    -- Word limit for answer
    time_limit INTEGER DEFAULT 1800,                  -- Time limit in seconds (30 min default)
    difficulty_score INTEGER DEFAULT 50,              -- Difficulty rating (1-100)
    tags TEXT[],                                       -- Tags for categorization
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 3. USER CODING SUBMISSIONS TABLE
-- ============================================================================
-- Stores user's coding question submissions and results
CREATE TABLE IF NOT EXISTS user_coding_submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id UUID REFERENCES coding_questions(id) ON DELETE CASCADE,
    submitted_code TEXT NOT NULL,                      -- User's code solution
    programming_language TEXT NOT NULL,               -- Language used (javascript, python, etc.)
    test_results JSONB NOT NULL,                      -- Results of test case execution
    passed_tests INTEGER DEFAULT 0,                   -- Number of tests passed
    total_tests INTEGER DEFAULT 0,                    -- Total number of tests
    execution_time INTEGER,                           -- Time taken to execute (ms)
    memory_usage INTEGER,                             -- Memory used (bytes)
    is_correct BOOLEAN DEFAULT FALSE,                 -- Whether solution is correct
    score DECIMAL(5,2) DEFAULT 0,                     -- Score (0-100)
    time_spent INTEGER,                               -- Time spent on question (seconds)
    attempts INTEGER DEFAULT 1,                       -- Number of attempts
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 4. USER SCENARIO SUBMISSIONS TABLE
-- ============================================================================
-- Stores user's scenario-based question submissions and AI evaluations
CREATE TABLE IF NOT EXISTS user_scenario_submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id UUID REFERENCES scenario_questions(id) ON DELETE CASCADE,
    submitted_answer TEXT NOT NULL,                   -- User's written answer
    word_count INTEGER NOT NULL,                      -- Number of words in answer
    ai_evaluation JSONB,                              -- AI evaluation results
    ai_score DECIMAL(5,2) DEFAULT 0,                  -- AI-generated score (0-100)
    ai_feedback TEXT,                                 -- AI-generated feedback
    human_review_score DECIMAL(5,2),                  -- Optional human reviewer score
    human_feedback TEXT,                              -- Optional human feedback
    is_reviewed BOOLEAN DEFAULT FALSE,                -- Whether human reviewed
    final_score DECIMAL(5,2) DEFAULT 0,               -- Final score (AI or human)
    time_spent INTEGER,                               -- Time spent on question (seconds)
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    reviewed_at TIMESTAMP WITH TIME ZONE
);

-- ============================================================================
-- 5. ADVANCED CRI CALCULATIONS TABLE
-- ============================================================================
-- Enhanced CRI table with stage-wise breakdown
CREATE TABLE IF NOT EXISTS advanced_cri_calculations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    career_id UUID REFERENCES careers(id),
    
    -- STAGE SCORES (0-100 each)
    mcq_score DECIMAL(5,2) DEFAULT 0,                 -- Stage 1: MCQ performance
    coding_score DECIMAL(5,2) DEFAULT 0,              -- Stage 2: Coding performance
    scenario_score DECIMAL(5,2) DEFAULT 0,            -- Stage 3: Scenario performance
    
    -- TECHNICAL VS NON-TECHNICAL BREAKDOWN
    technical_score DECIMAL(5,2) DEFAULT 0,           -- Technical skills (MCQ + Coding)
    non_technical_score DECIMAL(5,2) DEFAULT 0,       -- Non-technical skills (Scenarios + Soft skills)
    
    -- CRI PIPELINE RESULTS
    raw_cri DECIMAL(5,2) DEFAULT 0,                   -- Raw weighted score
    balanced_cri DECIMAL(5,2) DEFAULT 0,              -- Balance-adjusted score
    final_cri DECIMAL(5,2) DEFAULT 0,                 -- Final confidence-adjusted score
    
    -- CONFIDENCE METRICS
    confidence_percentage DECIMAL(5,2) DEFAULT 0,     -- Based on completion rate
    assessment_integrity DECIMAL(5,2) DEFAULT 0,      -- Based on consistency
    
    -- DETAILED BREAKDOWNS
    dimension_scores JSONB NOT NULL DEFAULT '{}',     -- Individual dimension scores
    stage_details JSONB NOT NULL DEFAULT '{}',        -- Detailed stage performance
    recommendations JSONB NOT NULL DEFAULT '[]',      -- Personalized recommendations
    
    -- CAREER READINESS INDICATORS
    career_readiness_level TEXT,                      -- Beginner, Intermediate, Advanced, Expert
    qualified_for_career BOOLEAN DEFAULT FALSE,       -- Whether qualified for target career
    improvement_areas TEXT[],                         -- Key areas needing improvement
    
    -- METADATA
    calculation_metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 6. AI EVALUATION LOGS TABLE
-- ============================================================================
-- Logs all AI evaluations for audit and improvement
CREATE TABLE IF NOT EXISTS ai_evaluation_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID,                               -- References scenario submission
    submission_type TEXT NOT NULL,                    -- 'scenario' or future types
    ai_model TEXT NOT NULL,                           -- AI model used (gemini, gpt-4, etc.)
    prompt_used TEXT NOT NULL,                        -- Prompt sent to AI
    ai_response TEXT NOT NULL,                        -- Full AI response
    parsed_score DECIMAL(5,2),                        -- Extracted score
    parsed_feedback TEXT,                             -- Extracted feedback
    evaluation_time INTEGER,                          -- Time taken for evaluation (ms)
    tokens_used INTEGER,                              -- Tokens consumed
    cost DECIMAL(10,4),                               -- Cost of API call
    success BOOLEAN DEFAULT TRUE,                     -- Whether evaluation succeeded
    error_message TEXT,                               -- Error if failed
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 7. ADMIN DASHBOARD VIEWS
-- ============================================================================
-- Create views for admin dashboard analytics

-- User Performance Overview
CREATE OR REPLACE VIEW admin_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    up.display_name,
    
    -- MCQ Performance (fixed column reference)
    COUNT(DISTINCT mcq.id) as mcq_questions_attempted,
    AVG(CASE WHEN mcq.is_correct THEN 100.0 ELSE 0.0 END) as mcq_avg_score,
    
    -- Coding Performance
    COUNT(DISTINCT cs.question_id) as coding_questions_attempted,
    AVG(cs.score) as coding_avg_score,
    
    -- Scenario Performance
    COUNT(DISTINCT ss.question_id) as scenario_questions_attempted,
    AVG(ss.final_score) as scenario_avg_score,
    
    -- Overall CRI
    acri.final_cri,
    acri.career_readiness_level,
    acri.qualified_for_career,
    
    -- Activity Metrics
    GREATEST(
        COALESCE(MAX(mcq.created_at), '1970-01-01'::timestamp),
        COALESCE(MAX(cs.submitted_at), '1970-01-01'::timestamp),
        COALESCE(MAX(ss.submitted_at), '1970-01-01'::timestamp)
    ) as last_activity
    
FROM auth.users u
LEFT JOIN user_profiles up ON u.id = up.user_id
LEFT JOIN user_progress mcq ON u.id = mcq.user_id
LEFT JOIN user_coding_submissions cs ON u.id = cs.user_id
LEFT JOIN user_scenario_submissions ss ON u.id = ss.user_id
LEFT JOIN advanced_cri_calculations acri ON u.id = acri.user_id
GROUP BY u.id, u.email, up.display_name, acri.final_cri, acri.career_readiness_level, acri.qualified_for_career;

-- Question Performance Analytics
CREATE OR REPLACE VIEW admin_question_analytics AS
SELECT 
    'mcq' as question_type,
    pq.skill_name,
    pq.level,
    pq.id as question_id,
    COUNT(up.user_id) as total_attempts,
    AVG(CASE WHEN up.is_correct THEN 100.0 ELSE 0.0 END) as avg_score,
    COUNT(CASE WHEN up.is_correct THEN 1 END) as correct_answers,
    ROUND(COUNT(CASE WHEN up.is_correct THEN 1 END) * 100.0 / NULLIF(COUNT(up.user_id), 0), 2) as success_rate
FROM practice_questions pq
LEFT JOIN user_progress up ON pq.id = up.question_id
GROUP BY pq.id, pq.skill_name, pq.level

UNION ALL

SELECT 
    'coding' as question_type,
    cq.skill_name,
    cq.level,
    cq.id as question_id,
    COUNT(cs.user_id) as total_attempts,
    AVG(cs.score) as avg_score,
    COUNT(CASE WHEN cs.is_correct THEN 1 END) as correct_answers,
    ROUND(COUNT(CASE WHEN cs.is_correct THEN 1 END) * 100.0 / NULLIF(COUNT(cs.user_id), 0), 2) as success_rate
FROM coding_questions cq
LEFT JOIN user_coding_submissions cs ON cq.id = cs.question_id
GROUP BY cq.id, cq.skill_name, cq.level

UNION ALL

SELECT 
    'scenario' as question_type,
    sq.skill_name,
    sq.level,
    sq.id as question_id,
    COUNT(ss.user_id) as total_attempts,
    AVG(ss.final_score) as avg_score,
    COUNT(CASE WHEN ss.final_score >= 70 THEN 1 END) as correct_answers,
    ROUND(COUNT(CASE WHEN ss.final_score >= 70 THEN 1 END) * 100.0 / NULLIF(COUNT(ss.user_id), 0), 2) as success_rate
FROM scenario_questions sq
LEFT JOIN user_scenario_submissions ss ON sq.id = ss.question_id
GROUP BY sq.id, sq.skill_name, sq.level;

-- ============================================================================
-- 8. ADVANCED CRI CALCULATION FUNCTION
-- ============================================================================
-- Enhanced function that calculates CRI from all three stages
CREATE OR REPLACE FUNCTION calculate_advanced_cri(p_user_id UUID, p_career_id UUID DEFAULT NULL)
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
    v_integrity DECIMAL(5,2) := 0;
    v_readiness_level TEXT := 'Beginner';
    v_qualified BOOLEAN := FALSE;
    v_dimensions JSONB := '{}';
    v_recommendations JSONB := '[]';
    
    -- Completion tracking
    v_mcq_completed INTEGER := 0;
    v_coding_completed INTEGER := 0;
    v_scenario_completed INTEGER := 0;
    v_total_expected INTEGER := 30; -- Expected minimum questions per stage
BEGIN
    -- ========================================================================
    -- STAGE 1: MCQ PERFORMANCE
    -- ========================================================================
    SELECT 
        COALESCE(AVG(CASE WHEN up.is_correct THEN 100.0 ELSE 0.0 END), 0),
        COUNT(*)
    INTO v_mcq_score, v_mcq_completed
    FROM user_progress up
    JOIN practice_questions pq ON up.question_id = pq.id
    WHERE up.user_id = p_user_id
    AND (p_career_id IS NULL OR pq.skill_name IN (
        SELECT skill_name FROM career_skill_requirements WHERE career_id = p_career_id
    ));
    
    -- ========================================================================
    -- STAGE 2: CODING PERFORMANCE
    -- ========================================================================
    SELECT 
        COALESCE(AVG(cs.score), 0),
        COUNT(*)
    INTO v_coding_score, v_coding_completed
    FROM user_coding_submissions cs
    JOIN coding_questions cq ON cs.question_id = cq.id
    WHERE cs.user_id = p_user_id
    AND (p_career_id IS NULL OR cq.skill_name IN (
        SELECT skill_name FROM career_skill_requirements WHERE career_id = p_career_id
    ));
    
    -- ========================================================================
    -- STAGE 3: SCENARIO PERFORMANCE
    -- ========================================================================
    SELECT 
        COALESCE(AVG(ss.final_score), 0),
        COUNT(*)
    INTO v_scenario_score, v_scenario_completed
    FROM user_scenario_submissions ss
    JOIN scenario_questions sq ON ss.question_id = sq.id
    WHERE ss.user_id = p_user_id
    AND (p_career_id IS NULL OR sq.skill_name IN (
        SELECT skill_name FROM career_skill_requirements WHERE career_id = p_career_id
    ));
    
    -- ========================================================================
    -- TECHNICAL VS NON-TECHNICAL SCORES
    -- ========================================================================
    -- Technical: 70% MCQ + 30% Coding
    v_technical_score := (v_mcq_score * 0.7) + (v_coding_score * 0.3);
    
    -- Non-Technical: 100% Scenario (soft skills, problem-solving approach)
    v_non_technical_score := v_scenario_score;
    
    -- ========================================================================
    -- RAW CRI CALCULATION
    -- ========================================================================
    -- Weighted combination: 60% Technical + 40% Non-Technical
    v_raw_cri := (v_technical_score * 0.6) + (v_non_technical_score * 0.4);
    
    -- ========================================================================
    -- BALANCE ADJUSTMENT
    -- ========================================================================
    -- Penalize if any stage is significantly weaker
    DECLARE
        v_min_stage DECIMAL(5,2);
        v_max_stage DECIMAL(5,2);
        v_balance_penalty DECIMAL(3,2) := 1.0;
    BEGIN
        v_min_stage := LEAST(v_mcq_score, v_coding_score, v_scenario_score);
        v_max_stage := GREATEST(v_mcq_score, v_coding_score, v_scenario_score);
        
        -- Apply penalty if min stage is less than 50% of max stage
        IF v_max_stage > 0 AND v_min_stage < (v_max_stage * 0.5) THEN
            v_balance_penalty := 0.85; -- 15% penalty for imbalanced performance
        END IF;
        
        v_balanced_cri := v_raw_cri * v_balance_penalty;
    END;
    
    -- ========================================================================
    -- CONFIDENCE CALCULATION
    -- ========================================================================
    -- Based on completion rate across all stages
    v_confidence := LEAST(100, 
        ((v_mcq_completed + v_coding_completed + v_scenario_completed)::DECIMAL / (v_total_expected * 3)) * 100
    );
    
    -- Assessment integrity based on consistency across stages
    DECLARE
        v_stage_variance DECIMAL(5,2);
    BEGIN
        v_stage_variance := (
            POWER(v_mcq_score - v_raw_cri, 2) + 
            POWER(v_coding_score - v_raw_cri, 2) + 
            POWER(v_scenario_score - v_raw_cri, 2)
        ) / 3;
        
        v_integrity := GREATEST(0, 100 - v_stage_variance);
    END;
    
    -- ========================================================================
    -- FINAL CRI WITH CONFIDENCE ADJUSTMENT
    -- ========================================================================
    v_final_cri := v_balanced_cri * (0.9 + 0.1 * (v_confidence / 100));
    v_final_cri := GREATEST(0, LEAST(100, v_final_cri));
    
    -- ========================================================================
    -- CAREER READINESS LEVEL DETERMINATION
    -- ========================================================================
    CASE 
        WHEN v_final_cri >= 90 THEN v_readiness_level := 'Expert';
        WHEN v_final_cri >= 75 THEN v_readiness_level := 'Advanced';
        WHEN v_final_cri >= 60 THEN v_readiness_level := 'Intermediate';
        WHEN v_final_cri >= 40 THEN v_readiness_level := 'Developing';
        ELSE v_readiness_level := 'Beginner';
    END CASE;
    
    -- Career qualification (requires minimum 70% overall and no stage below 50%)
    v_qualified := (
        v_final_cri >= 70 AND 
        v_mcq_score >= 50 AND 
        v_coding_score >= 50 AND 
        v_scenario_score >= 50
    );
    
    -- ========================================================================
    -- DIMENSION BREAKDOWN
    -- ========================================================================
    v_dimensions := jsonb_build_object(
        'Problem Solving', jsonb_build_object(
            'score', GREATEST(v_coding_score, v_scenario_score),
            'weight', 0.25,
            'source', 'coding_and_scenario'
        ),
        'Applied Execution', jsonb_build_object(
            'score', (v_mcq_score + v_coding_score) / 2,
            'weight', 0.20,
            'source', 'mcq_and_coding'
        ),
        'Communication', jsonb_build_object(
            'score', v_scenario_score,
            'weight', 0.20,
            'source', 'scenario'
        ),
        'Learning Agility', jsonb_build_object(
            'score', v_mcq_score,
            'weight', 0.15,
            'source', 'mcq'
        ),
        'Attention to Detail', jsonb_build_object(
            'score', v_coding_score,
            'weight', 0.10,
            'source', 'coding'
        ),
        'AI Collaboration', jsonb_build_object(
            'score', (v_mcq_score + v_scenario_score) / 2,
            'weight', 0.10,
            'source', 'mcq_and_scenario'
        )
    );
    
    -- ========================================================================
    -- PERSONALIZED RECOMMENDATIONS
    -- ========================================================================
    v_recommendations := '[]'::jsonb;
    
    -- Add recommendations based on weak areas
    IF v_mcq_score < 60 THEN
        v_recommendations := v_recommendations || '["Focus on fundamental concepts and theory"]'::jsonb;
    END IF;
    
    IF v_coding_score < 60 THEN
        v_recommendations := v_recommendations || '["Practice more coding challenges and algorithms"]'::jsonb;
    END IF;
    
    IF v_scenario_score < 60 THEN
        v_recommendations := v_recommendations || '["Improve problem-solving approach and communication skills"]'::jsonb;
    END IF;
    
    IF NOT v_qualified THEN
        v_recommendations := v_recommendations || '["Complete more assessments to improve career readiness"]'::jsonb;
    END IF;
    
    -- Return all calculated values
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
-- 9. ROW LEVEL SECURITY POLICIES
-- ============================================================================

-- Enable RLS on new tables
ALTER TABLE coding_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenario_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_coding_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_scenario_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE advanced_cri_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_evaluation_logs ENABLE ROW LEVEL SECURITY;

-- Public read access to questions (users need to see questions)
CREATE POLICY "Anyone can view coding questions" ON coding_questions FOR SELECT USING (true);
CREATE POLICY "Anyone can view scenario questions" ON scenario_questions FOR SELECT USING (true);

-- Users can only access their own submissions
CREATE POLICY "Users can view their own coding submissions" ON user_coding_submissions
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own coding submissions" ON user_coding_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own scenario submissions" ON user_scenario_submissions
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own scenario submissions" ON user_scenario_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own advanced CRI" ON advanced_cri_calculations
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own advanced CRI" ON advanced_cri_calculations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admin policies (assuming admin role in JWT)
CREATE POLICY "Admins can manage all questions" ON coding_questions
    FOR ALL USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admins can manage all scenario questions" ON scenario_questions
    FOR ALL USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admins can view all submissions" ON user_coding_submissions
    FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admins can view all scenario submissions" ON user_scenario_submissions
    FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admins can view all CRI calculations" ON advanced_cri_calculations
    FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admins can view AI evaluation logs" ON ai_evaluation_logs
    FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');

-- ============================================================================
-- 10. INDEXES FOR PERFORMANCE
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
CREATE INDEX IF NOT EXISTS idx_advanced_cri_qualified ON advanced_cri_calculations(qualified_for_career);

-- AI evaluation logs indexes
CREATE INDEX IF NOT EXISTS idx_ai_logs_submission ON ai_evaluation_logs(submission_id, submission_type);
CREATE INDEX IF NOT EXISTS idx_ai_logs_model_success ON ai_evaluation_logs(ai_model, success);

-- ============================================================================
-- 11. SAMPLE DATA INSERTION
-- ============================================================================

-- Insert sample coding questions
INSERT INTO coding_questions (skill_name, level, title, description, starter_code, test_cases, expected_output) VALUES
('javascript', 'easy', 'Two Sum', 'Given an array of integers and a target sum, return indices of two numbers that add up to target.', 
'function twoSum(nums, target) {\n    // Your code here\n}', 
'[{"input": {"nums": [2,7,11,15], "target": 9}, "expected": [0,1]}, {"input": {"nums": [3,2,4], "target": 6}, "expected": [1,2]}]',
'[{"test_case": 1, "expected": [0,1]}, {"test_case": 2, "expected": [1,2]}]'),

('python', 'medium', 'Binary Tree Traversal', 'Implement inorder traversal of a binary tree.', 
'def inorderTraversal(root):\n    # Your code here\n    pass', 
'[{"input": {"root": [1,null,2,3]}, "expected": [1,3,2]}, {"input": {"root": []}, "expected": []}]',
'[{"test_case": 1, "expected": [1,3,2]}, {"test_case": 2, "expected": []}]');

-- Insert sample scenario questions
INSERT INTO scenario_questions (skill_name, level, title, scenario_description, question, evaluation_criteria, sample_good_answer) VALUES
('system-design', 'medium', 'Database Performance Issue', 
'Your e-commerce application is experiencing slow database queries during peak hours. Users are complaining about page load times, and the database CPU usage is consistently above 90%. You have a PostgreSQL database with 1 million products and 10,000 concurrent users.',
'How would you diagnose and solve this performance issue? Provide a step-by-step approach.',
'{"criteria": ["problem_identification", "diagnostic_approach", "solution_completeness", "scalability_consideration", "implementation_feasibility"], "weights": [0.2, 0.2, 0.3, 0.2, 0.1]}',
'First, I would identify the bottleneck by analyzing slow query logs and monitoring tools. Then implement database indexing on frequently queried columns, optimize expensive queries, consider read replicas for scaling, and implement caching layers like Redis for frequently accessed data.'),

('leadership', 'hard', 'Team Conflict Resolution', 
'You are leading a development team where two senior developers have a fundamental disagreement about the technical architecture for a critical project. The disagreement is affecting team morale and project timeline. One developer prefers microservices while the other advocates for a monolithic approach.',
'How would you handle this situation to resolve the conflict and move the project forward?',
'{"criteria": ["conflict_resolution_approach", "technical_decision_making", "team_management", "communication_skills", "leadership_qualities"], "weights": [0.25, 0.2, 0.2, 0.2, 0.15]}',
'I would facilitate a structured technical discussion where both developers present their approaches with pros/cons. Evaluate based on project requirements, team expertise, and timeline. Make a data-driven decision while ensuring both developers feel heard and valued. Implement the chosen approach with clear documentation and get team buy-in.');

-- ============================================================================
-- SETUP COMPLETE
-- ============================================================================
COMMENT ON TABLE coding_questions IS 'Stores coding challenges for Stage 2 of CRI assessment';
COMMENT ON TABLE scenario_questions IS 'Stores scenario-based questions for Stage 3 of CRI assessment';
COMMENT ON TABLE advanced_cri_calculations IS 'Enhanced CRI calculations with 3-stage pipeline results';
COMMENT ON FUNCTION calculate_advanced_cri IS 'Calculates comprehensive CRI from MCQ, Coding, and Scenario performance';

-- The advanced CRI system is now ready for use!