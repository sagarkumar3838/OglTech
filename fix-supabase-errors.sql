-- ============================================================================
-- SUPABASE DATABASE FIX SCRIPT
-- Resolves 400/406 Errors in Dashboard
-- ============================================================================

-- 1. Ensure required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Repair user_profiles Table
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    full_name TEXT,
    bio TEXT,
    avatar_url TEXT,
    user_role TEXT,
    experience_level TEXT,
    skills TEXT[],
    interests TEXT[],
    learning_goals TEXT[],
    github_url TEXT,
    linkedin_url TEXT,
    twitter_url TEXT,
    preferred_learning_style TEXT,
    location TEXT,
    is_premium BOOLEAN DEFAULT FALSE,
    is_blocked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add missing columns to user_profiles if it already exists
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT FALSE;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN DEFAULT FALSE;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS full_name TEXT;

-- 3. Repair practice_results Table
CREATE TABLE IF NOT EXISTS practice_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    skill TEXT NOT NULL,
    level TEXT NOT NULL,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    percentage DECIMAL(10,2) NOT NULL,
    time_taken_seconds INTEGER,
    recommended_roles JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Repair cri_calculations Table
CREATE TABLE IF NOT EXISTS cri_calculations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    career_id UUID,                     -- Note: Needs to match career table if exists
    raw_cri DECIMAL(10,4) NOT NULL,
    balanced_cri DECIMAL(10,4) NOT NULL,
    final_cri DECIMAL(10,4) NOT NULL,
    confidence_percentage DECIMAL(10,2) NOT NULL,
    assessment_integrity DECIMAL(10,2) NOT NULL,
    dimension_scores JSONB NOT NULL,
    calculation_metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Ensure scorecards Table (referenced by UserProfileService)
CREATE TABLE IF NOT EXISTS scorecards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    skill_name TEXT NOT NULL,
    overall_score INTEGER NOT NULL,
    status TEXT DEFAULT 'completed',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Enable RLS and Set Policies
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE cri_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE scorecards ENABLE ROW LEVEL SECURITY;

-- Policies for user_profiles
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
CREATE POLICY "Users can view own profile" ON user_profiles FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
CREATE POLICY "Users can update own profile" ON user_profiles FOR UPDATE USING (auth.uid() = user_id);

-- Policies for practice_results
DROP POLICY IF EXISTS "Users can view own results" ON practice_results;
CREATE POLICY "Users can view own results" ON practice_results FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own results" ON practice_results;
CREATE POLICY "Users can insert own results" ON practice_results FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policies for cri_calculations
DROP POLICY IF EXISTS "Users can view own CRI" ON cri_calculations;
CREATE POLICY "Users can view own CRI" ON cri_calculations FOR SELECT USING (auth.uid() = user_id);

-- Policies for scorecards
DROP POLICY IF EXISTS "Users can view own scorecards" ON scorecards;
CREATE POLICY "Users can view own scorecards" ON scorecards FOR SELECT USING (auth.uid() = user_id);

-- ============================================================================
-- FIX COMPLETE
-- ============================================================================
