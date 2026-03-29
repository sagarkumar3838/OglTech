-- AI Evaluation System Row Level Security (RLS) Policies
-- Comprehensive security policies for all ai_eval_ tables
-- Implements premium access control, user data isolation, and admin privileges

-- =============================================================================
-- ENABLE ROW LEVEL SECURITY ON ALL AI_EVAL TABLES
-- =============================================================================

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

-- =============================================================================
-- HELPER FUNCTIONS FOR RLS POLICIES
-- =============================================================================

-- Function to check if user has premium access
CREATE OR REPLACE FUNCTION has_ai_eval_premium_access(user_uuid UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM ai_eval_access 
        WHERE user_id = user_uuid 
        AND has_premium_access = TRUE
        AND (expires_at IS NULL OR expires_at > NOW())
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION is_ai_eval_admin(user_uuid UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
BEGIN
    -- Check if user has admin role in user_profiles table (if it exists)
    -- Fallback to checking if user has granted premium access to others
    RETURN EXISTS (
        SELECT 1 FROM user_profiles 
        WHERE user_id = user_uuid 
        AND role = 'admin'
    ) OR EXISTS (
        SELECT 1 FROM ai_eval_access
        WHERE granted_by = user_uuid
    );
EXCEPTION
    WHEN undefined_table THEN
        -- If user_profiles doesn't exist, check granted_by in ai_eval_access
        RETURN EXISTS (
            SELECT 1 FROM ai_eval_access
            WHERE granted_by = user_uuid
        );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user owns a session
CREATE OR REPLACE FUNCTION owns_ai_eval_session(session_uuid UUID, user_uuid UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM ai_eval_sessions 
        WHERE session_id = session_uuid 
        AND user_id = user_uuid
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- AI_EVAL_SESSIONS POLICIES
-- =============================================================================

-- Users can view their own sessions if they have premium access
CREATE POLICY "Users can view own sessions" ON ai_eval_sessions
    FOR SELECT USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Users can insert their own sessions if they have premium access
CREATE POLICY "Users can create own sessions" ON ai_eval_sessions
    FOR INSERT WITH CHECK (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Users can update their own sessions
CREATE POLICY "Users can update own sessions" ON ai_eval_sessions
    FOR UPDATE USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    ) WITH CHECK (
        auth.uid() = user_id
    );

-- Admins can view all sessions
CREATE POLICY "Admins can view all sessions" ON ai_eval_sessions
    FOR SELECT USING (is_ai_eval_admin());

-- Admins can update any session
CREATE POLICY "Admins can update all sessions" ON ai_eval_sessions
    FOR UPDATE USING (is_ai_eval_admin());

-- =============================================================================
-- AI_EVAL_MCQ_QUESTIONS POLICIES
-- =============================================================================

-- Users can view questions from their own sessions
CREATE POLICY "Users can view own session questions" ON ai_eval_mcq_questions
    FOR SELECT USING (
        owns_ai_eval_session(session_id) 
        AND has_ai_eval_premium_access()
    );

-- System can insert questions (for AI agents)
CREATE POLICY "System can insert questions" ON ai_eval_mcq_questions
    FOR INSERT WITH CHECK (
        owns_ai_eval_session(session_id)
        AND has_ai_eval_premium_access()
    );

-- Admins can view all questions
CREATE POLICY "Admins can view all questions" ON ai_eval_mcq_questions
    FOR SELECT USING (is_ai_eval_admin());

-- Admins can insert questions
CREATE POLICY "Admins can insert questions" ON ai_eval_mcq_questions
    FOR INSERT WITH CHECK (is_ai_eval_admin());

-- =============================================================================
-- AI_EVAL_MCQ_RESPONSES POLICIES
-- =============================================================================

-- Users can view their own responses
CREATE POLICY "Users can view own responses" ON ai_eval_mcq_responses
    FOR SELECT USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Users can insert their own responses
CREATE POLICY "Users can insert own responses" ON ai_eval_mcq_responses
    FOR INSERT WITH CHECK (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Users can update their own responses (before session completion)
CREATE POLICY "Users can update own responses" ON ai_eval_mcq_responses
    FOR UPDATE USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
        AND EXISTS (
            SELECT 1 FROM ai_eval_sessions s
            JOIN ai_eval_mcq_questions q ON s.session_id = q.session_id
            WHERE q.question_id = ai_eval_mcq_responses.question_id
            AND s.status = 'active'
        )
    );

-- Admins can view all responses
CREATE POLICY "Admins can view all responses" ON ai_eval_mcq_responses
    FOR SELECT USING (is_ai_eval_admin());

-- =============================================================================
-- AI_EVAL_CODING_PROBLEMS POLICIES
-- =============================================================================

-- Users can view problems from their own sessions
CREATE POLICY "Users can view own coding problems" ON ai_eval_coding_problems
    FOR SELECT USING (
        owns_ai_eval_session(session_id) 
        AND has_ai_eval_premium_access()
    );

-- System can insert problems
CREATE POLICY "System can insert coding problems" ON ai_eval_coding_problems
    FOR INSERT WITH CHECK (
        owns_ai_eval_session(session_id)
        AND has_ai_eval_premium_access()
    );

-- Admins can view all problems
CREATE POLICY "Admins can view all coding problems" ON ai_eval_coding_problems
    FOR SELECT USING (is_ai_eval_admin());

-- Admins can insert problems
CREATE POLICY "Admins can insert coding problems" ON ai_eval_coding_problems
    FOR INSERT WITH CHECK (is_ai_eval_admin());

-- =============================================================================
-- AI_EVAL_CODE_SUBMISSIONS POLICIES
-- =============================================================================

-- Users can view their own submissions
CREATE POLICY "Users can view own code submissions" ON ai_eval_code_submissions
    FOR SELECT USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Users can insert their own submissions
CREATE POLICY "Users can insert own code submissions" ON ai_eval_code_submissions
    FOR INSERT WITH CHECK (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- System can update submissions (for execution results)
CREATE POLICY "System can update code submissions" ON ai_eval_code_submissions
    FOR UPDATE USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Admins can view all submissions
CREATE POLICY "Admins can view all code submissions" ON ai_eval_code_submissions
    FOR SELECT USING (is_ai_eval_admin());

-- =============================================================================
-- AI_EVAL_SCENARIOS POLICIES
-- =============================================================================

-- Users can view scenarios from their own sessions
CREATE POLICY "Users can view own scenarios" ON ai_eval_scenarios
    FOR SELECT USING (
        owns_ai_eval_session(session_id) 
        AND has_ai_eval_premium_access()
    );

-- System can insert scenarios
CREATE POLICY "System can insert scenarios" ON ai_eval_scenarios
    FOR INSERT WITH CHECK (
        owns_ai_eval_session(session_id)
        AND has_ai_eval_premium_access()
    );

-- Admins can view all scenarios
CREATE POLICY "Admins can view all scenarios" ON ai_eval_scenarios
    FOR SELECT USING (is_ai_eval_admin());

-- Admins can insert scenarios
CREATE POLICY "Admins can insert scenarios" ON ai_eval_scenarios
    FOR INSERT WITH CHECK (is_ai_eval_admin());

-- =============================================================================
-- AI_EVAL_SCENARIO_RESPONSES POLICIES
-- =============================================================================

-- Users can view their own scenario responses
CREATE POLICY "Users can view own scenario responses" ON ai_eval_scenario_responses
    FOR SELECT USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Users can insert their own scenario responses
CREATE POLICY "Users can insert own scenario responses" ON ai_eval_scenario_responses
    FOR INSERT WITH CHECK (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Users can update their own responses (before session completion)
CREATE POLICY "Users can update own scenario responses" ON ai_eval_scenario_responses
    FOR UPDATE USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
        AND EXISTS (
            SELECT 1 FROM ai_eval_sessions s
            JOIN ai_eval_scenarios sc ON s.session_id = sc.session_id
            WHERE sc.scenario_id = ai_eval_scenario_responses.scenario_id
            AND s.status = 'active'
        )
    );

-- Admins can view all scenario responses
CREATE POLICY "Admins can view all scenario responses" ON ai_eval_scenario_responses
    FOR SELECT USING (is_ai_eval_admin());

-- =============================================================================
-- AI_EVAL_WARNINGS POLICIES
-- =============================================================================

-- Users can view their own warnings
CREATE POLICY "Users can view own warnings" ON ai_eval_warnings
    FOR SELECT USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- System can insert warnings
CREATE POLICY "System can insert warnings" ON ai_eval_warnings
    FOR INSERT WITH CHECK (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Admins can view all warnings
CREATE POLICY "Admins can view all warnings" ON ai_eval_warnings
    FOR SELECT USING (is_ai_eval_admin());

-- Admins can insert warnings
CREATE POLICY "Admins can insert warnings" ON ai_eval_warnings
    FOR INSERT WITH CHECK (is_ai_eval_admin());

-- =============================================================================
-- AI_EVAL_ACCESS POLICIES
-- =============================================================================

-- Users can view their own access record
CREATE POLICY "Users can view own access" ON ai_eval_access
    FOR SELECT USING (auth.uid() = user_id);

-- Admins can view all access records
CREATE POLICY "Admins can view all access" ON ai_eval_access
    FOR SELECT USING (is_ai_eval_admin());

-- Admins can insert access records
CREATE POLICY "Admins can insert access" ON ai_eval_access
    FOR INSERT WITH CHECK (is_ai_eval_admin());

-- Admins can update access records
CREATE POLICY "Admins can update access" ON ai_eval_access
    FOR UPDATE USING (is_ai_eval_admin());

-- Admins can delete access records
CREATE POLICY "Admins can delete access" ON ai_eval_access
    FOR DELETE USING (is_ai_eval_admin());

-- =============================================================================
-- AI_EVAL_SCORING_CONFIG POLICIES
-- =============================================================================

-- All premium users can view scoring configs
CREATE POLICY "Premium users can view scoring configs" ON ai_eval_scoring_config
    FOR SELECT USING (has_ai_eval_premium_access());

-- Admins can manage scoring configs
CREATE POLICY "Admins can manage scoring configs" ON ai_eval_scoring_config
    FOR ALL USING (is_ai_eval_admin());

-- =============================================================================
-- AI_EVAL_RESULTS POLICIES
-- =============================================================================

-- Users can view their own results
CREATE POLICY "Users can view own results" ON ai_eval_results
    FOR SELECT USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- System can insert results
CREATE POLICY "System can insert results" ON ai_eval_results
    FOR INSERT WITH CHECK (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Admins can view all results
CREATE POLICY "Admins can view all results" ON ai_eval_results
    FOR SELECT USING (is_ai_eval_admin());

-- Admins can insert results
CREATE POLICY "Admins can insert results" ON ai_eval_results
    FOR INSERT WITH CHECK (is_ai_eval_admin());

-- =============================================================================
-- AI_EVAL_RESUMES POLICIES
-- =============================================================================

-- Users can view their own resumes
CREATE POLICY "Users can view own resumes" ON ai_eval_resumes
    FOR SELECT USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Users can insert their own resumes
CREATE POLICY "Users can insert own resumes" ON ai_eval_resumes
    FOR INSERT WITH CHECK (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Users can update their own resumes
CREATE POLICY "Users can update own resumes" ON ai_eval_resumes
    FOR UPDATE USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Users can delete their own resumes
CREATE POLICY "Users can delete own resumes" ON ai_eval_resumes
    FOR DELETE USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Admins can view all resumes
CREATE POLICY "Admins can view all resumes" ON ai_eval_resumes
    FOR SELECT USING (is_ai_eval_admin());

-- =============================================================================
-- AI_EVAL_NEWS_JOBS POLICIES
-- =============================================================================

-- All premium users can view news and jobs
CREATE POLICY "Premium users can view news and jobs" ON ai_eval_news_jobs
    FOR SELECT USING (has_ai_eval_premium_access());

-- Admins can manage news and jobs
CREATE POLICY "Admins can manage news and jobs" ON ai_eval_news_jobs
    FOR ALL USING (is_ai_eval_admin());

-- System can insert news and jobs (for automated scraping)
CREATE POLICY "System can insert news and jobs" ON ai_eval_news_jobs
    FOR INSERT WITH CHECK (TRUE); -- Allow system inserts for automated processes

-- =============================================================================
-- VIEW POLICIES
-- =============================================================================

-- Enable RLS on views
ALTER VIEW ai_eval_user_performance SET (security_barrier = true);
ALTER VIEW ai_eval_session_analytics SET (security_barrier = true);
ALTER VIEW ai_eval_leaderboard SET (security_barrier = true);

-- Create policies for views (these inherit from underlying table policies)
-- Users can see their own performance data
CREATE POLICY "Users can view own performance" ON ai_eval_user_performance
    FOR SELECT USING (
        auth.uid() = user_id 
        AND has_ai_eval_premium_access()
    );

-- Admins can view all performance data
CREATE POLICY "Admins can view all performance" ON ai_eval_user_performance
    FOR SELECT USING (is_ai_eval_admin());

-- All premium users can view leaderboard (anonymized)
CREATE POLICY "Premium users can view leaderboard" ON ai_eval_leaderboard
    FOR SELECT USING (has_ai_eval_premium_access());

-- =============================================================================
-- SECURITY FUNCTIONS FOR API USAGE
-- =============================================================================

-- Function to validate session ownership before operations
CREATE OR REPLACE FUNCTION validate_ai_eval_session_access(session_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    -- Check if user has premium access and owns the session
    RETURN has_ai_eval_premium_access() 
           AND owns_ai_eval_session(session_uuid);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user can start new session (concurrent limit)
CREATE OR REPLACE FUNCTION can_start_ai_eval_session(user_uuid UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
DECLARE
    active_sessions INTEGER;
    max_sessions INTEGER;
BEGIN
    -- Check premium access first
    IF NOT has_ai_eval_premium_access(user_uuid) THEN
        RETURN FALSE;
    END IF;
    
    -- Get max concurrent sessions for user
    SELECT COALESCE(max_concurrent_sessions, 1) INTO max_sessions
    FROM ai_eval_access 
    WHERE user_id = user_uuid;
    
    -- Count active sessions
    SELECT COUNT(*) INTO active_sessions
    FROM ai_eval_sessions 
    WHERE user_id = user_uuid 
    AND status = 'active';
    
    RETURN active_sessions < max_sessions;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to log security violations
CREATE OR REPLACE FUNCTION log_ai_eval_security_violation(
    session_uuid UUID,
    violation_type_param VARCHAR(50),
    severity_param VARCHAR(20),
    evidence_param JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    warning_id UUID;
BEGIN
    INSERT INTO ai_eval_warnings (
        session_id,
        user_id,
        violation_type,
        severity,
        evidence,
        ip_address,
        user_agent
    ) VALUES (
        session_uuid,
        auth.uid(),
        violation_type_param,
        severity_param,
        evidence_param,
        inet_client_addr(),
        current_setting('request.headers', true)::json->>'user-agent'
    ) RETURNING warning_id INTO warning_id;
    
    RETURN warning_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- AUDIT TRAIL SETUP
-- =============================================================================

-- Create audit log table for sensitive operations
CREATE TABLE ai_eval_audit_log (
    audit_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name VARCHAR(100) NOT NULL,
    operation VARCHAR(20) NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
    user_id UUID REFERENCES auth.users(id),
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on audit log
ALTER TABLE ai_eval_audit_log ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "Admins can view audit logs" ON ai_eval_audit_log
    FOR SELECT USING (is_ai_eval_admin());

-- Create audit trigger function
CREATE OR REPLACE FUNCTION ai_eval_audit_trigger()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO ai_eval_audit_log (
        table_name,
        operation,
        user_id,
        record_id,
        old_values,
        new_values,
        ip_address
    ) VALUES (
        TG_TABLE_NAME,
        TG_OP,
        auth.uid(),
        COALESCE(NEW.session_id, NEW.user_id, NEW.access_id, NEW.config_id, NEW.result_id, NEW.resume_id, NEW.item_id),
        CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END,
        inet_client_addr()
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create audit triggers for sensitive tables
CREATE TRIGGER ai_eval_sessions_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON ai_eval_sessions
    FOR EACH ROW EXECUTE FUNCTION ai_eval_audit_trigger();

CREATE TRIGGER ai_eval_access_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON ai_eval_access
    FOR EACH ROW EXECUTE FUNCTION ai_eval_audit_trigger();

CREATE TRIGGER ai_eval_results_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON ai_eval_results
    FOR EACH ROW EXECUTE FUNCTION ai_eval_audit_trigger();

-- =============================================================================
-- PERFORMANCE OPTIMIZATION FOR RLS
-- =============================================================================

-- Create indexes to optimize RLS policy checks
CREATE INDEX idx_ai_eval_access_user_premium ON ai_eval_access(user_id, has_premium_access, expires_at);
CREATE INDEX idx_user_profiles_role ON user_profiles(user_id, role) WHERE role = 'admin';

-- Create statistics for query planner
ANALYZE ai_eval_sessions;
ANALYZE ai_eval_access;
ANALYZE ai_eval_results;

COMMENT ON SCHEMA public IS 'AI Evaluation System RLS Policies - Comprehensive security implementation with premium access control, user data isolation, admin privileges, and audit trails';