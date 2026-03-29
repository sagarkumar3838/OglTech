-- Simple AI Evaluation System Database Schema Creation
-- Run this directly in Supabase SQL Editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create ai_eval_sessions table
CREATE TABLE IF NOT EXISTS ai_eval_sessions (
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

-- Create ai_eval_access table for premium access control
CREATE TABLE IF NOT EXISTS ai_eval_access (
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

-- Create ai_eval_mcq_questions table
CREATE TABLE IF NOT EXISTS ai_eval_mcq_questions (
    question_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    options JSONB NOT NULL,
    correct_answer INTEGER NOT NULL CHECK (correct_answer BETWEEN 0 AND 3),
    explanation TEXT,
    difficulty_score DECIMAL(3,2) CHECK (difficulty_score >= 0 AND difficulty_score <= 1),
    topic_tags TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create ai_eval_mcq_responses table
CREATE TABLE IF NOT EXISTS ai_eval_mcq_responses (
    response_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES ai_eval_mcq_questions(question_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    selected_answer INTEGER CHECK (selected_answer BETWEEN 0 AND 3),
    is_correct BOOLEAN,
    response_time_seconds INTEGER CHECK (response_time_seconds >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create ai_eval_coding_problems table
CREATE TABLE IF NOT EXISTS ai_eval_coding_problems (
    problem_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    test_cases JSONB NOT NULL,
    constraints TEXT[],
    starter_code JSONB,
    max_execution_time INTEGER DEFAULT 10,
    memory_limit INTEGER DEFAULT 128,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create ai_eval_code_submissions table
CREATE TABLE IF NOT EXISTS ai_eval_code_submissions (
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

-- Create ai_eval_scenarios table
CREATE TABLE IF NOT EXISTS ai_eval_scenarios (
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

-- Create ai_eval_scenario_responses table
CREATE TABLE IF NOT EXISTS ai_eval_scenario_responses (
    response_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scenario_id UUID NOT NULL REFERENCES ai_eval_scenarios(scenario_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    response_text TEXT NOT NULL,
    ai_evaluation JSONB,
    score DECIMAL(5,2) CHECK (score >= 0 AND score <= 100),
    word_count INTEGER,
    submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create ai_eval_warnings table for anti-cheat
CREATE TABLE IF NOT EXISTS ai_eval_warnings (
    warning_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    violation_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    evidence JSONB,
    action_taken VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create ai_eval_scoring_config table
CREATE TABLE IF NOT EXISTS ai_eval_scoring_config (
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
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create ai_eval_results table
CREATE TABLE IF NOT EXISTS ai_eval_results (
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
    UNIQUE(session_id)
);

-- Create ai_eval_resumes table
CREATE TABLE IF NOT EXISTS ai_eval_resumes (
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

-- Insert default scoring configuration
INSERT INTO ai_eval_scoring_config (profile_name, mf_factor, balance_factor, mcq_weight, coding_weight, scenario_weight, is_active)
VALUES ('default', 1.0, 1.0, 0.33, 0.34, 0.33, TRUE)
ON CONFLICT (profile_name) DO NOTHING;

-- Success message
SELECT 'AI Evaluation System database schema created successfully with 12 isolated tables' AS status;