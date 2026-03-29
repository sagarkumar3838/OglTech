-- AI Evaluation Simple Schema - Complete Supabase Database Setup
-- Feature: ai-evaluation-simple-schema
-- This script creates a simplified, isolated AI evaluation system with complete database isolation

-- ============================================================================
-- STEP 1: ENABLE REQUIRED EXTENSIONS
-- ============================================================================

-- Enable UUID extension for primary keys
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgvector for semantic search (if available)
CREATE EXTENSION IF NOT EXISTS vector;

-- ============================================================================
-- STEP 2: CORE ASSESSMENT TABLES
-- ============================================================================

-- Assessment Sessions - Central coordination of all assessment activities
CREATE TABLE ai_eval_assessment_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    assessment_type TEXT NOT NULL CHECK (assessment_type IN ('mcq', 'coding', 'scenario')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'terminated')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- MCQ Questions - Multiple choice questions with 4-option format
CREATE TABLE ai_eval_mcq_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_answer TEXT NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    category TEXT NOT NULL,
    explanation TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- MCQ Responses - User responses to multiple choice questions
CREATE TABLE ai_eval_mcq_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_assessment_sessions(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES ai_eval_mcq_questions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    selected_answer TEXT NOT NULL CHECK (selected_answer IN ('A', 'B', 'C', 'D')),
    is_correct BOOLEAN NOT NULL,
    response_time_ms INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Coding Problems - Programming challenges with execution and evaluation
CREATE TABLE ai_eval_coding_problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    language TEXT NOT NULL,
    starter_code TEXT,
    test_cases JSONB NOT NULL DEFAULT '[]',
    expected_output TEXT,
    time_limit_seconds INTEGER DEFAULT 300,
    memory_limit_mb INTEGER DEFAULT 128,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Code Submissions - User code submissions with execution results
CREATE TABLE ai_eval_code_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_assessment_sessions(id) ON DELETE CASCADE,
    problem_id UUID NOT NULL REFERENCES ai_eval_coding_problems(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    submitted_code TEXT NOT NULL,
    language TEXT NOT NULL,
    execution_result JSONB DEFAULT '{}',
    test_results JSONB DEFAULT '{}',
    score INTEGER CHECK (score >= 0 AND score <= 100),
    execution_time_ms INTEGER,
    memory_used_mb DECIMAL(10,2),
    status TEXT NOT NULL CHECK (status IN ('pending', 'running', 'completed', 'failed', 'timeout')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Scenarios - Real-world scenario assessments with AI evaluation
CREATE TABLE ai_eval_scenarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    scenario_text TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    category TEXT NOT NULL,
    evaluation_criteria JSONB NOT NULL DEFAULT '{}',
    time_limit_minutes INTEGER DEFAULT 30,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Scenario Responses - User responses to scenario-based assessments
CREATE TABLE ai_eval_scenario_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_assessment_sessions(id) ON DELETE CASCADE,
    scenario_id UUID NOT NULL REFERENCES ai_eval_scenarios(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    response_text TEXT NOT NULL,
    ai_evaluation JSONB DEFAULT '{}',
    score INTEGER CHECK (score >= 0 AND score <= 100),
    feedback TEXT,
    evaluation_status TEXT NOT NULL DEFAULT 'pending' CHECK (evaluation_status IN ('pending', 'processing', 'completed', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- STEP 3: SECURITY AND MONITORING TABLES
-- ============================================================================

-- Warnings - Anti-cheat detection and violation tracking
CREATE TABLE ai_eval_warnings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    session_id UUID REFERENCES ai_eval_assessment_sessions(id) ON DELETE SET NULL,
    violation_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    evidence JSONB DEFAULT '{}',
    description TEXT,
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Access Control - Premium access management and feature gating
CREATE TABLE ai_eval_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    has_premium_access BOOLEAN DEFAULT FALSE,
    access_level TEXT NOT NULL DEFAULT 'basic' CHECK (access_level IN ('basic', 'premium', 'enterprise')),
    expires_at TIMESTAMPTZ,
    features_enabled JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- STEP 4: ANALYTICS AND CONFIGURATION TABLES
-- ============================================================================

-- Scoring Configuration - Configurable CRI calculation parameters
CREATE TABLE ai_eval_scoring_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    config_name TEXT NOT NULL UNIQUE,
    mf_factor DECIMAL(5,4) DEFAULT 0.33,
    balance_factor DECIMAL(5,4) DEFAULT 0.34,
    composite_weight DECIMAL(5,4) DEFAULT 0.33,
    is_active BOOLEAN DEFAULT FALSE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Results - Comprehensive assessment result storage and analysis
CREATE TABLE ai_eval_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_assessment_sessions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    assessment_type TEXT NOT NULL CHECK (assessment_type IN ('mcq', 'coding', 'scenario')),
    total_score INTEGER CHECK (total_score >= 0 AND total_score <= 100),
    mcq_score INTEGER CHECK (mcq_score >= 0 AND mcq_score <= 100),
    coding_score INTEGER CHECK (coding_score >= 0 AND coding_score <= 100),
    scenario_score INTEGER CHECK (scenario_score >= 0 AND scenario_score <= 100),
    cri_score DECIMAL(10,4),
    percentile DECIMAL(5,2),
    time_taken_minutes INTEGER,
    completion_status TEXT NOT NULL CHECK (completion_status IN ('completed', 'partial', 'abandoned')),
    detailed_results JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- News and Jobs - Semantic search integration with vector embeddings
CREATE TABLE ai_eval_news_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('news', 'job')),
    source_url TEXT,
    embedding vector(1536), -- OpenAI ada-002 compatible
    tags TEXT[],
    published_at TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Resumes - User resume storage and analysis
CREATE TABLE ai_eval_resumes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    resume_text TEXT NOT NULL,
    parsed_data JSONB DEFAULT '{}',
    skills_extracted TEXT[],
    experience_years INTEGER,
    embedding vector(1536), -- For semantic matching
    analysis_results JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- STEP 5: INDEXES FOR PERFORMANCE OPTIMIZATION
-- ============================================================================

-- Assessment Sessions indexes
CREATE INDEX idx_ai_eval_sessions_user_id ON ai_eval_assessment_sessions(user_id);
CREATE INDEX idx_ai_eval_sessions_status ON ai_eval_assessment_sessions(status);
CREATE INDEX idx_ai_eval_sessions_created_at ON ai_eval_assessment_sessions(created_at);
CREATE INDEX idx_ai_eval_sessions_type ON ai_eval_assessment_sessions(assessment_type);

-- MCQ Questions indexes
CREATE INDEX idx_ai_eval_mcq_questions_difficulty ON ai_eval_mcq_questions(difficulty);
CREATE INDEX idx_ai_eval_mcq_questions_category ON ai_eval_mcq_questions(category);
CREATE INDEX idx_ai_eval_mcq_questions_created_at ON ai_eval_mcq_questions(created_at);

-- MCQ Responses indexes
CREATE INDEX idx_ai_eval_mcq_responses_session_id ON ai_eval_mcq_responses(session_id);
CREATE INDEX idx_ai_eval_mcq_responses_user_id ON ai_eval_mcq_responses(user_id);
CREATE INDEX idx_ai_eval_mcq_responses_question_id ON ai_eval_mcq_responses(question_id);
CREATE INDEX idx_ai_eval_mcq_responses_created_at ON ai_eval_mcq_responses(created_at);

-- Coding Problems indexes
CREATE INDEX idx_ai_eval_coding_problems_difficulty ON ai_eval_coding_problems(difficulty);
CREATE INDEX idx_ai_eval_coding_problems_language ON ai_eval_coding_problems(language);
CREATE INDEX idx_ai_eval_coding_problems_created_at ON ai_eval_coding_problems(created_at);

-- Code Submissions indexes
CREATE INDEX idx_ai_eval_code_submissions_session_id ON ai_eval_code_submissions(session_id);
CREATE INDEX idx_ai_eval_code_submissions_user_id ON ai_eval_code_submissions(user_id);
CREATE INDEX idx_ai_eval_code_submissions_problem_id ON ai_eval_code_submissions(problem_id);
CREATE INDEX idx_ai_eval_code_submissions_status ON ai_eval_code_submissions(status);
CREATE INDEX idx_ai_eval_code_submissions_created_at ON ai_eval_code_submissions(created_at);

-- Scenarios indexes
CREATE INDEX idx_ai_eval_scenarios_difficulty ON ai_eval_scenarios(difficulty);
CREATE INDEX idx_ai_eval_scenarios_category ON ai_eval_scenarios(category);
CREATE INDEX idx_ai_eval_scenarios_created_at ON ai_eval_scenarios(created_at);

-- Scenario Responses indexes
CREATE INDEX idx_ai_eval_scenario_responses_session_id ON ai_eval_scenario_responses(session_id);
CREATE INDEX idx_ai_eval_scenario_responses_user_id ON ai_eval_scenario_responses(user_id);
CREATE INDEX idx_ai_eval_scenario_responses_scenario_id ON ai_eval_scenario_responses(scenario_id);
CREATE INDEX idx_ai_eval_scenario_responses_status ON ai_eval_scenario_responses(evaluation_status);
CREATE INDEX idx_ai_eval_scenario_responses_created_at ON ai_eval_scenario_responses(created_at);

-- Warnings indexes
CREATE INDEX idx_ai_eval_warnings_user_id ON ai_eval_warnings(user_id);
CREATE INDEX idx_ai_eval_warnings_session_id ON ai_eval_warnings(session_id);
CREATE INDEX idx_ai_eval_warnings_severity ON ai_eval_warnings(severity);
CREATE INDEX idx_ai_eval_warnings_created_at ON ai_eval_warnings(created_at);

-- Access Control indexes
CREATE INDEX idx_ai_eval_access_user_id ON ai_eval_access(user_id);
CREATE INDEX idx_ai_eval_access_level ON ai_eval_access(access_level);
CREATE INDEX idx_ai_eval_access_expires_at ON ai_eval_access(expires_at);

-- Results indexes
CREATE INDEX idx_ai_eval_results_session_id ON ai_eval_results(session_id);
CREATE INDEX idx_ai_eval_results_user_id ON ai_eval_results(user_id);
CREATE INDEX idx_ai_eval_results_type ON ai_eval_results(assessment_type);
CREATE INDEX idx_ai_eval_results_created_at ON ai_eval_results(created_at);
CREATE INDEX idx_ai_eval_results_cri_score ON ai_eval_results(cri_score);

-- News and Jobs indexes
CREATE INDEX idx_ai_eval_news_jobs_type ON ai_eval_news_jobs(type);
CREATE INDEX idx_ai_eval_news_jobs_published_at ON ai_eval_news_jobs(published_at);
CREATE INDEX idx_ai_eval_news_jobs_created_at ON ai_eval_news_jobs(created_at);

-- Resumes indexes
CREATE INDEX idx_ai_eval_resumes_user_id ON ai_eval_resumes(user_id);
CREATE INDEX idx_ai_eval_resumes_created_at ON ai_eval_resumes(created_at);

-- JSONB indexes for metadata searches
CREATE INDEX idx_ai_eval_sessions_metadata ON ai_eval_assessment_sessions USING GIN (metadata);
CREATE INDEX idx_ai_eval_mcq_questions_metadata ON ai_eval_mcq_questions USING GIN (metadata);
CREATE INDEX idx_ai_eval_coding_problems_metadata ON ai_eval_coding_problems USING GIN (metadata);
CREATE INDEX idx_ai_eval_scenarios_metadata ON ai_eval_scenarios USING GIN (metadata);

-- Vector similarity indexes (if pgvector is available)
CREATE INDEX idx_ai_eval_news_jobs_embedding ON ai_eval_news_jobs USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_ai_eval_resumes_embedding ON ai_eval_resumes USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- ============================================================================
-- STEP 6: ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE ai_eval_assessment_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_mcq_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_mcq_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_coding_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_code_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_scenario_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_warnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_scoring_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_news_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_resumes ENABLE ROW LEVEL SECURITY;

-- Assessment Sessions policies
CREATE POLICY "Users can view their own sessions" ON ai_eval_assessment_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own sessions" ON ai_eval_assessment_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own sessions" ON ai_eval_assessment_sessions
    FOR UPDATE USING (auth.uid() = user_id);

-- MCQ Questions policies (read-only for users)
CREATE POLICY "Users can view MCQ questions" ON ai_eval_mcq_questions
    FOR SELECT USING (true);

-- MCQ Responses policies
CREATE POLICY "Users can view their own responses" ON ai_eval_mcq_responses
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own responses" ON ai_eval_mcq_responses
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Coding Problems policies (read-only for users)
CREATE POLICY "Users can view coding problems" ON ai_eval_coding_problems
    FOR SELECT USING (true);

-- Code Submissions policies
CREATE POLICY "Users can view their own submissions" ON ai_eval_code_submissions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own submissions" ON ai_eval_code_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own submissions" ON ai_eval_code_submissions
    FOR UPDATE USING (auth.uid() = user_id);

-- Scenarios policies (read-only for users)
CREATE POLICY "Users can view scenarios" ON ai_eval_scenarios
    FOR SELECT USING (true);

-- Scenario Responses policies
CREATE POLICY "Users can view their own scenario responses" ON ai_eval_scenario_responses
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own scenario responses" ON ai_eval_scenario_responses
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own scenario responses" ON ai_eval_scenario_responses
    FOR UPDATE USING (auth.uid() = user_id);

-- Warnings policies
CREATE POLICY "Users can view their own warnings" ON ai_eval_warnings
    FOR SELECT USING (auth.uid() = user_id);

-- Access Control policies
CREATE POLICY "Users can view their own access" ON ai_eval_access
    FOR SELECT USING (auth.uid() = user_id);

-- Scoring Config policies (read-only for users)
CREATE POLICY "Users can view active scoring config" ON ai_eval_scoring_config
    FOR SELECT USING (is_active = true);

-- Results policies
CREATE POLICY "Users can view their own results" ON ai_eval_results
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own results" ON ai_eval_results
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- News and Jobs policies (read-only for users)
CREATE POLICY "Users can view news and jobs" ON ai_eval_news_jobs
    FOR SELECT USING (true);

-- Resumes policies
CREATE POLICY "Users can view their own resumes" ON ai_eval_resumes
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own resumes" ON ai_eval_resumes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own resumes" ON ai_eval_resumes
    FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- STEP 7: UTILITY FUNCTIONS
-- ============================================================================

-- Function to validate session integrity
CREATE OR REPLACE FUNCTION ai_eval_validate_session_integrity(session_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Check if session exists and is valid
    RETURN EXISTS (
        SELECT 1 FROM ai_eval_assessment_sessions 
        WHERE id = session_uuid 
        AND status IN ('active', 'paused')
        AND started_at <= NOW()
    );
END;
$$;

-- Function to calculate CRI score
CREATE OR REPLACE FUNCTION ai_eval_calculate_cri_score(
    p_mcq_score INTEGER,
    p_coding_score INTEGER,
    p_scenario_score INTEGER,
    p_config_id UUID DEFAULT NULL
)
RETURNS DECIMAL(10,4)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_mf_factor DECIMAL(5,4) := 0.33;
    v_balance_factor DECIMAL(5,4) := 0.34;
    v_composite_weight DECIMAL(5,4) := 0.33;
    v_cri_score DECIMAL(10,4);
BEGIN
    -- Get configuration if provided
    IF p_config_id IS NOT NULL THEN
        SELECT mf_factor, balance_factor, composite_weight
        INTO v_mf_factor, v_balance_factor, v_composite_weight
        FROM ai_eval_scoring_config
        WHERE id = p_config_id AND is_active = true;
    END IF;
    
    -- Calculate CRI score using the formula
    v_cri_score := (
        COALESCE(p_mcq_score, 0) * v_mf_factor +
        COALESCE(p_coding_score, 0) * v_balance_factor +
        COALESCE(p_scenario_score, 0) * v_composite_weight
    );
    
    RETURN v_cri_score;
END;
$$;

-- Function to update timestamps automatically
CREATE OR REPLACE FUNCTION ai_eval_update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- ============================================================================
-- STEP 8: TRIGGERS FOR AUTOMATIC TIMESTAMP UPDATES
-- ============================================================================

-- Create triggers for updated_at columns
CREATE TRIGGER ai_eval_sessions_updated_at
    BEFORE UPDATE ON ai_eval_assessment_sessions
    FOR EACH ROW EXECUTE FUNCTION ai_eval_update_updated_at_column();

CREATE TRIGGER ai_eval_mcq_questions_updated_at
    BEFORE UPDATE ON ai_eval_mcq_questions
    FOR EACH ROW EXECUTE FUNCTION ai_eval_update_updated_at_column();

CREATE TRIGGER ai_eval_coding_problems_updated_at
    BEFORE UPDATE ON ai_eval_coding_problems
    FOR EACH ROW EXECUTE FUNCTION ai_eval_update_updated_at_column();

CREATE TRIGGER ai_eval_scenarios_updated_at
    BEFORE UPDATE ON ai_eval_scenarios
    FOR EACH ROW EXECUTE FUNCTION ai_eval_update_updated_at_column();

CREATE TRIGGER ai_eval_scenario_responses_updated_at
    BEFORE UPDATE ON ai_eval_scenario_responses
    FOR EACH ROW EXECUTE FUNCTION ai_eval_update_updated_at_column();

CREATE TRIGGER ai_eval_access_updated_at
    BEFORE UPDATE ON ai_eval_access
    FOR EACH ROW EXECUTE FUNCTION ai_eval_update_updated_at_column();

CREATE TRIGGER ai_eval_scoring_config_updated_at
    BEFORE UPDATE ON ai_eval_scoring_config
    FOR EACH ROW EXECUTE FUNCTION ai_eval_update_updated_at_column();

CREATE TRIGGER ai_eval_resumes_updated_at
    BEFORE UPDATE ON ai_eval_resumes
    FOR EACH ROW EXECUTE FUNCTION ai_eval_update_updated_at_column();

-- ============================================================================
-- STEP 9: INITIAL DATA SETUP
-- ============================================================================

-- Insert default scoring configuration
INSERT INTO ai_eval_scoring_config (config_name, mf_factor, balance_factor, composite_weight, is_active, description)
VALUES (
    'default_cri_config',
    0.33,
    0.34,
    0.33,
    true,
    'Default CRI scoring configuration with balanced weights'
) ON CONFLICT (config_name) DO NOTHING;

-- ============================================================================
-- STEP 10: COMMENTS FOR DOCUMENTATION
-- ============================================================================

-- Table comments
COMMENT ON TABLE ai_eval_assessment_sessions IS 'Central coordination of all assessment activities with session management';
COMMENT ON TABLE ai_eval_mcq_questions IS 'Multiple choice questions with 4-option format and difficulty levels';
COMMENT ON TABLE ai_eval_mcq_responses IS 'User responses to MCQ questions with timing and correctness tracking';
COMMENT ON TABLE ai_eval_coding_problems IS 'Programming challenges with test cases and execution parameters';
COMMENT ON TABLE ai_eval_code_submissions IS 'User code submissions with execution results and performance metrics';
COMMENT ON TABLE ai_eval_scenarios IS 'Real-world scenario assessments with AI evaluation criteria';
COMMENT ON TABLE ai_eval_scenario_responses IS 'User responses to scenarios with AI-powered evaluation';
COMMENT ON TABLE ai_eval_warnings IS 'Anti-cheat detection and security violation tracking';
COMMENT ON TABLE ai_eval_access IS 'Premium access management and feature gating control';
COMMENT ON TABLE ai_eval_scoring_config IS 'Configurable CRI calculation parameters and scoring weights';
COMMENT ON TABLE ai_eval_results IS 'Comprehensive assessment results with CRI scores and percentiles';
COMMENT ON TABLE ai_eval_news_jobs IS 'News and job postings with semantic search via vector embeddings';
COMMENT ON TABLE ai_eval_resumes IS 'User resume storage with parsed data and semantic matching';

-- Function comments
COMMENT ON FUNCTION ai_eval_validate_session_integrity(UUID) IS 'Validates if an assessment session is active and valid';
COMMENT ON FUNCTION ai_eval_calculate_cri_score(INTEGER, INTEGER, INTEGER, UUID) IS 'Calculates CRI score using configurable weights';
COMMENT ON FUNCTION ai_eval_update_updated_at_column() IS 'Trigger function to automatically update updated_at timestamps';

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Verify all tables were created
SELECT 
    schemaname,
    tablename,
    tableowner
FROM pg_tables 
WHERE tablename LIKE 'ai_eval_%'
ORDER BY tablename;

-- Verify all indexes were created
SELECT 
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename LIKE 'ai_eval_%'
ORDER BY tablename, indexname;

-- Verify RLS is enabled
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename LIKE 'ai_eval_%'
ORDER BY tablename;

-- Success message
SELECT 'AI Evaluation Simple Schema setup completed successfully!' as status;