-- ============================================
-- ENTERPRISE AI CODING SYSTEM - FIXED SCHEMA
-- ============================================
-- Run this step by step to avoid dependency issues

-- ============================================
-- STEP 1: DROP EXISTING INDEXES IF THEY EXIST
-- ============================================
DROP INDEX IF EXISTS idx_security_events_user_id;
DROP INDEX IF EXISTS idx_security_events_type;
DROP INDEX IF EXISTS idx_security_events_created_at;
DROP INDEX IF EXISTS idx_rate_limits_user_id;
DROP INDEX IF EXISTS idx_rate_limits_ip;
DROP INDEX IF EXISTS idx_rate_limits_provider;
DROP INDEX IF EXISTS idx_coding_questions_language;
DROP INDEX IF EXISTS idx_coding_questions_difficulty;
DROP INDEX IF EXISTS idx_coding_questions_status;
DROP INDEX IF EXISTS idx_user_attempts_user_id;
DROP INDEX IF EXISTS idx_user_attempts_question_id;
DROP INDEX IF EXISTS idx_user_attempts_created_at;

-- ============================================
-- STEP 2: CREATE TABLES (NO FOREIGN KEYS YET)
-- ============================================

-- Security Events Table
CREATE TABLE IF NOT EXISTS security_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID, -- Will add FK constraint later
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
    resolved_by UUID, -- Will add FK constraint later
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Blocked IPs Table
CREATE TABLE IF NOT EXISTS blocked_ips (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ip_address INET NOT NULL UNIQUE,
    reason TEXT NOT NULL,
    blocked_by UUID, -- Will add FK constraint later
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
    user_id UUID, -- Will add FK constraint later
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
    user_id UUID, -- Will add FK constraint later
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
    user_id UUID UNIQUE, -- Will add FK constraint later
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
    parent_category_id UUID, -- Will add FK constraint later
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
    language_id UUID, -- Will add FK constraint later
    category_id UUID, -- Will add FK constraint later
    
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
    created_by UUID, -- Will add FK constraint later
    reviewed_by UUID, -- Will add FK constraint later
    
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
    question_id UUID, -- Will add FK constraint later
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
    user_id UUID, -- Will add FK constraint later
    question_id UUID, -- Will add FK constraint later
    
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
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- STEP 3: CREATE INDEXES (SAFE NOW)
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
-- STEP 4: ADD FOREIGN KEY CONSTRAINTS (OPTIONAL)
-- ============================================
-- Note: Only add these if you want strict referential integrity
-- Comment out if you prefer loose coupling

-- Add FK constraints for auth.users references
-- ALTER TABLE security_events ADD CONSTRAINT fk_security_events_user_id 
--     FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- ALTER TABLE security_events ADD CONSTRAINT fk_security_events_resolved_by 
--     FOREIGN KEY (resolved_by) REFERENCES auth.users(id);

-- ALTER TABLE rate_limits ADD CONSTRAINT fk_rate_limits_user_id 
--     FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Add FK constraints for internal references
-- ALTER TABLE question_categories ADD CONSTRAINT fk_question_categories_parent 
--     FOREIGN KEY (parent_category_id) REFERENCES question_categories(id);

-- ALTER TABLE coding_questions ADD CONSTRAINT fk_coding_questions_language 
--     FOREIGN KEY (language_id) REFERENCES programming_languages(id);

-- ALTER TABLE coding_questions ADD CONSTRAINT fk_coding_questions_category 
--     FOREIGN KEY (category_id) REFERENCES question_categories(id);

-- ALTER TABLE question_hints ADD CONSTRAINT fk_question_hints_question 
--     FOREIGN KEY (question_id) REFERENCES coding_questions(id) ON DELETE CASCADE;

-- ALTER TABLE user_question_attempts ADD CONSTRAINT fk_user_attempts_question 
--     FOREIGN KEY (question_id) REFERENCES coding_questions(id) ON DELETE CASCADE;

-- ============================================
-- STEP 5: SEED INITIAL DATA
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
-- SUCCESS MESSAGE
-- ============================================
SELECT 'Enterprise AI Database Schema created successfully!' as status;