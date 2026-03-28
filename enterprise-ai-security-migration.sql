-- =====================================================
-- Enterprise AI Coding System - Security Migration
-- =====================================================
-- This migration creates all security-related tables for the AI coding evaluation system
-- Run this in Supabase SQL Editor after the main coding problems schema

-- =====================================================
-- 1. CREATE SECURITY TABLES
-- =====================================================

-- Security events logging table
CREATE TABLE IF NOT EXISTS security_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(50) NOT NULL,
    ip_address INET,
    user_id UUID REFERENCES auth.users(id),
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    details JSONB NOT NULL DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Blocked IPs for security protection
CREATE TABLE IF NOT EXISTS blocked_ips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ip_address INET NOT NULL UNIQUE,
    reason TEXT NOT NULL,
    blocked_until TIMESTAMP,
    auto_blocked BOOLEAN DEFAULT false,
    block_count INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Rate limiting tracking per provider and user
CREATE TABLE IF NOT EXISTS rate_limits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    identifier VARCHAR(255) NOT NULL, -- IP address or user_id
    provider VARCHAR(50) NOT NULL,
    requests_count INTEGER DEFAULT 0,
    window_start TIMESTAMP DEFAULT NOW(),
    last_request TIMESTAMP DEFAULT NOW(),
    daily_count INTEGER DEFAULT 0,
    daily_reset_at DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(identifier, provider)
);

-- AI provider usage statistics and performance metrics
CREATE TABLE IF NOT EXISTS ai_provider_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(50) NOT NULL,
    date DATE DEFAULT CURRENT_DATE,
    requests_count INTEGER DEFAULT 0,
    successful_requests INTEGER DEFAULT 0,
    failed_requests INTEGER DEFAULT 0,
    rate_limited_requests INTEGER DEFAULT 0,
    average_response_time INTEGER DEFAULT 0, -- milliseconds
    total_tokens_used INTEGER DEFAULT 0,
    total_cost DECIMAL(10,4) DEFAULT 0.0000, -- in USD
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(provider, date)
);

-- Comprehensive audit log for all code evaluations
CREATE TABLE IF NOT EXISTS evaluation_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    problem_id UUID REFERENCES coding_problems(id),
    submission_id UUID REFERENCES code_submissions(id),
    provider_used VARCHAR(50) NOT NULL,
    evaluation_score INTEGER,
    security_violations JSONB DEFAULT '[]',
    rate_limited BOOLEAN DEFAULT false,
    fallback_used BOOLEAN DEFAULT false,
    response_time INTEGER, -- milliseconds
    tokens_used INTEGER DEFAULT 0,
    cost DECIMAL(8,4) DEFAULT 0.0000,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- User security profiles with trust scoring
CREATE TABLE IF NOT EXISTS user_security_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) UNIQUE,
    trust_score INTEGER DEFAULT 100 CHECK (trust_score >= 0 AND trust_score <= 100),
    security_violations_count INTEGER DEFAULT 0,
    last_violation_at TIMESTAMP,
    is_flagged BOOLEAN DEFAULT false,
    flagged_reason TEXT,
    flagged_at TIMESTAMP,
    total_evaluations INTEGER DEFAULT 0,
    successful_evaluations INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- 2. ENABLE ROW LEVEL SECURITY (RLS)
-- =====================================================

ALTER TABLE security_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_ips ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_provider_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluation_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_security_profiles ENABLE ROW LEVEL SECURITY;
-- =====================================================
-- 3. CREATE RLS POLICIES
-- =====================================================

-- Security Events Policies
CREATE POLICY "Admins can view all security events" ON security_events
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Users can view their own security events" ON security_events
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert security events" ON security_events
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can update security events" ON security_events
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

-- Blocked IPs Policies
CREATE POLICY "Admins can view all blocked IPs" ON blocked_ips
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can manage blocked IPs" ON blocked_ips
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "System can insert blocked IPs" ON blocked_ips
    FOR INSERT WITH CHECK (true);

-- Rate Limits Policies
CREATE POLICY "Users can view their own rate limits" ON rate_limits
    FOR SELECT USING (
        identifier = auth.uid()::text OR
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can view all rate limits" ON rate_limits
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "System can manage rate limits" ON rate_limits
    FOR ALL WITH CHECK (true);

-- AI Provider Stats Policies
CREATE POLICY "Admins can view AI provider stats" ON ai_provider_stats
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "System can manage AI provider stats" ON ai_provider_stats
    FOR ALL WITH CHECK (true);

-- Evaluation Audit Log Policies
CREATE POLICY "Users can view their own evaluation audit" ON evaluation_audit_log
    FOR SELECT USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can view all evaluation audits" ON evaluation_audit_log
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "System can insert evaluation audit" ON evaluation_audit_log
    FOR INSERT WITH CHECK (true);

-- User Security Profiles Policies
CREATE POLICY "Users can view their own security profile" ON user_security_profiles
    FOR SELECT USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can view all security profiles" ON user_security_profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "System can manage security profiles" ON user_security_profiles
    FOR ALL WITH CHECK (true);

CREATE POLICY "Users can update their own security profile" ON user_security_profiles
    FOR UPDATE USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
-- =====================================================
-- 4. CREATE PERFORMANCE INDEXES
-- =====================================================

-- Security Events Indexes
CREATE INDEX IF NOT EXISTS idx_security_events_type ON security_events(event_type);
CREATE INDEX IF NOT EXISTS idx_security_events_ip ON security_events(ip_address);
CREATE INDEX IF NOT EXISTS idx_security_events_user ON security_events(user_id);
CREATE INDEX IF NOT EXISTS idx_security_events_created ON security_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_events_severity ON security_events(severity);
CREATE INDEX IF NOT EXISTS idx_security_events_type_created ON security_events(event_type, created_at DESC);

-- Blocked IPs Indexes
CREATE INDEX IF NOT EXISTS idx_blocked_ips_ip ON blocked_ips(ip_address);
CREATE INDEX IF NOT EXISTS idx_blocked_ips_until ON blocked_ips(blocked_until);
CREATE INDEX IF NOT EXISTS idx_blocked_ips_auto ON blocked_ips(auto_blocked);
CREATE INDEX IF NOT EXISTS idx_blocked_ips_created ON blocked_ips(created_at DESC);

-- Rate Limits Indexes
CREATE INDEX IF NOT EXISTS idx_rate_limits_identifier ON rate_limits(identifier);
CREATE INDEX IF NOT EXISTS idx_rate_limits_provider ON rate_limits(provider);
CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON rate_limits(window_start);
CREATE INDEX IF NOT EXISTS idx_rate_limits_daily_reset ON rate_limits(daily_reset_at);
CREATE INDEX IF NOT EXISTS idx_rate_limits_identifier_provider ON rate_limits(identifier, provider);
CREATE INDEX IF NOT EXISTS idx_rate_limits_last_request ON rate_limits(last_request DESC);

-- AI Provider Stats Indexes
CREATE INDEX IF NOT EXISTS idx_ai_provider_stats_provider ON ai_provider_stats(provider);
CREATE INDEX IF NOT EXISTS idx_ai_provider_stats_date ON ai_provider_stats(date DESC);
CREATE INDEX IF NOT EXISTS idx_ai_provider_stats_provider_date ON ai_provider_stats(provider, date DESC);
CREATE INDEX IF NOT EXISTS idx_ai_provider_stats_requests ON ai_provider_stats(requests_count DESC);

-- Evaluation Audit Log Indexes
CREATE INDEX IF NOT EXISTS idx_evaluation_audit_user ON evaluation_audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_evaluation_audit_provider ON evaluation_audit_log(provider_used);
CREATE INDEX IF NOT EXISTS idx_evaluation_audit_created ON evaluation_audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_evaluation_audit_problem ON evaluation_audit_log(problem_id);
CREATE INDEX IF NOT EXISTS idx_evaluation_audit_submission ON evaluation_audit_log(submission_id);
CREATE INDEX IF NOT EXISTS idx_evaluation_audit_ip ON evaluation_audit_log(ip_address);
CREATE INDEX IF NOT EXISTS idx_evaluation_audit_rate_limited ON evaluation_audit_log(rate_limited);
CREATE INDEX IF NOT EXISTS idx_evaluation_audit_fallback ON evaluation_audit_log(fallback_used);

-- User Security Profiles Indexes
CREATE INDEX IF NOT EXISTS idx_user_security_profiles_user ON user_security_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_security_profiles_flagged ON user_security_profiles(is_flagged);
CREATE INDEX IF NOT EXISTS idx_user_security_profiles_trust_score ON user_security_profiles(trust_score);
CREATE INDEX IF NOT EXISTS idx_user_security_profiles_violations ON user_security_profiles(security_violations_count DESC);
CREATE INDEX IF NOT EXISTS idx_user_security_profiles_last_violation ON user_security_profiles(last_violation_at DESC);

-- =====================================================
-- 5. CREATE POSTGRESQL FUNCTIONS
-- =====================================================

-- Function to update user security profile when security events occur
CREATE OR REPLACE FUNCTION update_user_security_profile()
RETURNS TRIGGER AS $$
BEGIN
    -- Only process events that affect user trust score
    IF NEW.event_type IN (
        'code_security_violation', 
        'rate_limit_exceeded', 
        'suspicious_activity',
        'content_violation',
        'authentication_failure',
        'malicious_code_detected'
    ) AND NEW.user_id IS NOT NULL THEN
        
        -- Insert or update user security profile
        INSERT INTO user_security_profiles (
            user_id, 
            security_violations_count, 
            last_violation_at,
            trust_score
        )
        VALUES (
            NEW.user_id, 
            1, 
            NEW.created_at,
            95  -- Start with 95 instead of 100 after first violation
        )
        ON CONFLICT (user_id) DO UPDATE SET
            security_violations_count = user_security_profiles.security_violations_count + 1,
            last_violation_at = NEW.created_at,
            trust_score = GREATEST(0, user_security_profiles.trust_score - 5),
            updated_at = NOW(),
            -- Auto-flag users with very low trust scores
            is_flagged = CASE 
                WHEN (user_security_profiles.trust_score - 5) <= 20 THEN true
                ELSE user_security_profiles.is_flagged
            END,
            flagged_reason = CASE 
                WHEN (user_security_profiles.trust_score - 5) <= 20 AND NOT user_security_profiles.is_flagged 
                THEN 'Automatic flag: Trust score below 20'
                ELSE user_security_profiles.flagged_reason
            END,
            flagged_at = CASE 
                WHEN (user_security_profiles.trust_score - 5) <= 20 AND NOT user_security_profiles.is_flagged 
                THEN NOW()
                ELSE user_security_profiles.flagged_at
            END;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to cleanup old rate limit records (older than 1 day)
CREATE OR REPLACE FUNCTION cleanup_old_rate_limits()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    -- Delete rate limit records older than 1 day
    DELETE FROM rate_limits 
    WHERE window_start < NOW() - INTERVAL '1 day'
    AND last_request < NOW() - INTERVAL '1 day';
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    -- Log the cleanup operation
    INSERT INTO security_events (event_type, severity, details)
    VALUES (
        'rate_limit_cleanup',
        'low',
        jsonb_build_object(
            'deleted_records', deleted_count,
            'cleanup_time', NOW()
        )
    );
    
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
-- Function to get comprehensive security dashboard statistics
CREATE OR REPLACE FUNCTION get_security_dashboard_stats()
RETURNS TABLE (
    total_events_24h INTEGER,
    critical_events_24h INTEGER,
    blocked_ips_count INTEGER,
    flagged_users_count INTEGER,
    avg_trust_score DECIMAL(5,2),
    total_evaluations_today INTEGER,
    successful_evaluations_today INTEGER,
    rate_limited_requests_today INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*)::INTEGER FROM security_events WHERE created_at > NOW() - INTERVAL '24 hours'),
        (SELECT COUNT(*)::INTEGER FROM security_events WHERE severity = 'critical' AND created_at > NOW() - INTERVAL '24 hours'),
        (SELECT COUNT(*)::INTEGER FROM blocked_ips WHERE blocked_until > NOW() OR blocked_until IS NULL),
        (SELECT COUNT(*)::INTEGER FROM user_security_profiles WHERE is_flagged = true),
        (SELECT COALESCE(AVG(trust_score), 100.0)::DECIMAL(5,2) FROM user_security_profiles),
        (SELECT COUNT(*)::INTEGER FROM evaluation_audit_log WHERE created_at::DATE = CURRENT_DATE),
        (SELECT COUNT(*)::INTEGER FROM evaluation_audit_log WHERE created_at::DATE = CURRENT_DATE AND evaluation_score IS NOT NULL),
        (SELECT COUNT(*)::INTEGER FROM evaluation_audit_log WHERE created_at::DATE = CURRENT_DATE AND rate_limited = true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if IP should be blocked based on suspicious activity
CREATE OR REPLACE FUNCTION check_ip_for_blocking(check_ip INET)
RETURNS BOOLEAN AS $$
DECLARE
    recent_violations INTEGER;
    should_block BOOLEAN := false;
BEGIN
    -- Count security violations from this IP in the last hour
    SELECT COUNT(*) INTO recent_violations
    FROM security_events 
    WHERE ip_address = check_ip 
    AND created_at > NOW() - INTERVAL '1 hour'
    AND severity IN ('high', 'critical');
    
    -- Block if more than 5 violations in the last hour
    IF recent_violations >= 5 THEN
        should_block := true;
        
        -- Insert or update blocked IP
        INSERT INTO blocked_ips (ip_address, reason, blocked_until, auto_blocked)
        VALUES (
            check_ip, 
            'Automatic block: ' || recent_violations || ' violations in 1 hour',
            NOW() + INTERVAL '24 hours',
            true
        )
        ON CONFLICT (ip_address) DO UPDATE SET
            block_count = blocked_ips.block_count + 1,
            blocked_until = NOW() + INTERVAL '24 hours',
            updated_at = NOW(),
            reason = 'Automatic block: ' || recent_violations || ' violations in 1 hour (Block #' || (blocked_ips.block_count + 1) || ')';
    END IF;
    
    RETURN should_block;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update AI provider statistics
CREATE OR REPLACE FUNCTION update_ai_provider_stats(
    p_provider VARCHAR(50),
    p_success BOOLEAN,
    p_response_time INTEGER DEFAULT NULL,
    p_tokens_used INTEGER DEFAULT 0,
    p_cost DECIMAL(8,4) DEFAULT 0.0000
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO ai_provider_stats (
        provider,
        date,
        requests_count,
        successful_requests,
        failed_requests,
        average_response_time,
        total_tokens_used,
        total_cost
    )
    VALUES (
        p_provider,
        CURRENT_DATE,
        1,
        CASE WHEN p_success THEN 1 ELSE 0 END,
        CASE WHEN p_success THEN 0 ELSE 1 END,
        COALESCE(p_response_time, 0),
        p_tokens_used,
        p_cost
    )
    ON CONFLICT (provider, date) DO UPDATE SET
        requests_count = ai_provider_stats.requests_count + 1,
        successful_requests = ai_provider_stats.successful_requests + CASE WHEN p_success THEN 1 ELSE 0 END,
        failed_requests = ai_provider_stats.failed_requests + CASE WHEN p_success THEN 0 ELSE 1 END,
        average_response_time = CASE 
            WHEN p_response_time IS NOT NULL THEN
                ((ai_provider_stats.average_response_time * (ai_provider_stats.requests_count - 1)) + p_response_time) / ai_provider_stats.requests_count
            ELSE ai_provider_stats.average_response_time
        END,
        total_tokens_used = ai_provider_stats.total_tokens_used + p_tokens_used,
        total_cost = ai_provider_stats.total_cost + p_cost,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 6. CREATE TRIGGERS
-- =====================================================

-- Trigger to update security profiles after security events
CREATE TRIGGER trigger_update_security_profile
    AFTER INSERT ON security_events
    FOR EACH ROW
    EXECUTE FUNCTION update_user_security_profile();

-- Trigger to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply update triggers to tables with updated_at columns
CREATE TRIGGER update_blocked_ips_updated_at 
    BEFORE UPDATE ON blocked_ips 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rate_limits_updated_at 
    BEFORE UPDATE ON rate_limits 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_provider_stats_updated_at 
    BEFORE UPDATE ON ai_provider_stats 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_security_profiles_updated_at 
    BEFORE UPDATE ON user_security_profiles 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 7. CREATE MONITORING VIEWS
-- =====================================================

-- Security events summary view
CREATE OR REPLACE VIEW security_events_summary AS
SELECT 
    event_type,
    severity,
    COUNT(*) as event_count,
    COUNT(DISTINCT user_id) as unique_users,
    COUNT(DISTINCT ip_address) as unique_ips,
    MAX(created_at) as last_occurrence,
    MIN(created_at) as first_occurrence
FROM security_events 
WHERE created_at > NOW() - INTERVAL '24 hours'
GROUP BY event_type, severity
ORDER BY event_count DESC;

-- AI provider performance view
CREATE OR REPLACE VIEW ai_provider_performance AS
SELECT 
    provider,
    date,
    requests_count,
    successful_requests,
    failed_requests,
    rate_limited_requests,
    ROUND((successful_requests::DECIMAL / NULLIF(requests_count, 0)) * 100, 2) as success_rate,
    average_response_time,
    total_tokens_used,
    total_cost
FROM ai_provider_stats
WHERE date >= CURRENT_DATE - INTERVAL '7 days'
ORDER BY date DESC, provider;

-- User security overview
CREATE OR REPLACE VIEW user_security_overview AS
SELECT 
    usp.user_id,
    up.email,
    usp.trust_score,
    usp.security_violations_count,
    usp.is_flagged,
    usp.flagged_reason,
    usp.total_evaluations,
    usp.successful_evaluations,
    ROUND((usp.successful_evaluations::DECIMAL / NULLIF(usp.total_evaluations, 0)) * 100, 2) as success_rate,
    usp.last_violation_at,
    usp.created_at
FROM user_security_profiles usp
LEFT JOIN auth.users up ON usp.user_id = up.id
ORDER BY usp.trust_score ASC, usp.security_violations_count DESC;
-- =====================================================
-- 8. INITIAL DATA AND SETUP
-- =====================================================

-- Create security profiles for existing users
INSERT INTO user_security_profiles (user_id, trust_score, total_evaluations, successful_evaluations)
SELECT 
    id, 
    100, -- Start all users with perfect trust score
    0,   -- No evaluations yet
    0    -- No successful evaluations yet
FROM auth.users
ON CONFLICT (user_id) DO NOTHING;

-- Insert initial AI provider stats for tracking
INSERT INTO ai_provider_stats (provider, date, requests_count, successful_requests, failed_requests)
VALUES 
    ('claude-haiku', CURRENT_DATE, 0, 0, 0),
    ('gemini-flash', CURRENT_DATE, 0, 0, 0),
    ('ollama-local', CURRENT_DATE, 0, 0, 0),
    ('groq', CURRENT_DATE, 0, 0, 0)
ON CONFLICT (provider, date) DO NOTHING;

-- =====================================================
-- 9. SCHEDULED CLEANUP JOBS (Optional - requires pg_cron extension)
-- =====================================================

-- Note: These require the pg_cron extension to be enabled in Supabase
-- Uncomment and run separately if you have pg_cron enabled

/*
-- Schedule daily cleanup of old rate limits at 2 AM
SELECT cron.schedule('cleanup-rate-limits', '0 2 * * *', 'SELECT cleanup_old_rate_limits();');

-- Schedule daily cleanup of old security events (keep 30 days)
SELECT cron.schedule('cleanup-security-events', '0 3 * * *', 
    'DELETE FROM security_events WHERE created_at < NOW() - INTERVAL ''30 days'';'
);

-- Schedule daily AI provider stats reset
SELECT cron.schedule('reset-daily-stats', '0 0 * * *', 
    'UPDATE rate_limits SET daily_count = 0, daily_reset_at = CURRENT_DATE WHERE daily_reset_at < CURRENT_DATE;'
);
*/

-- =====================================================
-- 10. COMMENTS AND DOCUMENTATION
-- =====================================================

COMMENT ON TABLE security_events IS 'Logs all security-related events in the AI coding system';
COMMENT ON TABLE blocked_ips IS 'Stores blocked IP addresses for security protection';
COMMENT ON TABLE rate_limits IS 'Tracks rate limiting for AI providers per user/IP';
COMMENT ON TABLE ai_provider_stats IS 'Statistics and performance metrics for AI providers';
COMMENT ON TABLE evaluation_audit_log IS 'Comprehensive audit trail for all code evaluations';
COMMENT ON TABLE user_security_profiles IS 'Security profiles and trust scores for users';

COMMENT ON FUNCTION update_user_security_profile() IS 'Automatically updates user trust scores when security violations occur';
COMMENT ON FUNCTION cleanup_old_rate_limits() IS 'Removes rate limit records older than 1 day to maintain performance';
COMMENT ON FUNCTION get_security_dashboard_stats() IS 'Returns comprehensive security statistics for admin dashboard';
COMMENT ON FUNCTION check_ip_for_blocking(INET) IS 'Checks if an IP should be automatically blocked based on violation patterns';
COMMENT ON FUNCTION update_ai_provider_stats(VARCHAR, BOOLEAN, INTEGER, INTEGER, DECIMAL) IS 'Updates AI provider usage statistics and performance metrics';

-- =====================================================
-- 11. VERIFICATION QUERIES
-- =====================================================

-- Verify all tables were created
SELECT 
    schemaname,
    tablename,
    tableowner,
    hasindexes,
    hasrules,
    hastriggers
FROM pg_tables 
WHERE tablename IN (
    'security_events',
    'blocked_ips', 
    'rate_limits',
    'ai_provider_stats',
    'evaluation_audit_log',
    'user_security_profiles'
)
ORDER BY tablename;

-- Verify RLS is enabled
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename IN (
    'security_events',
    'blocked_ips', 
    'rate_limits',
    'ai_provider_stats',
    'evaluation_audit_log',
    'user_security_profiles'
)
ORDER BY tablename;

-- Verify indexes were created
SELECT 
    indexname,
    tablename,
    indexdef
FROM pg_indexes 
WHERE tablename IN (
    'security_events',
    'blocked_ips', 
    'rate_limits',
    'ai_provider_stats',
    'evaluation_audit_log',
    'user_security_profiles'
)
ORDER BY tablename, indexname;

-- =====================================================
-- 12. SUCCESS MESSAGE
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '✅ Enterprise AI Security Migration completed successfully!';
    RAISE NOTICE '📊 Created 6 security tables with RLS enabled';
    RAISE NOTICE '🔒 Applied comprehensive RLS policies for user/admin access';
    RAISE NOTICE '⚡ Added performance indexes on all frequently queried columns';
    RAISE NOTICE '🔧 Created security functions and triggers';
    RAISE NOTICE '📈 Set up monitoring views and dashboard functions';
    RAISE NOTICE '🎯 Ready for production use with enterprise-grade security!';
END $$;