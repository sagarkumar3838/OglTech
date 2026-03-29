-- ============================================================================
-- AI Evaluation Schema — Safe Version
-- Generated from ai-evaluation-simple-schema.sql
-- Removes: pgvector dependency, vector columns, ivfflat indexes
-- Safe to run on any Supabase project without pgvector enabled
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Assessment Sessions ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_eval_assessment_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    assessment_type TEXT NOT NULL CHECK (assessment_type IN ('mcq', 'coding', 'scenario')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'terminated')),
    skill TEXT,
    level TEXT,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    tab_switches INTEGER DEFAULT 0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── MCQ Questions ─────────────────────────────────────────────────────────────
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

-- ── MCQ Responses ─────────────────────────────────────────────────────────────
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

-- ── Coding Problems ───────────────────────────────────────────────────────────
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

-- ── Code Submissions ──────────────────────────────────────────────────────────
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
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'timeout')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Scenarios ─────────────────────────────────────────────────────────────────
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

-- ── Scenario Responses ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_eval_scenario_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_assessment_sessions(id) ON DELETE CASCADE,
    scenario_id UUID NOT NULL REFERENCES ai_eval_scenarios(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    response_text TEXT NOT NULL,
    ai_evaluation JSONB DEFAULT '{}',
    score INTEGER CHECK (score >= 0 AND score <= 100),
    ai_feedback TEXT,
    evaluation_status TEXT NOT NULL DEFAULT 'pending' CHECK (evaluation_status IN ('pending', 'processing', 'completed', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Warnings (anti-cheat) ─────────────────────────────────────────────────────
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

-- ── Access Control ────────────────────────────────────────────────────────────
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

-- ── Scoring Config ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_eval_scoring_config (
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

-- ── Results ───────────────────────────────────────────────────────────────────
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
    percentile DECIMAL(5,2),
    time_taken_minutes INTEGER,
    completion_status TEXT NOT NULL CHECK (completion_status IN ('completed', 'partial', 'abandoned')),
    detailed_results JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Resumes (no vector column) ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_eval_resumes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    resume_text TEXT NOT NULL,
    parsed_data JSONB DEFAULT '{}',
    skills_extracted TEXT[],
    experience_years INTEGER,
    analysis_results JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Indexes ───────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_ai_eval_sessions_user_id    ON ai_eval_assessment_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_eval_sessions_status     ON ai_eval_assessment_sessions(status);
CREATE INDEX IF NOT EXISTS idx_ai_eval_sessions_type       ON ai_eval_assessment_sessions(assessment_type);
CREATE INDEX IF NOT EXISTS idx_ai_eval_mcq_q_difficulty    ON ai_eval_mcq_questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_ai_eval_mcq_q_category      ON ai_eval_mcq_questions(category);
CREATE INDEX IF NOT EXISTS idx_ai_eval_mcq_r_session       ON ai_eval_mcq_responses(session_id);
CREATE INDEX IF NOT EXISTS idx_ai_eval_mcq_r_user          ON ai_eval_mcq_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_eval_code_sub_session    ON ai_eval_code_submissions(session_id);
CREATE INDEX IF NOT EXISTS idx_ai_eval_code_sub_status     ON ai_eval_code_submissions(status);
CREATE INDEX IF NOT EXISTS idx_ai_eval_scen_r_session      ON ai_eval_scenario_responses(session_id);
CREATE INDEX IF NOT EXISTS idx_ai_eval_scen_r_status       ON ai_eval_scenario_responses(evaluation_status);
CREATE INDEX IF NOT EXISTS idx_ai_eval_warnings_user       ON ai_eval_warnings(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_eval_warnings_severity   ON ai_eval_warnings(severity);
CREATE INDEX IF NOT EXISTS idx_ai_eval_results_user        ON ai_eval_results(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_eval_results_cri         ON ai_eval_results(cri_score);

-- ── RLS ───────────────────────────────────────────────────────────────────────
ALTER TABLE ai_eval_assessment_sessions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_mcq_questions        ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_mcq_responses        ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_coding_problems      ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_code_submissions     ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_scenarios            ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_scenario_responses   ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_warnings             ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_access               ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_scoring_config       ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_results              ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_resumes              ENABLE ROW LEVEL SECURITY;

-- User-scoped policies
CREATE POLICY "own sessions"          ON ai_eval_assessment_sessions  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own mcq responses"     ON ai_eval_mcq_responses        FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own code submissions"  ON ai_eval_code_submissions      FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own scenario responses"ON ai_eval_scenario_responses    FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own warnings"          ON ai_eval_warnings              FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own access"            ON ai_eval_access                FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own results"           ON ai_eval_results               FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own resumes"           ON ai_eval_resumes               FOR ALL USING (auth.uid() = user_id);

-- Public read policies
CREATE POLICY "public mcq questions"    ON ai_eval_mcq_questions     FOR SELECT USING (true);
CREATE POLICY "public coding problems"  ON ai_eval_coding_problems   FOR SELECT USING (true);
CREATE POLICY "public scenarios"        ON ai_eval_scenarios         FOR SELECT USING (true);
CREATE POLICY "public scoring config"   ON ai_eval_scoring_config    FOR SELECT USING (is_active = true);

-- ── updated_at trigger ────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION ai_eval_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$;

DO $$
DECLARE t TEXT;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'ai_eval_assessment_sessions','ai_eval_mcq_questions','ai_eval_coding_problems',
    'ai_eval_scenarios','ai_eval_scenario_responses','ai_eval_access',
    'ai_eval_scoring_config','ai_eval_resumes'
  ]) LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_updated_at ON %I', t);
    EXECUTE format('CREATE TRIGGER trg_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION ai_eval_set_updated_at()', t);
  END LOOP;
END $$;

-- ── Seed default scoring config ───────────────────────────────────────────────
INSERT INTO ai_eval_scoring_config (config_name, mf_factor, balance_factor, composite_weight, is_active, description)
VALUES ('default_cri_config', 0.33, 0.34, 0.33, true, 'Default CRI scoring — balanced weights')
ON CONFLICT (config_name) DO NOTHING;

-- ── Verify ────────────────────────────────────────────────────────────────────
SELECT tablename, rowsecurity
FROM pg_tables
WHERE tablename LIKE 'ai_eval_%'
ORDER BY tablename;
