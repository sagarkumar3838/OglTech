-- Security and monitoring tables for AI coding system
-- Run this after the main coding problems schema

-- Security events logging
CREATE TABLE IF NOT EXISTS security_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(50) NOT NULL,
    ip_address INET,
    user_id UUID REFERENCES auth.users(id),
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    details JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Blocked IPs for security
CREATE TABLE IF NOT EXISTS blocked_ips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ip_address INET NOT NULL UNIQUE,
    reason TEXT NOT NULL,
    blocked_until TIMESTAMP,
    auto_blocked BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Rate limiting tracking
CREATE TABLE IF NOT EXISTS rate_limits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    identifier VARCHAR(255) NOT NULL, -- IP address or user_id
    provider VARCHAR(50) NOT NULL,
    requests_count INTEGER DEFAULT 0,
    window_start TIMESTAMP DEFAULT NOW(),
    last_request TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(identifier, provider)
);

-- AI provider usage statistics
CREATE TABLE IF NOT EXISTS ai_provider_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(50) NOT NULL,
    date DATE DEFAULT CURRENT_DATE,
    requests_count INTEGER DEFAULT 0,
    successful_requests INTEGER DEFAULT 0,
    failed_requests INTEGER DEFAULT 0,
    average_response_time INTEGER DEFAULT 0, -- milliseconds
    total_tokens_used INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(provider, date)
);

-- Code evaluation audit log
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
    created_at TIMESTAMP DEFAULT NOW()
);

-- User security profiles
CREATE TABLE IF NOT EXISTS user_security_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) UNIQUE,
    trust_score INTEGER DEFAULT 100 CHECK (trust_score >= 0 AND trust_score <= 100),
    security_violations_count INTEGER DEFAULT 0,
    last_violation_at TIMESTAMP,
    is_flagged BOOLEAN DEFAULT false,
    flagged_reason TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE security_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_ips ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_provider_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluation_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_security_profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for security_events
CREATE POLICY "Admins can view all security events" ON security_events
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "System can insert security events" ON security_events
    FOR INSERT WITH CHECK (true);

-- RLS Policies for blocked_ips
CREATE POLICY "Admins can manage blocked IPs" ON blocked_ips
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

-- RLS Policies for rate_limits
CREATE POLICY "Users can view their own rate limits" ON rate_limits
    FOR SELECT USING (
        identifier = auth.uid()::text OR
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "System can manage rate limits" ON rate_limits
    FOR ALL WITH CHECK (true);

-- RLS Policies for ai_provider_stats
CREATE POLICY "Admins can view AI provider stats" ON ai_provider_stats
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "System can update AI provider stats" ON ai_provider_stats
    FOR ALL WITH CHECK (true);

-- RLS Policies for evaluation_audit_log
CREATE POLICY "Users can view their own evaluation audit" ON evaluation_audit_log
    FOR SELECT USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "System can insert evaluation audit" ON evaluation_audit_log
    FOR INSERT WITH CHECK (true);

-- RLS Policies for user_security_profiles
CREATE POLICY "Users can view their own security profile" ON user_security_profiles
    FOR SELECT USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "System can manage security profiles" ON user_security_profiles
    FOR ALL WITH CHECK (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_security_events_type ON security_events(event_type);
CREATE INDEX IF NOT EXISTS idx_security_events_ip ON security_events(ip_address);
CREATE INDEX IF NOT EXISTS idx_security_events_user ON security_events(user_id);
CREATE INDEX IF NOT EXISTS idx_security_events_created ON security_events(created_at);

CREATE INDEX IF NOT EXISTS idx_blocked_ips_ip ON blocked_ips(ip_address);
CREATE INDEX IF NOT EXISTS idx_blocked_ips_until ON blocked_ips(blocked_until);

CREATE INDEX IF NOT EXISTS idx_rate_limits_identifier ON rate_limits(identifier);
CREATE INDEX IF NOT EXISTS idx_rate_limits_provider ON rate_limits(provider);
CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON rate_limits(window_start);

CREATE INDEX IF NOT EXISTS idx_ai_provider_stats_provider ON ai_provider_stats(provider);
CREATE INDEX IF NOT EXISTS idx_ai_provider_stats_date ON ai_provider_stats(date);

CREATE INDEX IF NOT EXISTS idx_evaluation_audit_user ON evaluation_audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_evaluation_audit_provider ON evaluation_audit_log(provider_used);
CREATE INDEX IF NOT EXISTS idx_evaluation_audit_created ON evaluation_audit_log(created_at);

CREATE INDEX IF NOT EXISTS idx_user_security_profiles_user ON user_security_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_security_profiles_flagged ON user_security_profiles(is_flagged);

-- Functions for security monitoring
CREATE OR REPLACE FUNCTION update_user_security_profile()
RETURNS TRIGGER AS $$
BEGIN
    -- Update user security profile when security event occurs
    IF NEW.event_type IN ('code_security_violation', 'rate_limit_exceeded', 'suspicious_activity') THEN
        INSERT INTO user_security_profiles (user_id, security_violations_count, last_violation_at)
        VALUES (NEW.user_id, 1, NEW.created_at)
        ON CONFLICT (user_id) DO UPDATE SET
            security_violations_count = user_security_profiles.security_violations_count + 1,
            last_violation_at = NEW.created_at,
            trust_score = GREATEST(0, user_security_profiles.trust_score - 5),
            updated_at = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update security profiles
CREATE TRIGGER trigger_update_security_profile
    AFTER INSERT ON security_events
    FOR EACH ROW
    EXECUTE FUNCTION update_user_security_profile();

-- Function to clean old rate limit records
CREATE OR REPLACE FUNCTION cleanup_old_rate_limits()
RETURNS void AS $$
BEGIN
    DELETE FROM rate_limits 
    WHERE window_start < NOW() - INTERVAL '1 day';
END;
$$ LANGUAGE plpgsql;

-- Function to get security dashboard stats
CREATE OR REPLACE FUNCTION get_security_dashboard_stats()
RETURNS TABLE (
    total_events INTEGER,
    critical_events INTEGER,
    blocked_ips_count INTEGER,
    flagged_users_count INTEGER,
    avg_trust_score DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*)::INTEGER FROM security_events WHERE created_at > NOW() - INTERVAL '24 hours'),
        (SELECT COUNT(*)::INTEGER FROM security_events WHERE severity = 'critical' AND created_at > NOW() - INTERVAL '24 hours'),
        (SELECT COUNT(*)::INTEGER FROM blocked_ips WHERE blocked_until > NOW() OR blocked_until IS NULL),
        (SELECT COUNT(*)::INTEGER FROM user_security_profiles WHERE is_flagged = true),
        (SELECT COALESCE(AVG(trust_score), 100.0) FROM user_security_profiles);
END;
$$ LANGUAGE plpgsql;

-- Views for monitoring
CREATE OR REPLACE VIEW security_events_summary AS
SELECT 
    event_type,
    severity,
    COUNT(*) as event_count,
    COUNT(DISTINCT user_id) as unique_users,
    COUNT(DISTINCT ip_address) as unique_ips,
    MAX(created_at) as last_occurrence
FROM security_events 
WHERE created_at > NOW() - INTERVAL '24 hours'
GROUP BY event_type, severity
ORDER BY event_count DESC;

CREATE OR REPLACE VIEW ai_provider_performance AS
SELECT 
    provider,
    date,
    requests_count,
    successful_requests,
    failed_requests,
    ROUND((successful_requests::DECIMAL / NULLIF(requests_count, 0)) * 100, 2) as success_rate,
    average_response_time
FROM ai_provider_stats
WHERE date >= CURRENT_DATE - INTERVAL '7 days'
ORDER BY date DESC, provider;

-- Comments for documentation
COMMENT ON TABLE security_events IS 'Logs all security-related events in the system';
COMMENT ON TABLE blocked_ips IS 'Stores blocked IP addresses for security';
COMMENT ON TABLE rate_limits IS 'Tracks rate limiting for AI providers and users';
COMMENT ON TABLE ai_provider_stats IS 'Statistics for AI provider usage and performance';
COMMENT ON TABLE evaluation_audit_log IS 'Audit trail for all code evaluations';
COMMENT ON TABLE user_security_profiles IS 'Security profiles and trust scores for users';

-- Initial data
INSERT INTO user_security_profiles (user_id, trust_score)
SELECT id, 100 FROM auth.users
ON CONFLICT (user_id) DO NOTHING;