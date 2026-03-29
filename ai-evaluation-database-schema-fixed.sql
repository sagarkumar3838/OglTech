-- AI Evaluation System Database Schema - FIXED VERSION
-- Complete isolation with ai_eval_ prefix for all tables
-- Comprehensive Row Level Security (RLS) policies
-- Optimized indexes and constraints for performance

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- ============================================================================
-- ADMIN PROFILES TABLE (Required for admin policies)
-- ============================================================================

-- Create admin profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS user_profiles (
    profile_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin', 'moderator')),
    display_name VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on user_profiles
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- User profiles policies
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- CORE ASSESSMENT TABLES
-- ============================================================================

-- Assessment Sessions - Core session management
CREATE TABLE ai_eval_sessions (
    session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    assessment_type VARCHAR(20) NOT NULL CHECK (assessment_type IN ('mcq', 'coding', 'scenario')),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'terminated')),
    start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    end_time TIMESTAMPTZ,
    time_limit_minutes INTEGER NOT NULL,
    integrity_score DECIMAL(3,2) DEFAULT 1.0 CHECK (integrity_score >= 0 AND integrity_score <= 1),
    skill_area VARCHAR(100),
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- MCQ Questions and Responses
CREATE TABLE ai_eval_mcq_questions (
    question_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    options JSONB NOT NULL CHECK (jsonb_array_length(options) = 4),
    correct_answer INTEGER NOT NULL CHECK (correct_answer BETWEEN 0 AND 3),
    explanation TEXT,
    difficulty_score DECIMAL(3,2) CHECK (difficulty_score >= 0 AND difficulty_score <= 1),
    topic_tags TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_eval_mcq_responses (
    response_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES ai_eval_mcq_questions(question_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    selected_answer INTEGER CHECK (selected_answer BETWEEN 0 AND 3),
    is_correct BOOLEAN,
    response_time_seconds INTEGER CHECK (response_time_seconds >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Coding Problems and Submissions
CREATE TABLE ai_eval_coding_problems (
    problem_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    test_cases JSONB NOT NULL,
    constraints TEXT[],
    starter_code JSONB, -- language -> code mapping
    max_execution_time INTEGER DEFAULT 10, -- seconds
    memory_limit INTEGER DEFAULT 128, -- MB
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_eval_code_submissions (
    submission_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID NOT NULL REFERENCES ai_eval_coding_problems(problem_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    source_code TEXT NOT NULL,
    language VARCHAR(50) NOT NULL,
    execution_result JSONB,
    ai_evaluation JSONB,
    score DECIMAL(5,2) CHECK (score >= 0 AND score <= 100),
    execution_time_ms INTEGER,
    memory_used_kb INTEGER,
    submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scenario Questions and Responses
CREATE TABLE ai_eval_scenarios (
    scenario_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    context TEXT,
    media_attachments JSONB,
    evaluation_criteria JSONB NOT NULL,
    max_response_length INTEGER DEFAULT 5000,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_eval_scenario_responses (
    response_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scenario_id UUID NOT NULL REFERENCES ai_eval_scenarios(scenario_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    response_text TEXT NOT NULL,
    ai_evaluation JSONB,
    score DECIMAL(5,2) CHECK (score >= 0 AND score <= 100),
    word_count INTEGER,
    submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- SECURITY AND MONITORING TABLES
-- ============================================================================

-- Anti-Cheat Violations
CREATE TABLE ai_eval_warnings (
    warning_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    violation_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    evidence JSONB,
    action_taken VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Premium Access Control
CREATE TABLE ai_eval_access (
    access_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    has_premium_access BOOLEAN NOT NULL DEFAULT FALSE,
    granted_by UUID REFERENCES auth.users(id),
    granted_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    access_level VARCHAR(20) DEFAULT 'basic' CHECK (access_level IN ('basic', 'premium', 'enterprise')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- AI AND ANALYTICS TABLES
-- ============================================================================

-- CRI Scoring Configuration
CREATE TABLE ai_eval_scoring_config (
    config_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_name VARCHAR(100) NOT NULL UNIQUE,
    mf_factor DECIMAL(3,2) NOT NULL DEFAULT 1.0 CHECK (mf_factor > 0),
    balance_factor DECIMAL(3,2) NOT NULL DEFAULT 1.0 CHECK (balance_factor > 0),
    mcq_weight DECIMAL(3,2) NOT NULL DEFAULT 0.33 CHECK (mcq_weight >= 0 AND mcq_weight <= 1),
    coding_weight DECIMAL(3,2) NOT NULL DEFAULT 0.34 CHECK (coding_weight >= 0 AND coding_weight <= 1),
    scenario_weight DECIMAL(3,2) NOT NULL DEFAULT 0.33 CHECK (scenario_weight >= 0 AND scenario_weight <= 1),
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT weights_sum_check CHECK (mcq_weight + coding_weight + scenario_weight = 1.0)
);

-- Assessment Results and Scores
CREATE TABLE ai_eval_results (
    result_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    mcq_score DECIMAL(5,2) CHECK (mcq_score >= 0 AND mcq_score <= 100),
    coding_score DECIMAL(5,2) CHECK (coding_score >= 0 AND coding_score <= 100),
    scenario_score DECIMAL(5,2) CHECK (scenario_score >= 0 AND scenario_score <= 100),
    composite_score DECIMAL(5,2) CHECK (composite_score >= 0 AND composite_score <= 100),
    cri_score DECIMAL(5,2) CHECK (cri_score >= 0 AND cri_score <= 100),
    scoring_config_id UUID REFERENCES ai_eval_scoring_config(config_id),
    performance_percentile DECIMAL(5,2) CHECK (performance_percentile >= 0 AND performance_percentile <= 100),
    completed_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(session_id) -- One result per session
);

-- Resume Processing
CREATE TABLE ai_eval_resumes (
    resume_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_size_bytes INTEGER,
    parsed_data JSONB,
    skills_extracted TEXT[],
    experience_level VARCHAR(50),
    ai_analysis JSONB,
    processing_status VARCHAR(20) DEFAULT 'pending' CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')),
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    processed_at TIMESTAMPTZ
);

-- News and Job Integration
CREATE TABLE ai_eval_news_jobs (
    item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_type VARCHAR(20) NOT NULL CHECK (item_type IN ('news', 'job')),
    title VARCHAR(500) NOT NULL,
    description TEXT,
    url TEXT NOT NULL,
    source VARCHAR(100),
    skills_required TEXT[],
    experience_level VARCHAR(50),
    location VARCHAR(200),
    salary_range VARCHAR(100),
    embeddings VECTOR(1536), -- For semantic search
    relevance_score DECIMAL(3,2),
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- PERFORMANCE INDEXES
-- ============================================================================

-- User profiles indexes
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_user_profiles_role ON user_profiles(role);

-- Sessions indexes
CREATE INDEX idx_ai_eval_sessions_user_id ON ai_eval_sessions(user_id);
CREATE INDEX idx_ai_eval_sessions_status ON ai_eval_sessions(status);
CREATE INDEX idx_ai_eval_sessions_type ON ai_eval_sessions(assessment_type);
CREATE INDEX idx_ai_eval_sessions_created_at ON ai_eval_sessions(created_at);

-- MCQ indexes
CREATE INDEX idx_ai_eval_mcq_questions_session_id ON ai_eval_mcq_questions(session_id);
CREATE INDEX idx_ai_eval_mcq_responses_user_id ON ai_eval_mcq_responses(user_id);
CREATE INDEX idx_ai_eval_mcq_responses_question_id ON ai_eval_mcq_responses(question_id);

-- Coding indexes
CREATE INDEX idx_ai_eval_coding_problems_session_id ON ai_eval_coding_problems(session_id);
CREATE INDEX idx_ai_eval_code_submissions_user_id ON ai_eval_code_submissions(user_id);
CREATE INDEX idx_ai_eval_code_submissions_problem_id ON ai_eval_code_submissions(problem_id);

-- Scenario indexes
CREATE INDEX idx_ai_eval_scenarios_session_id ON ai_eval_scenarios(session_id);
CREATE INDEX idx_ai_eval_scenario_responses_user_id ON ai_eval_scenario_responses(user_id);
CREATE INDEX idx_ai_eval_scenario_responses_scenario_id ON ai_eval_scenario_responses(scenario_id);

-- Security and monitoring indexes
CREATE INDEX idx_ai_eval_warnings_user_id ON ai_eval_warnings(user_id);
CREATE INDEX idx_ai_eval_warnings_session_id ON ai_eval_warnings(session_id);
CREATE INDEX idx_ai_eval_warnings_created_at ON ai_eval_warnings(created_at);
CREATE INDEX idx_ai_eval_access_user_id ON ai_eval_access(user_id);

-- Analytics indexes
CREATE INDEX idx_ai_eval_results_user_id ON ai_eval_results(user_id);
CREATE INDEX idx_ai_eval_results_completed_at ON ai_eval_results(completed_at);
CREATE INDEX idx_ai_eval_resumes_user_id ON ai_eval_resumes(user_id);
CREATE INDEX idx_ai_eval_news_jobs_type ON ai_eval_news_jobs(item_type);
CREATE INDEX idx_ai_eval_news_jobs_published_at ON ai_eval_news_jobs(published_at);

-- Vector similarity search index
CREATE INDEX idx_ai_eval_news_jobs_embeddings ON ai_eval_news_jobs USING ivfflat (embeddings vector_cosine_ops);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all ai_eval tables
ALTER TABLE ai_eval_sessions ENABLE ROW LEVEL SECURITY;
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
ALTER TABLE ai_eval_resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_news_jobs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- USER ACCESS POLICIES (Users can only see their own data)
-- ============================================================================

-- Sessions policies
CREATE POLICY "Users can view own sessions" ON ai_eval_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" ON ai_eval_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions" ON ai_eval_sessions
    FOR UPDATE USING (auth.uid() = user_id);

-- MCQ policies
CREATE POLICY "Users can view questions from own sessions" ON ai_eval_mcq_questions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM ai_eval_sessions 
            WHERE session_id = ai_eval_mcq_questions.session_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view own MCQ responses" ON ai_eval_mcq_responses
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own MCQ responses" ON ai_eval_mcq_responses
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Coding policies
CREATE POLICY "Users can view coding problems from own sessions" ON ai_eval_coding_problems
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM ai_eval_sessions 
            WHERE session_id = ai_eval_coding_problems.session_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view own code submissions" ON ai_eval_code_submissions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own code submissions" ON ai_eval_code_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Scenario policies
CREATE POLICY "Users can view scenarios from own sessions" ON ai_eval_scenarios
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM ai_eval_sessions 
            WHERE session_id = ai_eval_scenarios.session_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view own scenario responses" ON ai_eval_scenario_responses
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own scenario responses" ON ai_eval_scenario_responses
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Warnings policies
CREATE POLICY "Users can view own warnings" ON ai_eval_warnings
    FOR SELECT USING (auth.uid() = user_id);

-- Access control policies
CREATE POLICY "Users can view own access" ON ai_eval_access
    FOR SELECT USING (auth.uid() = user_id);

-- Results policies
CREATE POLICY "Users can view own results" ON ai_eval_results
    FOR SELECT USING (auth.uid() = user_id);

-- Resume policies
CREATE POLICY "Users can view own resumes" ON ai_eval_resumes
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own resumes" ON ai_eval_resumes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own resumes" ON ai_eval_resumes
    FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- PREMIUM ACCESS POLICIES
-- ============================================================================

-- Premium access enforcement for sessions
CREATE POLICY "Premium users only for sessions" ON ai_eval_sessions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM ai_eval_access 
            WHERE user_id = auth.uid() 
            AND has_premium_access = TRUE
            AND (expires_at IS NULL OR expires_at > NOW())
        )
    );

-- News and jobs are publicly readable but require premium for personalization
CREATE POLICY "Public read access for news and jobs" ON ai_eval_news_jobs
    FOR SELECT USING (true);

-- ============================================================================
-- ADMIN ACCESS POLICIES
-- ============================================================================

-- Admin can view all data (using the user_profiles table we created)
CREATE POLICY "Admins can view all sessions" ON ai_eval_sessions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role = 'admin'
        )
    );

CREATE POLICY "Admins can manage access control" ON ai_eval_access
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role = 'admin'
        )
    );

CREATE POLICY "Admins can manage scoring config" ON ai_eval_scoring_config
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role = 'admin'
        )
    );

CREATE POLICY "Admins can view all results" ON ai_eval_results
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role = 'admin'
        )
    );

CREATE POLICY "Admins can view all warnings" ON ai_eval_warnings
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role = 'admin'
        )
    );

-- ============================================================================
-- SYSTEM FUNCTIONS AND TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_user_profiles_updated_at 
    BEFORE UPDATE ON user_profiles 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_eval_sessions_updated_at 
    BEFORE UPDATE ON ai_eval_sessions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_eval_access_updated_at 
    BEFORE UPDATE ON ai_eval_access 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_eval_scoring_config_updated_at 
    BEFORE UPDATE ON ai_eval_scoring_config 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_eval_news_jobs_updated_at 
    BEFORE UPDATE ON ai_eval_news_jobs 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- UTILITY FUNCTIONS
-- ============================================================================

-- Function to validate session integrity
CREATE OR REPLACE FUNCTION validate_session_integrity(session_uuid UUID)
RETURNS BOOLEAN AS $$
DECLARE
    violation_count INTEGER;
    integrity_threshold DECIMAL(3,2) := 0.7;
BEGIN
    SELECT COUNT(*) INTO violation_count
    FROM ai_eval_warnings
    WHERE session_id = session_uuid
    AND severity IN ('high', 'critical');
    
    RETURN (violation_count = 0 OR 
            (SELECT integrity_score FROM ai_eval_sessions WHERE session_id = session_uuid) >= integrity_threshold);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate CRI score
CREATE OR REPLACE FUNCTION calculate_cri_score(
    mcq_score DECIMAL(5,2),
    coding_score DECIMAL(5,2),
    scenario_score DECIMAL(5,2),
    config_id UUID
) RETURNS DECIMAL(5,2) AS $$
DECLARE
    config_record RECORD;
    weighted_score DECIMAL(5,2);
    cri_result DECIMAL(5,2);
BEGIN
    SELECT * INTO config_record
    FROM ai_eval_scoring_config
    WHERE config_id = calculate_cri_score.config_id
    AND is_active = TRUE;
    
    IF NOT FOUND THEN
        -- Use default weights if no config found
        weighted_score := (COALESCE(mcq_score, 0) * 0.33 + 
                          COALESCE(coding_score, 0) * 0.34 + 
                          COALESCE(scenario_score, 0) * 0.33);
        RETURN weighted_score;
    END IF;
    
    weighted_score := (COALESCE(mcq_score, 0) * config_record.mcq_weight + 
                      COALESCE(coding_score, 0) * config_record.coding_weight + 
                      COALESCE(scenario_score, 0) * config_record.scenario_weight);
    
    cri_result := weighted_score * config_record.mf_factor * config_record.balance_factor;
    
    -- Ensure result is within bounds
    RETURN LEAST(GREATEST(cri_result, 0), 100);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create admin user
CREATE OR REPLACE FUNCTION create_admin_user(admin_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    INSERT INTO user_profiles (user_id, role, display_name)
    VALUES (admin_user_id, 'admin', 'System Administrator')
    ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- INITIAL DATA SETUP
-- ============================================================================

-- Insert default scoring configuration
INSERT INTO ai_eval_scoring_config (profile_name, mf_factor, balance_factor, mcq_weight, coding_weight, scenario_weight, is_active)
VALUES ('default', 1.0, 1.0, 0.33, 0.34, 0.33, TRUE)
ON CONFLICT (profile_name) DO NOTHING;

-- ============================================================================
-- SCHEMA VALIDATION AND COMMENTS
-- ============================================================================

COMMENT ON TABLE user_profiles IS 'User profiles with role-based access control';
COMMENT ON TABLE ai_eval_sessions IS 'Core assessment session management with complete isolation';
COMMENT ON TABLE ai_eval_mcq_questions IS 'Multiple choice questions with 4 options each';
COMMENT ON TABLE ai_eval_mcq_responses IS 'User responses to MCQ questions with timing';
COMMENT ON TABLE ai_eval_coding_problems IS 'Programming challenges with test cases';
COMMENT ON TABLE ai_eval_code_submissions IS 'Code submissions with execution results';
COMMENT ON TABLE ai_eval_scenarios IS 'Scenario-based questions with multimedia support';
COMMENT ON TABLE ai_eval_scenario_responses IS 'Long-form responses to scenarios';
COMMENT ON TABLE ai_eval_warnings IS 'Anti-cheat violation tracking';
COMMENT ON TABLE ai_eval_access IS 'Premium access control with expiration';
COMMENT ON TABLE ai_eval_scoring_config IS 'Configurable CRI scoring parameters';
COMMENT ON TABLE ai_eval_results IS 'Comprehensive assessment results and scores';
COMMENT ON TABLE ai_eval_resumes IS 'Resume processing and AI analysis';
COMMENT ON TABLE ai_eval_news_jobs IS 'News and job integration with vector embeddings';

-- Schema setup complete
SELECT 'AI Evaluation System database schema created successfully with 13 isolated tables and comprehensive RLS policies' AS status;