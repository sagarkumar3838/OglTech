-- STEP 1: Create CRI Assessment Tables Only
-- Run this first to create the basic table structure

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

-- Create user_assessments table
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

-- Create user_cri_metrics table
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

-- Create cri_calculation_history table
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

-- Create assessment_configurations table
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

-- Success message
SELECT 'Step 1 Complete: CRI tables created successfully!' as status;