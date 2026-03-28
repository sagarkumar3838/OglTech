-- ============================================
-- ENTERPRISE AI CODING SYSTEM - DATABASE SCHEMA
-- ============================================
-- Complete PostgreSQL schema for Supabase with security, coding questions, and fallbacks
-- Run this in Supabase SQL Editor

-- ============================================
-- 1. SECURITY & MONITORING TABLES
-- ============================================

-- Security Events Table
CREATE TABLE IF NOT EXISTS security_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN (
        'code_security_violation', 'rate_limit_exceeded', 'suspicious_activity',
        'malicious_code_detected', 'unauthorized_access', 'api_abuse',
        'injection_attempt', 'xss_attempt', 'dos_attempt'
    )),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    ip_address INET,
    user_agent TEXT,
    details JSONB DEFAULT '{}',
    resolved BOOLEAN DEFAULT FALSE,
    resolved_by UUID REFERENCES auth.users(id),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Blocked IPs Table
CREATE TABLE IF NOT EXISTS blocked_ips (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ip_address INET NOT NULL UNIQUE,
    reason TEXT NOT NULL,
    blocked_by UUID REFERENCES auth.users(id),
    blocked_until TIMESTAMPTZ,
    is_permanent BOOLEAN DEFAULT FALSE,
    block_count INTEGER DEFAULT 1,
    last_violation TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rate Limits Table
CREATE TABLE IF NOT EXISTS rate_limits (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    ip_address INET,
    provider VARCHAR(50) NOT NULL CHECK (provider IN (
        'groq', 'claude', 'gemini', 'openai', 'ollama', 'system'
    )),
    endpoint VARCHAR(100) NOT NULL,
    request_count INTEGER DEFAULT 1,
    window_start TIMESTAMPTZ DEFAULT NOW(),
    window_end TIMESTAMPTZ DEFAULT NOW() + INTERVAL '1 hour',
    limit_type VARCHAR(20) DEFAULT 'hourly' CHECK (limit_type IN ('minute', 'hourly', 'daily')),
    max_requests INTEGER DEFAULT 100,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Provider Statistics
CREATE TABLE IF NOT EXISTS ai_provider_stats (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    provider VARCHAR(50) NOT NULL,
    date DATE DEFAULT CURRENT_DATE,
    total_requests INTEGER DEFAULT 0,
    successful_requests INTEGER DEFAULT 0,
    failed_requests INTEGER DEFAULT 0,
    avg_response_time_ms INTEGER DEFAULT 0,
    total_tokens_used INTEGER DEFAULT 0,
    cost_usd DECIMAL(10,4) DEFAULT 0.0000,
    uptime_percentage DECIMAL(5,2) DEFAULT 100.00,
    error_rate DECIMAL(5,2) DEFAULT 0.00,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(provider, date)
);

-- Evaluation Audit Log
CREATE TABLE IF NOT EXISTS evaluation_audit_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id UUID,
    code_submitted TEXT NOT NULL,
    ai_provider VARCHAR(50) NOT NULL,
    evaluation_result JSONB NOT NULL,
    execution_time_ms INTEGER,
    tokens_used INTEGER DEFAULT 0,
    cost_usd DECIMAL(8,6) DEFAULT 0.000000,
    security_score INTEGER DEFAULT 100 CHECK (security_score >= 0 AND security_score <= 100),
    flagged_content BOOLEAN DEFAULT FALSE,
    ip_address INET,
    user_agent TEXT,
    session_id VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Security Profiles
CREATE TABLE IF NOT EXISTS user_security_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    trust_score INTEGER DEFAULT 100 CHECK (trust_score >= 0 AND trust_score <= 100),
    risk_level VARCHAR(20) DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
    total_violations INTEGER DEFAULT 0,
    last_violation_at TIMESTAMPTZ,
    account_status VARCHAR(20) DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'banned')),
    suspension_until TIMESTAMPTZ,
    whitelisted BOOLEAN DEFAULT FALSE,
    security_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 2. CODING QUESTIONS & ANSWERS SYSTEM
-- ============================================

-- Programming Languages
CREATE TABLE IF NOT EXISTS programming_languages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    file_extension VARCHAR(10),
    syntax_highlighter VARCHAR(50),
    execution_environment VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Question Categories
CREATE TABLE IF NOT EXISTS question_categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    parent_category_id UUID REFERENCES question_categories(id),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Coding Questions Bank
CREATE TABLE IF NOT EXISTS coding_questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    problem_statement TEXT NOT NULL,
    difficulty_level VARCHAR(20) NOT NULL CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
    language_id UUID REFERENCES programming_languages(id) NOT NULL,
    category_id UUID REFERENCES question_categories(id),
    
    -- Question Content
    starter_code TEXT,
    solution_code TEXT NOT NULL,
    test_cases JSONB NOT NULL DEFAULT '[]',
    expected_output TEXT,
    time_limit_seconds INTEGER DEFAULT 30,
    memory_limit_mb INTEGER DEFAULT 128,
    
    -- Metadata
    tags TEXT[] DEFAULT '{}',
    concepts TEXT[] DEFAULT '{}',
    prerequisites TEXT[] DEFAULT '{}',
    learning_objectives TEXT[] DEFAULT '{}',
    
    -- Scoring & Evaluation
    max_score INTEGER DEFAULT 100,
    evaluation_criteria JSONB DEFAULT '{}',
    auto_gradable BOOLEAN DEFAULT TRUE,
    manual_review_required BOOLEAN DEFAULT FALSE,
    
    -- Status & Visibility
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'published', 'archived')),
    is_public BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES auth.users(id),
    reviewed_by UUID REFERENCES auth.users(id),
    
    -- Analytics
    attempt_count INTEGER DEFAULT 0,
    success_rate DECIMAL(5,2) DEFAULT 0.00,
    avg_completion_time INTEGER DEFAULT 0,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Question Hints System
CREATE TABLE IF NOT EXISTS question_hints (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    question_id UUID REFERENCES coding_questions(id) ON DELETE CASCADE,
    hint_text TEXT NOT NULL,
    hint_order INTEGER NOT NULL,
    cost_points INTEGER DEFAULT 5,
    unlock_condition JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Question Attempts
CREATE TABLE IF NOT EXISTS user_question_attempts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id UUID REFERENCES coding_questions(id) ON DELETE CASCADE,
    
    -- Attempt Details
    attempt_number INTEGER DEFAULT 1,
    submitted_code TEXT NOT NULL,
    execution_result JSONB DEFAULT '{}',
    ai_evaluation JSONB DEFAULT '{}',
    
    -- Scoring
    score INTEGER DEFAULT 0 CHECK (score >= 0 AND score <= 100),
    is_correct BOOLEAN DEFAULT FALSE,
    completion_time_seconds INTEGER,
    
    -- AI Provider Info
    ai_provider_used VARCHAR(50),
    evaluation_tokens INTEGER DEFAULT 0,
    evaluation_cost DECIMAL(8,6) DEFAULT 0.000000,
    
    -- Metadata
    hints_used INTEGER DEFAULT 0,
    hint_cost INTEGER DEFAULT 0,
    ip_address INET,
    user_agent TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(user_id, question_id, attempt_number)
);

-- ============================================
-- 3. INDEXES FOR PERFORMANCE
-- ============================================

-- Security Events Indexes
CREATE INDEX IF NOT EXISTS idx_security_events_user_id ON security_events(user_id);
CREATE INDEX IF NOT EXISTS idx_security_events_type ON security_events(event_type);
CREATE INDEX IF NOT EXISTS idx_security_events_created_at ON security_events(created_at);

-- Rate Limits Indexes
CREATE INDEX IF NOT EXISTS idx_rate_limits_user_id ON rate_limits(user_id);
CREATE INDEX IF NOT EXISTS idx_rate_limits_ip ON rate_limits(ip_address);
CREATE INDEX IF NOT EXISTS idx_rate_limits_provider ON rate_limits(provider);

-- Coding Questions Indexes
CREATE INDEX IF NOT EXISTS idx_coding_questions_language ON coding_questions(language_id);
CREATE INDEX IF NOT EXISTS idx_coding_questions_difficulty ON coding_questions(difficulty_level);
CREATE INDEX IF NOT EXISTS idx_coding_questions_status ON coding_questions(status);

-- User Attempts Indexes
CREATE INDEX IF NOT EXISTS idx_user_attempts_user_id ON user_question_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_user_attempts_question_id ON user_question_attempts(question_id);
CREATE INDEX IF NOT EXISTS idx_user_attempts_created_at ON user_question_attempts(created_at);

-- ============================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE security_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_ips ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_provider_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluation_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_security_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE programming_languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE coding_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_hints ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_question_attempts ENABLE ROW LEVEL SECURITY;

-- Security Events Policies
CREATE POLICY "Users can view their own security events" ON security_events
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all security events" ON security_events
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_security_profiles 
            WHERE user_id = auth.uid() AND account_status = 'active'
        )
    );

-- User Security Profiles Policies
CREATE POLICY "Users can view their own security profile" ON user_security_profiles
    FOR SELECT USING (auth.uid() = user_id);

-- Coding Questions Policies
CREATE POLICY "Anyone can view published questions" ON coding_questions
    FOR SELECT USING (status = 'published' AND is_public = true);

CREATE POLICY "Users can view their own draft questions" ON coding_questions
    FOR SELECT USING (auth.uid() = created_by);

-- User Attempts Policies
CREATE POLICY "Users can view their own attempts" ON user_question_attempts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own attempts" ON user_question_attempts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================
-- 5. FUNCTIONS AND TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_security_events_updated_at BEFORE UPDATE ON security_events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blocked_ips_updated_at BEFORE UPDATE ON blocked_ips
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rate_limits_updated_at BEFORE UPDATE ON rate_limits
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_provider_stats_updated_at BEFORE UPDATE ON ai_provider_stats
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_security_profiles_updated_at BEFORE UPDATE ON user_security_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_coding_questions_updated_at BEFORE UPDATE ON coding_questions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_question_attempts_updated_at BEFORE UPDATE ON user_question_attempts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 6. INITIAL DATA SEEDING
-- ============================================

-- Insert common programming languages
INSERT INTO programming_languages (name, display_name, file_extension, syntax_highlighter, execution_environment) VALUES
('javascript', 'JavaScript', '.js', 'javascript', 'node'),
('python', 'Python', '.py', 'python', 'python3'),
('java', 'Java', '.java', 'java', 'openjdk'),
('cpp', 'C++', '.cpp', 'cpp', 'gcc'),
('csharp', 'C#', '.cs', 'csharp', 'dotnet'),
('go', 'Go', '.go', 'go', 'go'),
('rust', 'Rust', '.rs', 'rust', 'rustc'),
('typescript', 'TypeScript', '.ts', 'typescript', 'node')
ON CONFLICT (name) DO NOTHING;

-- Insert question categories
INSERT INTO question_categories (name, description) VALUES
('algorithms', 'Algorithm design and implementation'),
('data-structures', 'Data structure manipulation and usage'),
('web-development', 'Frontend and backend web development'),
('database', 'Database queries and design'),
('system-design', 'System architecture and design patterns'),
('debugging', 'Code debugging and error fixing'),
('optimization', 'Performance optimization techniques')
ON CONFLICT (name) DO NOTHING;

-- ============================================
-- SCHEMA COMPLETE
-- ============================================