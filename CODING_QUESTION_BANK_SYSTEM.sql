-- ============================================================================
-- COMPREHENSIVE CODING QUESTION BANK SYSTEM WITH AI EVALUATION
-- ============================================================================
-- Features:
-- 1. AI code evaluation with multiple fallback layers
-- 2. Time limits based on difficulty level with auto-submission
-- 3. Unique questions per user with backup question pools
-- 4. Tab switching detection and question changing
-- 5. Skill-based question filtering and backup systems
-- 6. Complete frontend/backend integration

-- STEP 1: Enhanced Database Schema
-- ============================================================================

-- Main coding problems table with comprehensive details
CREATE TABLE IF NOT EXISTS coding_problems_bank (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Problem identification
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
    
    -- Technical specifications
    programming_language VARCHAR(50) NOT NULL,
    starter_code TEXT NOT NULL,
    solution_template TEXT,
    expected_solution TEXT, -- For AI comparison
    
    -- Test cases (public and hidden)
    test_cases JSONB NOT NULL DEFAULT '[]',
    hidden_test_cases JSONB DEFAULT '[]',
    
    -- Time limits based on difficulty (in seconds)
    time_limit_easy INTEGER DEFAULT 1800,    -- 30 minutes for easy
    time_limit_medium INTEGER DEFAULT 2700,  -- 45 minutes for medium
    time_limit_hard INTEGER DEFAULT 3600,    -- 60 minutes for hard
    
    -- Skills and topics
    skill_name VARCHAR(100) NOT NULL,
    topics TEXT[] DEFAULT '{}',
    difficulty_points INTEGER DEFAULT 0,
    
    -- AI evaluation criteria
    evaluation_criteria JSONB DEFAULT '{
        "correctness": 40,
        "efficiency": 25,
        "code_quality": 20,
        "best_practices": 10,
        "edge_cases": 5
    }',
    
    -- Question pool management for backups
    question_pool VARCHAR(50) DEFAULT 'main',
    is_backup_question BOOLEAN DEFAULT false,
    backup_for_skill VARCHAR(100),
    
    -- Usage tracking
    usage_count INTEGER DEFAULT 0,
    success_rate DECIMAL(5,2) DEFAULT 0,
    avg_completion_time INTEGER DEFAULT 0,
    
    -- Metadata
    created_by UUID REFERENCES auth.users(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);