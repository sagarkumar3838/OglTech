-- AI Evaluation System Database Optimization
-- Advanced indexes, constraints, and performance optimizations
-- Designed for high-traffic production environment with 50+ concurrent users

-- =============================================================================
-- ADVANCED PERFORMANCE INDEXES
-- =============================================================================

-- Composite indexes for common query patterns
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_eval_sessions_user_status_type_time 
ON ai_eval_sessions(user_id, status, assessment_type, created_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_eval_results_user_score_time 
ON ai_eval_results(user_id, composite_score DESC, completed_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_eval_warnings_session_severity_time 
ON ai_eval_warnings(session_id, severity, created_at DESC);

-- Partial indexes for active sessions (most frequently queried)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_eval_sessions_active_users 
ON ai_eval_sessions(user_id, created_at DESC) 
WHERE status = 'active';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_eval_sessions_completed_recent 
ON ai_eval_sessions(user_id, end_time DESC) 
WHERE status = 'completed' AND end_time > NOW() - INTERVAL '30 days';

-- Indexes for premium access checks (critical for RLS performance)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_eval_access_premium_valid 
ON ai_eval_access(user_id, has_premium_access) 
WHERE has_premium_access = TRUE AND (expires_at IS NULL OR expires_at > NOW());

-- Indexes for leaderboard queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_eval_results_leaderboard 
ON ai_eval_results(cri_score DESC, composite_score DESC, completed_at DESC);

-- Indexes for analytics queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_eval_mcq_responses_correctness 
ON ai_eval_mcq_responses(u