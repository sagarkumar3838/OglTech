-- Fix CRI Assessment System Foreign Key Issues
-- This removes the problematic sample data and creates a working system

-- First, let's clean up any existing problematic data
DELETE FROM user_assessments WHERE user_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM user_cri_metrics WHERE user_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM cri_calculation_history WHERE user_id = '00000000-0000-0000-0000-000000000001';

-- Add missing columns to user_profiles if they don't exist
DO $$ 
BEGIN
    -- Add full_name column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_profiles' AND column_name = 'full_name') THEN
        ALTER TABLE user_profiles ADD COLUMN full_name TEXT;
    END IF;
    
    -- Add career_goal column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_profiles' AND column_name = 'career_goal') THEN
        ALTER TABLE user_profiles ADD COLUMN career_goal TEXT;
    END IF;
    
    -- Add email column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_profiles' AND column_name = 'email') THEN
        ALTER TABLE user_profiles ADD COLUMN email TEXT;
    END IF;
END $$;

-- Create CRI assessment tables (only if they don't exist)
CREATE TABLE IF NOT EXISTS user_assessments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    assessment_type VARCHAR(20) NOT NULL CHECK (assessment_type IN ('mcq', 'coding', 'scenario')),
    skill VARCHAR(100) NOT NULL,
    level VARCHAR(20) NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
    total_questions INTEGER NOT NULL,
    correct_answers INTEGER NOT NULL,
    time_spent INTEGER NOT NULL, -- in minutes
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    skill_breakdown JSONB NOT NULL DEFAULT '{}', -- Stores breakdown by CRI dimensions
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table to store calculated CRI metrics
CREATE TABLE IF NOT EXISTS user_cri_metrics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    raw_score DECIMAL(5,2) NOT NULL DEFAULT 0,
    balance_factor DECIMAL(3,2) NOT NULL DEFAULT 0,
    reliability_score DECIMAL(3,2) NOT NULL DEFAULT 0,
    final_cri DECIMAL(5,2) NOT NULL DEFAULT 0,
    confidence INTEGER NOT NULL DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 100),
    assessment_integrity INTEGER NOT NULL DEFAULT 0 CHECK (assessment_integrity >= 0 AND assessment_integrity <= 100),
    last_calculated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table to store CRI calculation history
CREATE TABLE IF NOT EXISTS cri_calculation_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    calculation_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    raw_score DECIMAL(5,2) NOT NULL,
    balance_factor DECIMAL(3,2) NOT NULL,
    reliability_score DECIMAL(3,2) NOT NULL,
    final_cri DECIMAL(5,2) NOT NULL,
    confidence INTEGER NOT NULL,
    assessment_integrity INTEGER NOT NULL,
    assessment_count INTEGER NOT NULL DEFAULT 0,
    trigger_reason VARCHAR(100) DEFAULT 'manual_calculation'
);

-- Table to store assessment configurations
CREATE TABLE IF NOT EXISTS assessment_configurations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    assessment_type VARCHAR(20) NOT NULL,
    skill VARCHAR(100) NOT NULL,
    level VARCHAR(20) NOT NULL,
    total_questions INTEGER NOT NULL,
    time_limit INTEGER NOT NULL, -- in minutes
    passing_score INTEGER NOT NULL DEFAULT 70,
    skill_weights JSONB NOT NULL DEFAULT '{}', -- Weights for each CRI dimension
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_assessments_user_id ON user_assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_assessments_type ON user_assessments(assessment_type);
CREATE INDEX IF NOT EXISTS idx_user_assessments_completed ON user_assessments(completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_cri_metrics_user_id ON user_cri_metrics(user_id);
CREATE INDEX IF NOT EXISTS idx_user_cri_metrics_final_cri ON user_cri_metrics(final_cri DESC);
CREATE INDEX IF NOT EXISTS idx_cri_history_user_id ON cri_calculation_history(user_id);
CREATE INDEX IF NOT EXISTS idx_cri_history_date ON cri_calculation_history(calculation_date DESC);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_user_assessments_updated_at ON user_assessments;
CREATE TRIGGER update_user_assessments_updated_at 
    BEFORE UPDATE ON user_assessments 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_cri_metrics_updated_at ON user_cri_metrics;
CREATE TRIGGER update_user_cri_metrics_updated_at 
    BEFORE UPDATE ON user_cri_metrics 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_assessment_configurations_updated_at ON assessment_configurations;
CREATE TRIGGER update_assessment_configurations_updated_at 
    BEFORE UPDATE ON assessment_configurations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create CRI history entry when metrics are updated
CREATE OR REPLACE FUNCTION create_cri_history_entry()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO cri_calculation_history (
        user_id, 
        raw_score, 
        balance_factor, 
        reliability_score, 
        final_cri, 
        confidence, 
        assessment_integrity,
        assessment_count,
        trigger_reason
    )
    SELECT 
        NEW.user_id,
        NEW.raw_score,
        NEW.balance_factor,
        NEW.reliability_score,
        NEW.final_cri,
        NEW.confidence,
        NEW.assessment_integrity,
        (SELECT COUNT(*) FROM user_assessments WHERE user_id = NEW.user_id),
        CASE 
            WHEN TG_OP = 'INSERT' THEN 'initial_calculation'
            ELSE 'recalculation'
        END;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for CRI history
DROP TRIGGER IF EXISTS create_cri_history_on_metrics_change ON user_cri_metrics;
CREATE TRIGGER create_cri_history_on_metrics_change
    AFTER INSERT OR UPDATE ON user_cri_metrics
    FOR EACH ROW EXECUTE FUNCTION create_cri_history_entry();

-- Enable RLS
ALTER TABLE user_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_cri_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE cri_calculation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_configurations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies first to avoid conflicts
DROP POLICY IF EXISTS "Users can view own assessments" ON user_assessments;
DROP POLICY IF EXISTS "Users can insert own assessments" ON user_assessments;
DROP POLICY IF EXISTS "Users can view own CRI metrics" ON user_cri_metrics;
DROP POLICY IF EXISTS "Service can manage CRI metrics" ON user_cri_metrics;
DROP POLICY IF EXISTS "Users can view own CRI history" ON cri_calculation_history;
DROP POLICY IF EXISTS "Authenticated users can view assessment configs" ON assessment_configurations;
DROP POLICY IF EXISTS "Authenticated users can view all assessments for admin" ON user_assessments;
DROP POLICY IF EXISTS "Authenticated users can view all CRI metrics for admin" ON user_cri_metrics;
DROP POLICY IF EXISTS "Authenticated users can view all CRI history for admin" ON cri_calculation_history;

-- Create RLS policies
-- Users can only see their own assessment data
CREATE POLICY "Users can view own assessments" ON user_assessments
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessments" ON user_assessments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can view their own CRI metrics
CREATE POLICY "Users can view own CRI metrics" ON user_cri_metrics
    FOR SELECT USING (auth.uid() = user_id);

-- Allow service role to manage CRI metrics (for automatic calculations)
CREATE POLICY "Service can manage CRI metrics" ON user_cri_metrics
    FOR ALL USING (true);

-- Users can view their own CRI history
CREATE POLICY "Users can view own CRI history" ON cri_calculation_history
    FOR SELECT USING (auth.uid() = user_id);

-- Assessment configurations are readable by all authenticated users
CREATE POLICY "Authenticated users can view assessment configs" ON assessment_configurations
    FOR SELECT USING (auth.role() = 'authenticated');

-- Admin access - allowing all authenticated users to view all data for admin dashboard
CREATE POLICY "Authenticated users can view all assessments for admin" ON user_assessments
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view all CRI metrics for admin" ON user_cri_metrics
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view all CRI history for admin" ON cri_calculation_history
    FOR SELECT USING (auth.role() = 'authenticated');

-- Insert sample assessment configurations (no user data dependencies)
INSERT INTO assessment_configurations (assessment_type, skill, level, total_questions, time_limit, skill_weights) VALUES
-- MCQ Assessments
('mcq', 'JavaScript', 'beginner', 20, 30, '{"problemSolving": 0.3, "appliedExecution": 0.2, "communication": 0.1, "learningAgility": 0.2, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'JavaScript', 'intermediate', 25, 40, '{"problemSolving": 0.3, "appliedExecution": 0.25, "communication": 0.1, "learningAgility": 0.15, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'JavaScript', 'advanced', 30, 50, '{"problemSolving": 0.35, "appliedExecution": 0.25, "communication": 0.1, "learningAgility": 0.1, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'React', 'beginner', 20, 30, '{"problemSolving": 0.3, "appliedExecution": 0.2, "communication": 0.1, "learningAgility": 0.2, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'React', 'intermediate', 25, 40, '{"problemSolving": 0.3, "appliedExecution": 0.25, "communication": 0.1, "learningAgility": 0.15, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'React', 'advanced', 30, 50, '{"problemSolving": 0.35, "appliedExecution": 0.25, "communication": 0.1, "learningAgility": 0.1, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),

-- Coding Assessments
('coding', 'JavaScript', 'beginner', 3, 90, '{"problemSolving": 0.4, "appliedExecution": 0.35, "communication": 0.05, "learningAgility": 0.1, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('coding', 'JavaScript', 'intermediate', 4, 120, '{"problemSolving": 0.4, "appliedExecution": 0.4, "communication": 0.05, "learningAgility": 0.05, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('coding', 'JavaScript', 'advanced', 5, 150, '{"problemSolving": 0.45, "appliedExecution": 0.4, "communication": 0.05, "learningAgility": 0.05, "attentionToDetail": 0.025, "aiCollaboration": 0.025}'),
('coding', 'React', 'beginner', 3, 90, '{"problemSolving": 0.4, "appliedExecution": 0.35, "communication": 0.05, "learningAgility": 0.1, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('coding', 'React', 'intermediate', 4, 120, '{"problemSolving": 0.4, "appliedExecution": 0.4, "communication": 0.05, "learningAgility": 0.05, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('coding', 'React', 'advanced', 5, 150, '{"problemSolving": 0.45, "appliedExecution": 0.4, "communication": 0.05, "learningAgility": 0.05, "attentionToDetail": 0.025, "aiCollaboration": 0.025}'),

-- Scenario Assessments
('scenario', 'System Design', 'intermediate', 3, 60, '{"problemSolving": 0.35, "appliedExecution": 0.2, "communication": 0.25, "learningAgility": 0.1, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('scenario', 'System Design', 'advanced', 4, 90, '{"problemSolving": 0.4, "appliedExecution": 0.2, "communication": 0.25, "learningAgility": 0.05, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('scenario', 'Team Leadership', 'intermediate', 2, 45, '{"problemSolving": 0.2, "appliedExecution": 0.15, "communication": 0.4, "learningAgility": 0.15, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('scenario', 'Project Management', 'intermediate', 3, 60, '{"problemSolving": 0.25, "appliedExecution": 0.2, "communication": 0.3, "learningAgility": 0.15, "attentionToDetail": 0.05, "aiCollaboration": 0.05}')
ON CONFLICT DO NOTHING;

-- Create admin dashboard view that works with existing structure
CREATE OR REPLACE VIEW admin_cri_dashboard AS
SELECT 
    ucm.user_id,
    COALESCE(up.full_name, au.email, 'Unknown User') as full_name,
    COALESCE(up.email, au.email, 'No Email') as email,
    COALESCE(up.career_goal, 'Not Set') as career_goal,
    ucm.final_cri,
    ucm.confidence,
    ucm.assessment_integrity,
    ucm.raw_score,
    ucm.balance_factor,
    ucm.reliability_score,
    ucm.last_calculated,
    (SELECT COUNT(*) FROM user_assessments ua WHERE ua.user_id = ucm.user_id) as total_assessments,
    (SELECT COUNT(DISTINCT assessment_type) FROM user_assessments ua WHERE ua.user_id = ucm.user_id) as assessment_types_completed,
    (SELECT AVG(score) FROM user_assessments ua WHERE ua.user_id = ucm.user_id AND assessment_type = 'mcq') as avg_mcq_score,
    (SELECT AVG(score) FROM user_assessments ua WHERE ua.user_id = ucm.user_id AND assessment_type = 'coding') as avg_coding_score,
    (SELECT AVG(score) FROM user_assessments ua WHERE ua.user_id = ucm.user_id AND assessment_type = 'scenario') as avg_scenario_score
FROM user_cri_metrics ucm
LEFT JOIN user_profiles up ON ucm.user_id = up.user_id
LEFT JOIN auth.users au ON ucm.user_id = au.id
ORDER BY ucm.final_cri DESC;

-- Grant permissions
GRANT SELECT ON admin_cri_dashboard TO authenticated;
GRANT ALL ON user_assessments TO authenticated;
GRANT ALL ON user_cri_metrics TO authenticated;
GRANT SELECT ON cri_calculation_history TO authenticated;
GRANT SELECT ON assessment_configurations TO authenticated;

-- Create a function to add sample CRI data for a real user
CREATE OR REPLACE FUNCTION add_sample_cri_data_for_user(target_user_id UUID)
RETURNS TEXT AS $$
BEGIN
    -- Check if user exists in auth.users
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = target_user_id) THEN
        RETURN 'Error: User ID does not exist in auth.users table';
    END IF;
    
    -- Insert sample assessments
    INSERT INTO user_assessments (user_id, assessment_type, skill, level, score, total_questions, correct_answers, time_spent, skill_breakdown) VALUES
    -- Sample MCQ assessment
    (target_user_id, 'mcq', 'JavaScript', 'intermediate', 85, 25, 21, 35, 
     '{"problemSolving": 88, "appliedExecution": 82, "communication": 85, "learningAgility": 86, "attentionToDetail": 80, "aiCollaboration": 78}'),
    
    -- Sample Coding assessment
    (target_user_id, 'coding', 'JavaScript', 'intermediate', 72, 4, 3, 110, 
     '{"problemSolving": 85, "appliedExecution": 78, "communication": 65, "learningAgility": 75, "attentionToDetail": 82, "aiCollaboration": 70}'),
    
    -- Sample Scenario assessment
    (target_user_id, 'scenario', 'System Design', 'intermediate', 78, 3, 3, 85, 
     '{"problemSolving": 82, "appliedExecution": 75, "communication": 88, "learningAgility": 80, "attentionToDetail": 76, "aiCollaboration": 68}');
    
    -- Calculate and insert CRI metrics
    INSERT INTO user_cri_metrics (user_id, raw_score, balance_factor, reliability_score, final_cri, confidence, assessment_integrity) VALUES
    (target_user_id, 78.5, 0.92, 0.88, 63.7, 88, 81)
    ON CONFLICT (user_id) DO UPDATE SET
        raw_score = EXCLUDED.raw_score,
        balance_factor = EXCLUDED.balance_factor,
        reliability_score = EXCLUDED.reliability_score,
        final_cri = EXCLUDED.final_cri,
        confidence = EXCLUDED.confidence,
        assessment_integrity = EXCLUDED.assessment_integrity,
        last_calculated = NOW();
    
    RETURN 'Sample CRI data added successfully for user: ' || target_user_id;
END;
$$ LANGUAGE plpgsql;

-- Success message
SELECT 'CRI Assessment System created successfully! Use add_sample_cri_data_for_user(user_id) to add test data for real users.' as status;