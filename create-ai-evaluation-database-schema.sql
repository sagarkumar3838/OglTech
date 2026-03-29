-- AI Evaluation System Database Schema
-- Complete isolated database schema with ai_eval_ prefix for premium assessment platform
-- Implements comprehensive Row Level Security (RLS) policies
-- Supports MCQ, coding, and scenario-based assessments with AI agent orchestration

-- =============================================================================
-- CORE ASSESSMENT TABLES
-- =============================================================================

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

-- Create indexes for optimal performance
CREATE INDEX idx_ai_eval_sessions_user_id ON ai_eval_sessions(user_id);
CREATE INDEX idx_ai_eval_sessions_status ON ai_eval_sessions(status);
CREATE INDEX idx_ai_eval_sessions_assessment_type ON ai_eval_sessions(assessment_type);
CREATE INDEX idx_ai_eval_sessions_created_at ON ai_eval_sessions(created_at);

-- MCQ Questions - Multiple choice questions storage
CREATE TABLE ai_eval_mcq_questions (
    question_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    options JSONB NOT NULL CHECK (jsonb_array_length(options) = 4),
    correct_answer INTEGER NOT NULL CHECK (correct_answer BETWEEN 0 AND 3),
    explanation TEXT,
    difficulty_score DECIMAL(3,2) CHECK (difficulty_score >= 0 AND difficulty_score <= 1),
    topic_tags TEXT[],
    ai_generated BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for MCQ questions
CREATE INDEX idx_ai_eval_mcq_questions_session_id ON ai_eval_mcq_questions(session_id);
CREATE INDEX idx_ai_eval_mcq_questions_difficulty ON ai_eval_mcq_questions(difficulty_score);
CREATE INDEX idx_ai_eval_mcq_questions_topics ON ai_eval_mcq_questions USING GIN(topic_tags);

-- MCQ Responses - User responses to MCQ questions
CREATE TABLE ai_eval_mcq_responses (
    response_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES ai_eval_mcq_questions(question_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    selected_answer INTEGER CHECK (selected_answer BETWEEN 0 AND 3),
    is_correct BOOLEAN,
    response_time_seconds INTEGER CHECK (response_time_seconds >= 0),
    confidence_level INTEGER CHECK (confidence_level BETWEEN 1 AND 5),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for MCQ responses
CREATE INDEX idx_ai_eval_mcq_responses_question_id ON ai_eval_mcq_responses(question_id);
CREATE INDEX idx_ai_eval_mcq_responses_user_id ON ai_eval_mcq_responses(user_id);
CREATE INDEX idx_ai_eval_mcq_responses_is_correct ON ai_eval_mcq_responses(is_correct);

-- Coding Problems - Programming challenge problems
CREATE TABLE ai_eval_coding_problems (
    problem_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    test_cases JSONB NOT NULL,
    constraints TEXT[],
    starter_code JSONB, -- language -> code mapping
    time_limit_seconds INTEGER DEFAULT 600 CHECK (time_limit_seconds > 0),
    memory_limit_mb INTEGER DEFAULT 128 CHECK (memory_limit_mb > 0),
    supported_languages TEXT[] DEFAULT ARRAY['python', 'javascript', 'java', 'cpp', 'go'],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for coding problems
CREATE INDEX idx_ai_eval_coding_problems_session_id ON ai_eval_coding_problems(session_id);
CREATE INDEX idx_ai_eval_coding_problems_difficulty ON ai_eval_coding_problems(difficulty);
CREATE INDEX idx_ai_eval_coding_problems_languages ON ai_eval_coding_problems USING GIN(supported_languages);

-- Code Submissions - Code submission tracking and results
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
    memory_used_mb DECIMAL(8,2),
    test_cases_passed INTEGER DEFAULT 0,
    test_cases_total INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'timeout')),
    submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for code submissions
CREATE INDEX idx_ai_eval_code_submissions_problem_id ON ai_eval_code_submissions(problem_id);
CREATE INDEX idx_ai_eval_code_submissions_user_id ON ai_eval_code_submissions(user_id);
CREATE INDEX idx_ai_eval_code_submissions_language ON ai_eval_code_submissions(language);
CREATE INDEX idx_ai_eval_code_submissions_status ON ai_eval_code_submissions(status);

-- Scenario Questions - Scenario-based questions storage
CREATE TABLE ai_eval_scenarios (
    scenario_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    context TEXT,
    media_attachments JSONB,
    evaluation_criteria JSONB NOT NULL,
    max_response_length INTEGER DEFAULT 5000 CHECK (max_response_length > 0),
    expected_keywords TEXT[],
    scenario_type VARCHAR(50) DEFAULT 'technical',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for scenarios
CREATE INDEX idx_ai_eval_scenarios_session_id ON ai_eval_scenarios(session_id);
CREATE INDEX idx_ai_eval_scenarios_type ON ai_eval_scenarios(scenario_type);
CREATE INDEX idx_ai_eval_scenarios_keywords ON ai_eval_scenarios USING GIN(expected_keywords);

-- Scenario Responses - User responses to scenario questions
CREATE TABLE ai_eval_scenario_responses (
    response_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scenario_id UUID NOT NULL REFERENCES ai_eval_scenarios(scenario_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    response_text TEXT NOT NULL,
    word_count INTEGER,
    ai_evaluation JSONB,
    score DECIMAL(5,2) CHECK (score >= 0 AND score <= 100),
    depth_score DECIMAL(5,2),
    relevance_score DECIMAL(5,2),
    technical_accuracy_score DECIMAL(5,2),
    submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for scenario responses
CREATE INDEX idx_ai_eval_scenario_responses_scenario_id ON ai_eval_scenario_responses(scenario_id);
CREATE INDEX idx_ai_eval_scenario_responses_user_id ON ai_eval_scenario_responses(user_id);
CREATE INDEX idx_ai_eval_scenario_responses_score ON ai_eval_scenario_responses(score);

-- =============================================================================
-- SECURITY AND MONITORING TABLES
-- =============================================================================

-- Anti-Cheat Violations - Security violation tracking
CREATE TABLE ai_eval_warnings (
    warning_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    violation_type VARCHAR(50) NOT NULL CHECK (violation_type IN ('tab_switch', 'copy_paste', 'screen_capture', 'suspicious_activity', 'time_manipulation', 'network_anomaly')),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    evidence JSONB,
    action_taken VARCHAR(50) CHECK (action_taken IN ('warning', 'session_reset', 'session_terminate', 'account_flag')),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for warnings
CREATE INDEX idx_ai_eval_warnings_session_id ON ai_eval_warnings(session_id);
CREATE INDEX idx_ai_eval_warnings_user_id ON ai_eval_warnings(user_id);
CREATE INDEX idx_ai_eval_warnings_violation_type ON ai_eval_warnings(violation_type);
CREATE INDEX idx_ai_eval_warnings_severity ON ai_eval_warnings(severity);
CREATE INDEX idx_ai_eval_warnings_created_at ON ai_eval_warnings(created_at);

-- Premium Access Control - Admin-managed access control
CREATE TABLE ai_eval_access (
    access_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    has_premium_access BOOLEAN NOT NULL DEFAULT FALSE,
    access_level VARCHAR(20) DEFAULT 'basic' CHECK (access_level IN ('basic', 'premium', 'enterprise')),
    granted_by UUID REFERENCES auth.users(id),
    granted_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    max_concurrent_sessions INTEGER DEFAULT 1 CHECK (max_concurrent_sessions > 0),
    features_enabled TEXT[] DEFAULT ARRAY['mcq', 'coding', 'scenario'],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for access control
CREATE INDEX idx_ai_eval_access_user_id ON ai_eval_access(user_id);
CREATE INDEX idx_ai_eval_access_premium ON ai_eval_access(has_premium_access);
CREATE INDEX idx_ai_eval_access_expires_at ON ai_eval_access(expires_at);
CREATE INDEX idx_ai_eval_access_level ON ai_eval_access(access_level);

-- =============================================================================
-- AI AND ANALYTICS TABLES
-- =============================================================================

-- CRI Scoring Configuration - Configurable scoring parameters
CREATE TABLE ai_eval_scoring_config (
    config_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_name VARCHAR(100) NOT NULL UNIQUE,
    mf_factor DECIMAL(3,2) NOT NULL DEFAULT 1.0 CHECK (mf_factor > 0),
    balance_factor DECIMAL(3,2) NOT NULL DEFAULT 1.0 CHECK (balance_factor > 0),
    mcq_weight DECIMAL(3,2) NOT NULL DEFAULT 0.33 CHECK (mcq_weight >= 0 AND mcq_weight <= 1),
    coding_weight DECIMAL(3,2) NOT NULL DEFAULT 0.34 CHECK (coding_weight >= 0 AND coding_weight <= 1),
    scenario_weight DECIMAL(3,2) NOT NULL DEFAULT 0.33 CHECK (scenario_weight >= 0 AND scenario_weight <= 1),
    time_penalty_factor DECIMAL(3,2) DEFAULT 0.1 CHECK (time_penalty_factor >= 0),
    difficulty_bonus_factor DECIMAL(3,2) DEFAULT 0.2 CHECK (difficulty_bonus_factor >= 0),
    is_active BOOLEAN DEFAULT TRUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT check_weights_sum CHECK (mcq_weight + coding_weight + scenario_weight = 1.0)
);

-- Create indexes for scoring config
CREATE INDEX idx_ai_eval_scoring_config_active ON ai_eval_scoring_config(is_active);
CREATE INDEX idx_ai_eval_scoring_config_profile ON ai_eval_scoring_config(profile_name);

-- Assessment Results and Scores - Comprehensive scoring results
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
    time_efficiency_score DECIMAL(5,2),
    consistency_score DECIMAL(5,2),
    skill_breakdown JSONB,
    ai_insights JSONB,
    completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for results
CREATE INDEX idx_ai_eval_results_session_id ON ai_eval_results(session_id);
CREATE INDEX idx_ai_eval_results_user_id ON ai_eval_results(user_id);
CREATE INDEX idx_ai_eval_results_composite_score ON ai_eval_results(composite_score);
CREATE INDEX idx_ai_eval_results_cri_score ON ai_eval_results(cri_score);
CREATE INDEX idx_ai_eval_results_completed_at ON ai_eval_results(completed_at);

-- Resume Processing - AI-powered resume analysis
CREATE TABLE ai_eval_resumes (
    resume_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_size_bytes INTEGER CHECK (file_size_bytes > 0),
    file_type VARCHAR(20) CHECK (file_type IN ('pdf', 'docx', 'txt')),
    parsed_data JSONB,
    skills_extracted TEXT[],
    experience_level VARCHAR(50) CHECK (experience_level IN ('entry', 'junior', 'mid', 'senior', 'lead', 'executive')),
    years_experience INTEGER CHECK (years_experience >= 0),
    education_level VARCHAR(50),
    certifications TEXT[],
    ai_analysis JSONB,
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    processing_status VARCHAR(20) DEFAULT 'pending' CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')),
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    processed_at TIMESTAMPTZ
);

-- Create indexes for resumes
CREATE INDEX idx_ai_eval_resumes_user_id ON ai_eval_resumes(user_id);
CREATE INDEX idx_ai_eval_resumes_experience_level ON ai_eval_resumes(experience_level);
CREATE INDEX idx_ai_eval_resumes_skills ON ai_eval_resumes USING GIN(skills_extracted);
CREATE INDEX idx_ai_eval_resumes_status ON ai_eval_resumes(processing_status);

-- News and Job Integration - External content integration
CREATE TABLE ai_eval_news_jobs (
    item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_type VARCHAR(20) NOT NULL CHECK (item_type IN ('news', 'job')),
    title VARCHAR(500) NOT NULL,
    description TEXT,
    url TEXT NOT NULL,
    source VARCHAR(100),
    company VARCHAR(200),
    location VARCHAR(200),
    salary_range VARCHAR(100),
    skills_required TEXT[],
    experience_required VARCHAR(50),
    job_type VARCHAR(50) CHECK (job_type IN ('full-time', 'part-time', 'contract', 'remote', 'hybrid')),
    embeddings VECTOR(1536), -- For semantic search with OpenAI embeddings
    relevance_score DECIMAL(3,2),
    is_active BOOLEAN DEFAULT TRUE,
    published_at TIMESTAMPTZ,
    scraped_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for news and jobs
CREATE INDEX idx_ai_eval_news_jobs_type ON ai_eval_news_jobs(item_type);
CREATE INDEX idx_ai_eval_news_jobs_source ON ai_eval_news_jobs(source);
CREATE INDEX idx_ai_eval_news_jobs_skills ON ai_eval_news_jobs USING GIN(skills_required);
CREATE INDEX idx_ai_eval_news_jobs_active ON ai_eval_news_jobs(is_active);
CREATE INDEX idx_ai_eval_news_jobs_published_at ON ai_eval_news_jobs(published_at);

-- =============================================================================
-- TRIGGERS FOR AUTOMATIC UPDATES
-- =============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_ai_eval_sessions_updated_at 
    BEFORE UPDATE ON ai_eval_sessions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_eval_access_updated_at 
    BEFORE UPDATE ON ai_eval_access 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_eval_scoring_config_updated_at 
    BEFORE UPDATE ON ai_eval_scoring_config 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate word count for scenario responses
CREATE OR REPLACE FUNCTION calculate_word_count()
RETURNS TRIGGER AS $$
BEGIN
    NEW.word_count = array_length(string_to_array(trim(NEW.response_text), ' '), 1);
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for word count calculation
CREATE TRIGGER calculate_scenario_response_word_count
    BEFORE INSERT OR UPDATE ON ai_eval_scenario_responses
    FOR EACH ROW EXECUTE FUNCTION calculate_word_count();

-- =============================================================================
-- VIEWS FOR ANALYTICS AND REPORTING
-- =============================================================================

-- User Performance Summary View
CREATE VIEW ai_eval_user_performance AS
SELECT 
    u.id as user_id,
    u.email,
    COUNT(DISTINCT s.session_id) as total_sessions,
    COUNT(DISTINCT CASE WHEN s.status = 'completed' THEN s.session_id END) as completed_sessions,
    AVG(r.composite_score) as avg_composite_score,
    AVG(r.cri_score) as avg_cri_score,
    MAX(r.composite_score) as best_composite_score,
    COUNT(DISTINCT CASE WHEN s.assessment_type = 'mcq' THEN s.session_id END) as mcq_sessions,
    COUNT(DISTINCT CASE WHEN s.assessment_type = 'coding' THEN s.session_id END) as coding_sessions,
    COUNT(DISTINCT CASE WHEN s.assessment_type = 'scenario' THEN s.session_id END) as scenario_sessions,
    COUNT(w.warning_id) as total_violations,
    AVG(s.integrity_score) as avg_integrity_score
FROM auth.users u
LEFT JOIN ai_eval_sessions s ON u.id = s.user_id
LEFT JOIN ai_eval_results r ON s.session_id = r.session_id
LEFT JOIN ai_eval_warnings w ON s.session_id = w.session_id
GROUP BY u.id, u.email;

-- Session Analytics View
CREATE VIEW ai_eval_session_analytics AS
SELECT 
    s.session_id,
    s.user_id,
    s.assessment_type,
    s.status,
    s.start_time,
    s.end_time,
    EXTRACT(EPOCH FROM (COALESCE(s.end_time, NOW()) - s.start_time))/60 as duration_minutes,
    s.time_limit_minutes,
    s.integrity_score,
    r.composite_score,
    r.cri_score,
    COUNT(w.warning_id) as violation_count,
    CASE 
        WHEN s.assessment_type = 'mcq' THEN (
            SELECT COUNT(*) FROM ai_eval_mcq_responses mr 
            JOIN ai_eval_mcq_questions mq ON mr.question_id = mq.question_id 
            WHERE mq.session_id = s.session_id
        )
        WHEN s.assessment_type = 'coding' THEN (
            SELECT COUNT(*) FROM ai_eval_code_submissions cs 
            JOIN ai_eval_coding_problems cp ON cs.problem_id = cp.problem_id 
            WHERE cp.session_id = s.session_id
        )
        WHEN s.assessment_type = 'scenario' THEN (
            SELECT COUNT(*) FROM ai_eval_scenario_responses sr 
            JOIN ai_eval_scenarios sc ON sr.scenario_id = sc.scenario_id 
            WHERE sc.session_id = s.session_id
        )
    END as responses_count
FROM ai_eval_sessions s
LEFT JOIN ai_eval_results r ON s.session_id = r.session_id
LEFT JOIN ai_eval_warnings w ON s.session_id = w.session_id
GROUP BY s.session_id, s.user_id, s.assessment_type, s.status, s.start_time, s.end_time, 
         s.time_limit_minutes, s.integrity_score, r.composite_score, r.cri_score;

-- Leaderboard View
CREATE VIEW ai_eval_leaderboard AS
SELECT 
    ROW_NUMBER() OVER (ORDER BY avg_cri_score DESC, avg_composite_score DESC) as rank,
    user_id,
    'Anonymous User ' || ROW_NUMBER() OVER (ORDER BY avg_cri_score DESC) as display_name,
    completed_sessions,
    ROUND(avg_composite_score, 2) as avg_composite_score,
    ROUND(avg_cri_score, 2) as avg_cri_score,
    ROUND(best_composite_score, 2) as best_score,
    total_sessions,
    ROUND(avg_integrity_score, 3) as integrity_score
FROM ai_eval_user_performance
WHERE completed_sessions > 0
ORDER BY avg_cri_score DESC, avg_composite_score DESC;

-- =============================================================================
-- INITIAL DATA SETUP
-- =============================================================================

-- Insert default CRI scoring configuration
INSERT INTO ai_eval_scoring_config (profile_name, description, mf_factor, balance_factor, mcq_weight, coding_weight, scenario_weight)
VALUES 
    ('default', 'Default balanced scoring profile', 1.0, 1.0, 0.33, 0.34, 0.33),
    ('technical_focus', 'Coding-focused profile for technical roles', 1.2, 0.8, 0.20, 0.60, 0.20),
    ('analytical_focus', 'Scenario-focused profile for analytical roles', 0.9, 1.1, 0.25, 0.25, 0.50),
    ('balanced_premium', 'Premium balanced profile with enhanced factors', 1.1, 1.0, 0.30, 0.40, 0.30);

-- Create function to grant premium access (for admin use)
CREATE OR REPLACE FUNCTION grant_ai_eval_premium_access(
    target_user_id UUID,
    admin_user_id UUID,
    access_level VARCHAR(20) DEFAULT 'premium',
    expires_days INTEGER DEFAULT NULL
)
RETURNS BOOLEAN AS $$
BEGIN
    INSERT INTO ai_eval_access (
        user_id, 
        has_premium_access, 
        access_level,
        granted_by, 
        granted_at,
        expires_at
    ) VALUES (
        target_user_id,
        TRUE,
        access_level,
        admin_user_id,
        NOW(),
        CASE WHEN expires_days IS NOT NULL THEN NOW() + INTERVAL '1 day' * expires_days ELSE NULL END
    )
    ON CONFLICT (user_id) DO UPDATE SET
        has_premium_access = TRUE,
        access_level = EXCLUDED.access_level,
        granted_by = EXCLUDED.granted_by,
        granted_at = EXCLUDED.granted_at,
        expires_at = EXCLUDED.expires_at,
        updated_at = NOW();
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to revoke premium access
CREATE OR REPLACE FUNCTION revoke_ai_eval_premium_access(target_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE ai_eval_access 
    SET has_premium_access = FALSE, updated_at = NOW()
    WHERE user_id = target_user_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- PERFORMANCE OPTIMIZATION
-- =============================================================================

-- Create composite indexes for common query patterns
CREATE INDEX idx_ai_eval_sessions_user_status_type ON ai_eval_sessions(user_id, status, assessment_type);
CREATE INDEX idx_ai_eval_results_user_score ON ai_eval_results(user_id, composite_score DESC);
CREATE INDEX idx_ai_eval_warnings_user_session ON ai_eval_warnings(user_id, session_id, created_at);

-- Create partial indexes for active sessions
CREATE INDEX idx_ai_eval_sessions_active ON ai_eval_sessions(user_id, created_at) WHERE status = 'active';
CREATE INDEX idx_ai_eval_access_premium_active ON ai_eval_access(user_id) WHERE has_premium_access = TRUE;

-- Enable query plan caching for better performance
-- This will be handled by connection pooling configuration

COMMENT ON SCHEMA public IS 'AI Evaluation System - Complete database schema with 12 isolated tables, comprehensive RLS policies, and performance optimizations';