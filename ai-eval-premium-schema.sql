-- ============================================================================
-- AI EVALUATION PREMIUM SCHEMA
-- ============================================================================

-- 1. Update User Profiles with Premium and Blocked flags
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN DEFAULT FALSE;

-- 2. News & Jobs Blog Table
CREATE TABLE IF NOT EXISTS ai_eval_news (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company TEXT NOT NULL,
    role_type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    source_url TEXT UNIQUE,
    tags TEXT[] DEFAULT '{}',
    published_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Live Assessment Scores (for Realtime Subscriptions)
CREATE TABLE IF NOT EXISTS ai_eval_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_assessment_sessions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    career_id TEXT,
    skill_id TEXT,
    final_cri_score DECIMAL(10,4),
    mcq_score_details JSONB DEFAULT '{}',
    coding_score_details JSONB DEFAULT '{}',
    scenario_score_details JSONB DEFAULT '{}',
    evaluation_status TEXT DEFAULT 'processing' CHECK (evaluation_status IN ('processing', 'complete', 'failed')),
    feedback_summary TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Admin Resume Pipeline
CREATE TABLE IF NOT EXISTS ai_eval_admin_resume_pipeline (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    session_id UUID REFERENCES ai_eval_assessment_sessions(id) ON DELETE SET NULL,
    raw_resume_text TEXT,
    regenerated_resume_json JSONB DEFAULT '{}',
    company_match_status TEXT DEFAULT 'Pending' CHECK (company_match_status IN ('Pending', 'Send', 'Hold', 'Cancel')),
    selection_status TEXT DEFAULT 'Pending' CHECK (selection_status IN ('Yes', 'No', 'Pending')),
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- STEP 4: INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_ai_eval_scores_session_id ON ai_eval_scores(session_id);
CREATE INDEX IF NOT EXISTS idx_ai_eval_scores_user_id ON ai_eval_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_eval_news_published_at ON ai_eval_news(published_at);
CREATE INDEX IF NOT EXISTS idx_ai_eval_pipeline_user_id ON ai_eval_admin_resume_pipeline(user_id);

-- ============================================================================
-- STEP 5: RLS POLICIES
-- ============================================================================

-- Enable RLS
ALTER TABLE ai_eval_news ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_admin_resume_pipeline ENABLE ROW LEVEL SECURITY;

-- News: Public read, Admin manage (Admins can be identified by metadata or a specific role)
CREATE POLICY "Public read for news" ON ai_eval_news FOR SELECT USING (true);

-- Scores: Users can see their own scores, Admins can see all
CREATE POLICY "Users can view own scores" ON ai_eval_scores FOR SELECT 
USING (auth.uid() = user_id);

-- Pipeline: Admin Only (assuming a way to identify admins, e.g., via metadata or a custom function)
-- For now, let's allow service role or users with a specific role check if possible.
-- Assuming a function is_admin() exists or using a simple check for user metadata.
CREATE POLICY "Admin only management for pipeline" 
ON ai_eval_admin_resume_pipeline FOR ALL 
USING (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Admin only management for news" 
ON ai_eval_news FOR ALL 
USING (auth.jwt() ->> 'role' = 'admin');

-- Trigger for auto-updating updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER tr_ai_eval_news_updated_at BEFORE UPDATE ON ai_eval_news FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER tr_ai_eval_scores_updated_at BEFORE UPDATE ON ai_eval_scores FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER tr_ai_eval_pipeline_updated_at BEFORE UPDATE ON ai_eval_admin_resume_pipeline FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
