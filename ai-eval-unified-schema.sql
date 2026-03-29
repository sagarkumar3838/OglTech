-- AI Evaluation Unified Schema - Complete Supabase Database Setup
-- This script unifies all assessment schemas into a single, robust, and isolated system.
-- Features: Complete database isolation, RLS policies, custom scoring functions, and automated monitoring.

-- ============================================================================
-- STEP 1: ENABLE REQUIRED EXTENSIONS
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS vector;

-- ============================================================================
-- STEP 2: CORE ASSESSMENT TABLES
-- ============================================================================

-- Assessment Sessions - Central coordination of all assessment activities
CREATE TABLE IF NOT EXISTS ai_eval_assessment_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    assessment_type TEXT NOT NULL CHECK (assessment_type IN ('mcq', 'coding', 'scenario')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'terminated')),
    skill TEXT,
    level TEXT CHECK (level IN ('beginner', 'intermediate', 'advanced', 'easy', 'medium', 'hard')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_activity TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    tab_switches INTEGER DEFAULT 0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- MCQ Questions - Multiple choice questions with 4-option format
CREATE TABLE IF NOT EXISTS ai_eval_mcq_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_answer TEXT NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard', 'beginner', 'intermediate', 'advanced')),
    category TEXT NOT NULL,
    explanation TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- MCQ Responses - User responses to multiple choice questions
CREATE TABLE IF NOT EXISTS ai_eval_mcq_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_assessment_sessions(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES ai_eval_mcq_questions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    selected_answer TEXT NOT NULL CHECK (selected_answer IN ('A', 'B', 'C', 'D')),
    is_correct BOOLEAN NOT NULL,
    response_time_ms INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Coding Problems - Programming challenges with execution and evaluation
CREATE TABLE IF NOT EXISTS ai_eval_coding_problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard', 'beginner', 'intermediate', 'advanced')),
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
CREATE TABLE IF NOT EXISTS ai_eval_code_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_assessment_sessions(id) ON DELETE CASCADE,
    problem_id UUID NOT NULL REFERENCES ai_eval_coding_problems(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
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
CREATE TABLE IF NOT EXISTS ai_eval_scenarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    scenario_text TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard', 'beginner', 'intermediate', 'advanced')),
    category TEXT NOT NULL,
    evaluation_criteria JSONB NOT NULL DEFAULT '{}',
    time_limit_minutes INTEGER DEFAULT 30,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Scenario Responses - User responses to scenario-based assessments
CREATE TABLE IF NOT EXISTS ai_eval_scenario_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_assessment_sessions(id) ON DELETE CASCADE,
    scenario_id UUID NOT NULL REFERENCES ai_eval_scenarios(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    response_text TEXT NOT NULL,
    ai_evaluation JSONB DEFAULT '{}',
    score INTEGER CHECK (score >= 0 AND score <= 100),
    evaluation_status TEXT NOT NULL DEFAULT 'pending' CHECK (evaluation_status IN ('pending', 'processing', 'completed', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- STEP 3: SECURITY, ANALYTICS AND MONITORING TABLES
-- ============================================================================

-- Warnings - Anti-cheat detection and violation tracking
CREATE TABLE IF NOT EXISTS ai_eval_warnings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    session_id UUID REFERENCES ai_eval_assessment_sessions(id) ON DELETE SET NULL,
    violation_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    evidence JSONB DEFAULT '{}',
    description TEXT,
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Access Control - Premium access management and feature gating
CREATE TABLE IF NOT EXISTS ai_eval_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    has_premium_access BOOLEAN DEFAULT FALSE,
    access_level TEXT NOT NULL DEFAULT 'basic' CHECK (access_level IN ('basic', 'premium', 'enterprise')),
    expires_at TIMESTAMPTZ,
    features_enabled JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Scoring Configuration - Configurable CRI calculation parameters
CREATE TABLE IF NOT EXISTS ai_eval_scoring_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    config_name TEXT NOT NULL UNIQUE,
    mf_factor DECIMAL(5,4) DEFAULT 1.0,
    balance_factor DECIMAL(5,4) DEFAULT 1.0,
    mcq_weight DECIMAL(5,4) DEFAULT 0.33,
    coding_weight DECIMAL(5,4) DEFAULT 0.34,
    scenario_weight DECIMAL(5,4) DEFAULT 0.33,
    is_active BOOLEAN DEFAULT FALSE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT weights_sum_check CHECK (ABS(mcq_weight + coding_weight + scenario_weight - 1.0) < 0.0001)
);

-- Results - Comprehensive assessment result storage and analysis
CREATE TABLE IF NOT EXISTS ai_eval_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_assessment_sessions(id) ON DELETE CASCADE UNIQUE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    assessment_type TEXT NOT NULL CHECK (assessment_type IN ('mcq', 'coding', 'scenario')),
    total_score INTEGER CHECK (total_score >= 0 AND total_score <= 100),
    mcq_score INTEGER CHECK (mcq_score >= 0 AND mcq_score <= 100),
    coding_score INTEGER CHECK (coding_score >= 0 AND coding_score <= 100),
    scenario_score INTEGER CHECK (scenario_score >= 0 AND scenario_score <= 100),
    cri_score DECIMAL(10,4),
    scoring_config_id UUID REFERENCES ai_eval_scoring_config(id),
    percentile DECIMAL(5,2),
    time_taken_minutes INTEGER,
    completion_status TEXT NOT NULL CHECK (completion_status IN ('completed', 'partial', 'abandoned')),
    detailed_results JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- News and Jobs - Semantic search integration with vector embeddings
CREATE TABLE IF NOT EXISTS ai_eval_news_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('news', 'job')),
    source_url TEXT,
    embedding vector(1536), -- OpenAI ada-002 compatible
    tags TEXT[],
    published_at TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Resumes - User resume storage and analysis
CREATE TABLE IF NOT EXISTS ai_eval_resumes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    resume_text TEXT NOT NULL,
    parsed_data JSONB DEFAULT '{}',
    skills_extracted TEXT[],
    experience_years INTEGER,
    embedding vector(1536), -- For semantic matching
    analysis_results JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AI Eval Usage - Tracking token consumption and API hits
CREATE TABLE IF NOT EXISTS ai_eval_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    session_id UUID REFERENCES ai_eval_assessment_sessions(id) ON DELETE SET NULL,
    provider TEXT NOT NULL,
    model TEXT,
    prompt_tokens INTEGER DEFAULT 0,
    completion_tokens INTEGER DEFAULT 0,
    total_tokens INTEGER DEFAULT 0,
    request_type TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- STEP 4: INDEXES FOR PERFORMANCE OPTIMIZATION
-- ============================================================================

-- Core assessment indexes
CREATE INDEX IF NOT EXISTS idx_ai_eval_sessions_user ON ai_eval_assessment_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_eval_sessions_status ON ai_eval_assessment_sessions(status);
CREATE INDEX IF NOT EXISTS idx_ai_eval_mcq_resp_session ON ai_eval_mcq_responses(session_id);
CREATE INDEX IF NOT EXISTS idx_ai_eval_code_sub_session ON ai_eval_code_submissions(session_id);
CREATE INDEX IF NOT EXISTS idx_ai_eval_scenario_resp_session ON ai_eval_scenario_responses(session_id);

-- GIN indexes for JSONB
CREATE INDEX IF NOT EXISTS idx_ai_eval_sessions_meta ON ai_eval_assessment_sessions USING GIN (metadata);
CREATE INDEX IF NOT EXISTS idx_ai_eval_results_details ON ai_eval_results USING GIN (detailed_results);

-- ============================================================================
-- STEP 5: ROW LEVEL SECURITY (RLS) POLICIES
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
ALTER TABLE ai_eval_usage ENABLE ROW LEVEL SECURITY;

-- Basic policy: Users can only see/modify their own data
DO $$ 
DECLARE
    t TEXT;
BEGIN
    FOR t IN (SELECT table_name FROM information_schema.tables WHERE table_name LIKE 'ai_eval_%' AND table_name != 'ai_eval_mcq_questions' AND table_name != 'ai_eval_coding_problems' AND table_name != 'ai_eval_scenarios' AND table_name != 'ai_eval_news_jobs' AND table_name != 'ai_eval_scoring_config')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "Users can manage their own %I" ON %I', t, t);
        EXECUTE format('CREATE POLICY "Users can manage their own %I" ON %I FOR ALL USING (auth.uid() = user_id)', t, t);
    END LOOP;
END $$;

-- Public/Shared read access policies
CREATE POLICY "Public read for questions" ON ai_eval_mcq_questions FOR SELECT USING (true);
CREATE POLICY "Public read for coding problems" ON ai_eval_coding_problems FOR SELECT USING (true);
CREATE POLICY "Public read for scenarios" ON ai_eval_scenarios FOR SELECT USING (true);
CREATE POLICY "Public read for news and jobs" ON ai_eval_news_jobs FOR SELECT USING (true);
CREATE POLICY "Active scoring config is public" ON ai_eval_scoring_config FOR SELECT USING (is_active = true);

-- ============================================================================
-- STEP 6: SYSTEM FUNCTIONS AND TRIGGERS
-- ============================================================================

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
    v_mf_factor DECIMAL(5,4) := 1.0;
    v_balance_factor DECIMAL(5,4) := 1.0;
    v_mcq_weight DECIMAL(5,4) := 0.33;
    v_coding_weight DECIMAL(5,4) := 0.34;
    v_scenario_weight DECIMAL(5,4) := 0.33;
    v_cri_score DECIMAL(10,4);
BEGIN
    -- Get configuration if provided
    IF p_config_id IS NOT NULL THEN
        SELECT mf_factor, balance_factor, mcq_weight, coding_weight, scenario_weight
        INTO v_mf_factor, v_balance_factor, v_mcq_weight, v_coding_weight, v_scenario_weight
        FROM ai_eval_scoring_config
        WHERE id = p_config_id;
    END IF;
    
    -- Calculate weighted result
    v_cri_score := (
        COALESCE(p_mcq_score, 0) * v_mcq_weight +
        COALESCE(p_coding_score, 0) * v_coding_weight +
        COALESCE(p_scenario_score, 0) * v_scenario_weight
    ) * v_mf_factor * v_balance_factor;
    
    RETURN v_cri_score;
END;
$$;

-- Global trigger function for updated_at
CREATE OR REPLACE FUNCTION ai_eval_update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at column
DO $$ 
DECLARE
    t TEXT;
BEGIN
    FOR t IN (SELECT table_name FROM information_schema.columns WHERE column_name = 'updated_at' AND table_name LIKE 'ai_eval_%')
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS tr_ai_eval_update_updated_at ON %I', t);
        EXECUTE format('CREATE TRIGGER tr_ai_eval_update_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION ai_eval_update_updated_at()', t);
    END LOOP;
END $$;

-- ============================================================================
-- INITIAL DATA
-- ============================================================================

INSERT INTO ai_eval_scoring_config (config_name, mf_factor, balance_factor, mcq_weight, coding_weight, scenario_weight, is_active, description)
VALUES ('default_balanced', 1.0, 1.0, 0.33, 0.34, 0.33, true, 'Default CRI configuration with balanced weights')
ON CONFLICT (config_name) DO NOTHING;
