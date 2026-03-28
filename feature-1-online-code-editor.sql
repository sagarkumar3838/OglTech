-- ============================================================================
-- FEATURE 1: ONLINE CODE EDITOR & AI EVALUATION SYSTEM
-- ============================================================================
-- This feature creates a VS Code-like online IDE for coding questions
-- with real-time AI evaluation and feedback system
-- ============================================================================

-- ============================================================================
-- 1. CODE EDITOR SESSIONS TABLE
-- ============================================================================
-- Tracks user coding sessions with real-time state management
CREATE TABLE IF NOT EXISTS code_editor_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id UUID REFERENCES coding_questions(id) ON DELETE CASCADE,
    
    -- Session Management
    session_token TEXT UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ended_at TIMESTAMP WITH TIME ZONE,
    
    -- Code State
    current_code TEXT DEFAULT '',
    programming_language TEXT NOT NULL DEFAULT 'javascript',
    theme TEXT DEFAULT 'vs-dark',
    font_size INTEGER DEFAULT 14,
    
    -- Real-time Tracking
    keystrokes_count INTEGER DEFAULT 0,
    time_spent_seconds INTEGER DEFAULT 0,
    compilation_attempts INTEGER DEFAULT 0,
    test_runs INTEGER DEFAULT 0,
    
    -- AI Assistance Tracking
    ai_hints_requested INTEGER DEFAULT 0,
    ai_hints_used INTEGER DEFAULT 0,
    ai_corrections_accepted INTEGER DEFAULT 0,
    
    -- Integrity Monitoring
    copy_paste_events INTEGER DEFAULT 0,
    tab_switches INTEGER DEFAU