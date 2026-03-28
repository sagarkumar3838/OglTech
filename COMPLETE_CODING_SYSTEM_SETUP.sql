-- ============================================================================
-- COMPLETE CODING SYSTEM SETUP - RUN THIS NOW
-- ============================================================================
-- This will complete your coding system setup

-- STEP 1: Run the main coding system
-- ============================================================================

-- Drop existing tables if they exist (CASCADE removes dependencies)
DROP TABLE IF EXISTS coding_submissions CASCADE;
DROP TABLE IF EXISTS ai_evaluation_logs CASCADE;
DROP TABLE IF EXISTS proctoring_events CASCADE;
DROP TABLE IF EXISTS user_coding_assignments CASCADE;
DROP TABLE IF EXISTS coding_questions_bank CASCADE;
DROP TABLE IF EXISTS coding_questions_csv_import CASCADE;

-- STEP 2: Create Main Coding Questions Bank
-- ============================================================================

CREATE TABLE coding_questions_bank (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Question identification
    question_title VARCHAR(255) NOT NULL,
    question_description TEXT NOT NULL,
    
    -- Skill and level organization
    skill_name VARCHAR(100) NOT NULL, -- 'JavaScript', 'Python', 'Java', etc.
    difficulty_level VARCHAR(20) NOT NULL CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
    
    -- Programming language
    programming_language VARCHAR(50) NOT NULL,
    
    -- Question content
    problem_statement TEXT NOT NULL,
    input_format TEXT,
    output_format TEXT,
    constraints TEXT,
    examples JSONB DEFAULT '[]', -- Array of input/output examples
    
    -- Code templates and solutions
    starter_code TEXT NOT NULL, -- Template code for user to start with
    correct_solution TEXT NOT NULL, -- The correct/optimal solution
    alternative_solutions TEXT[], -- Array of other valid solutions
    
    -- Test cases for validation
    test_cases JSONB NOT NULL DEFAULT '[]', -- Public test cases shown to user
    hidden_test_cases JSONB NOT NULL DEFAULT '[]', -- Hidden test cases for evaluation
    
    -- AI evaluation criteria
    evaluation_rubric JSONB DEFAULT '{
        "correctness": {"weight": 40, "description": "Does the code produce correct output?"},
        "efficiency": {"weight": 25, "description": "Is the algorithm efficient?"},
        "code_quality": {"weight": 20, "description": "Is the code clean and readable?"},
        "best_practices": {"weight": 10, "description": "Does it follow language best practices?"},
        "edge_cases": {"weight": 5, "description": "Does it handle edge cases?"}
    }',
    
    -- Time limits based on difficulty
    time_limit_seconds INTEGER DEFAULT 1800, -- 30 minutes default
    
    -- Question metadata
    topics TEXT[] DEFAULT '{}', -- ['arrays', 'sorting', 'algorithms']
    company_tags TEXT[] DEFAULT '{}', -- ['google', 'microsoft', 'amazon']
    question_source VARCHAR(100), -- 'leetcode', 'hackerrank', 'custom'
    difficulty_rating DECIMAL(3,1) DEFAULT 0.0, -- 1.0 to 10.0 rating
    
    -- Usage tracking
    times_attempted INTEGER DEFAULT 0,
    times_solved INTEGER DEFAULT 0,
    average_solve_time INTEGER DEFAULT 0, -- in seconds
    success_rate DECIMAL(5,2) DEFAULT 0.0,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    is_premium BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- STEP 3: User Question Assignments (Unique Questions Per User)
-- ============================================================================

CREATE TABLE user_coding_assignments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Assignment details
    skill_name VARCHAR(100) NOT NULL,
    difficulty_level VARCHAR(20) NOT NULL,
    assigned_question_id UUID REFERENCES coding_questions_bank(id) ON DELETE CASCADE,
    
    -- Session management
    session_id UUID DEFAULT gen_random_uuid(),
    assignment_type VARCHAR(50) DEFAULT 'practice', -- 'practice', 'assessment', 'interview'
    
    -- Time management
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    started_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    time_limit_seconds INTEGER,
    
    -- Proctoring and security
    tab_switches INTEGER DEFAULT 0,
    window_blur_count INTEGER DEFAULT 0,
    copy_paste_attempts INTEGER DEFAULT 0,
    question_changed_due_to_violation BOOLEAN DEFAULT false,
    
    -- Status
    status VARCHAR(20) DEFAULT 'assigned', -- 'assigned', 'in_progress', 'completed', 'expired'
    is_active BOOLEAN DEFAULT true,
    
    -- Backup questions for violations
    backup_question_ids UUID[] DEFAULT '{}'
);

-- STEP 4: Code Submissions with AI Evaluation
-- ============================================================================

CREATE TABLE coding_submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id UUID REFERENCES coding_questions_bank(id) ON DELETE CASCADE,
    assignment_id UUID REFERENCES user_coding_assignments(id) ON DELETE CASCADE,
    
    -- Submission details
    submitted_code TEXT NOT NULL,
    programming_language VARCHAR(50) NOT NULL,
    
    -- Execution results
    execution_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'running', 'completed', 'error', 'timeout'
    test_results JSONB DEFAULT '{}', -- Results of running test cases
    passed_test_cases INTEGER DEFAULT 0,
    total_test_cases INTEGER DEFAULT 0,
    execution_time_ms INTEGER,
    memory_used_mb DECIMAL(10,2),
    
    -- AI Evaluation Results
    ai_evaluation_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed'
    ai_provider_used VARCHAR(50), -- 'openai', 'anthropic', 'ollama', 'fallback'
    
    -- AI Scores (0-100)
    correctness_score DECIMAL(5,2) DEFAULT 0,
    efficiency_score DECIMAL(5,2) DEFAULT 0,
    code_quality_score DECIMAL(5,2) DEFAULT 0,
    best_practices_score DECIMAL(5,2) DEFAULT 0,
    edge_cases_score DECIMAL(5,2) DEFAULT 0,
    overall_score DECIMAL(5,2) DEFAULT 0,
    
    -- AI Feedback
    ai_feedback TEXT,
    code_review_comments JSONB DEFAULT '[]', -- Array of line-by-line comments
    suggestions_for_improvement TEXT[],
    identified_strengths TEXT[],
    algorithm_complexity_analysis TEXT,
    
    -- Comparison with correct solution
    similarity_to_correct_solution DECIMAL(5,2) DEFAULT 0, -- 0-100%
    approach_matches_optimal BOOLEAN DEFAULT false,
    uses_correct_algorithm BOOLEAN DEFAULT false,
    
    -- Performance metrics
    time_complexity VARCHAR(50), -- 'O(n)', 'O(n^2)', etc.
    space_complexity VARCHAR(50),
    performance_rating VARCHAR(20), -- 'excellent', 'good', 'average', 'poor'
    
    -- Submission metadata
    submission_type VARCHAR(20) DEFAULT 'manual', -- 'manual', 'auto_submitted'
    time_spent_seconds INTEGER,
    attempts_count INTEGER DEFAULT 1,
    is_final_submission BOOLEAN DEFAULT true,
    
    -- Timestamps
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    evaluated_at TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT valid_coding_scores CHECK (
        correctness_score >= 0 AND correctness_score <= 100 AND
        efficiency_score >= 0 AND efficiency_score <= 100 AND
        code_quality_score >= 0 AND code_quality_score <= 100 AND
        overall_score >= 0 AND overall_score <= 100
    )
);

-- STEP 5: AI Evaluation Logs
-- ============================================================================

CREATE TABLE ai_evaluation_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES coding_submissions(id) ON DELETE CASCADE,
    
    -- Evaluation attempt details
    attempt_number INTEGER NOT NULL,
    ai_provider VARCHAR(50) NOT NULL, -- 'openai', 'anthropic', 'ollama', 'local', 'fallback'
    evaluation_type VARCHAR(20) NOT NULL, -- 'primary', 'secondary', 'fallback'
    
    -- Request details
    request_payload JSONB,
    prompt_used TEXT,
    model_used VARCHAR(100),
    
    -- Response details
    response_payload JSONB,
    evaluation_result JSONB,
    
    -- Status and performance
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'success', 'failed', 'timeout'
    error_message TEXT,
    response_time_ms INTEGER,
    tokens_used INTEGER,
    cost_usd DECIMAL(10,4),
    
    -- Timestamps
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- STEP 6: Proctoring Events
-- ============================================================================

CREATE TABLE proctoring_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    assignment_id UUID REFERENCES user_coding_assignments(id) ON DELETE CASCADE,
    
    -- Event details
    event_type VARCHAR(50) NOT NULL, -- 'tab_switch', 'window_blur', 'copy_paste', 'right_click', 'devtools_open'
    event_data JSONB DEFAULT '{}',
    severity VARCHAR(20) DEFAULT 'low', -- 'low', 'medium', 'high', 'critical'
    
    -- Actions taken
    action_taken VARCHAR(100), -- 'warning_shown', 'question_changed', 'session_terminated'
    new_question_assigned UUID REFERENCES coding_questions_bank(id),
    
    -- Context
    user_agent TEXT,
    ip_address INET,
    screen_resolution VARCHAR(20),
    
    occurred_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- STEP 7: CSV Import Table
-- ============================================================================

CREATE TABLE coding_questions_csv_import (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Basic question info (from CSV)
    question_title TEXT NOT NULL,
    question_description TEXT,
    problem_statement TEXT NOT NULL,
    
    -- Skill and difficulty
    skill_name VARCHAR(100) NOT NULL,
    difficulty_level VARCHAR(20) NOT NULL CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
    programming_language VARCHAR(50) NOT NULL,
    
    -- Code and solutions (from CSV)
    starter_code TEXT,
    correct_solution TEXT,
    alternative_solution_1 TEXT,
    alternative_solution_2 TEXT,
    alternative_solution_3 TEXT,
    
    -- Input/Output examples (from CSV)
    example_input_1 TEXT,
    example_output_1 TEXT,
    example_explanation_1 TEXT,
    
    example_input_2 TEXT,
    example_output_2 TEXT,
    example_explanation_2 TEXT,
    
    example_input_3 TEXT,
    example_output_3 TEXT,
    example_explanation_3 TEXT,
    
    -- Test cases (from CSV)
    test_case_1_input TEXT,
    test_case_1_output TEXT,
    test_case_2_input TEXT,
    test_case_2_output TEXT,
    test_case_3_input TEXT,
    test_case_3_output TEXT,
    test_case_4_input TEXT,
    test_case_4_output TEXT,
    test_case_5_input TEXT,
    test_case_5_output TEXT,
    
    -- Additional metadata (from CSV)
    topics TEXT, -- Comma-separated topics
    company_tags TEXT, -- Comma-separated company tags
    time_complexity TEXT,
    space_complexity TEXT,
    hints TEXT,
    constraints TEXT,
    input_format TEXT,
    output_format TEXT,
    
    -- Processing status
    import_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'reviewed', 'approved', 'rejected', 'processed'
    review_notes TEXT,
    processed_to_main_table BOOLEAN DEFAULT false,
    main_table_question_id UUID, -- Reference to coding_questions_bank after processing
    
    -- Import metadata
    csv_filename VARCHAR(255),
    csv_row_number INTEGER,
    imported_by UUID REFERENCES auth.users(id),
    imported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    reviewed_by UUID REFERENCES auth.users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    processed_at TIMESTAMP WITH TIME ZONE,
    
    -- Quality check columns (regular columns, not generated)
    has_starter_code BOOLEAN DEFAULT false,
    has_correct_solution BOOLEAN DEFAULT false,
    has_test_cases BOOLEAN DEFAULT false,
    
    -- Quality score (calculated from quality check columns)
    quality_score INTEGER GENERATED ALWAYS AS (
        CASE WHEN has_starter_code THEN 1 ELSE 0 END +
        CASE WHEN has_correct_solution THEN 1 ELSE 0 END +
        CASE WHEN has_test_cases THEN 1 ELSE 0 END +
        CASE WHEN LENGTH(problem_statement) > 50 THEN 1 ELSE 0 END +
        CASE WHEN topics IS NOT NULL AND LENGTH(topics) > 0 THEN 1 ELSE 0 END
    ) STORED
);

-- STEP 8: Create Indexes for Performance
-- ============================================================================

CREATE INDEX idx_coding_questions_skill_difficulty ON coding_questions_bank(skill_name, difficulty_level);
CREATE INDEX idx_coding_questions_active ON coding_questions_bank(is_active);
CREATE INDEX idx_coding_questions_language ON coding_questions_bank(programming_language);

CREATE INDEX idx_user_assignments_user_skill ON user_coding_assignments(user_id, skill_name, difficulty_level);
CREATE INDEX idx_user_assignments_active ON user_coding_assignments(is_active);
CREATE INDEX idx_user_assignments_expires ON user_coding_assignments(expires_at);

CREATE INDEX idx_coding_submissions_user_question ON coding_submissions(user_id, question_id);
CREATE INDEX idx_coding_submissions_assignment ON coding_submissions(assignment_id);
CREATE INDEX idx_coding_submissions_status ON coding_submissions(execution_status);

CREATE INDEX idx_ai_logs_submission ON ai_evaluation_logs(submission_id);
CREATE INDEX idx_proctoring_user_assignment ON proctoring_events(user_id, assignment_id);

CREATE INDEX idx_csv_import_status ON coding_questions_csv_import(import_status);
CREATE INDEX idx_csv_import_skill_difficulty ON coding_questions_csv_import(skill_name, difficulty_level);
CREATE INDEX idx_csv_import_processed ON coding_questions_csv_import(processed_to_main_table);

-- STEP 9: Enable Row Level Security (RLS)
-- ============================================================================

ALTER TABLE coding_questions_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_coding_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE coding_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_evaluation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE proctoring_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE coding_questions_csv_import ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view active coding questions" ON coding_questions_bank
    FOR SELECT USING (is_active = true);

CREATE POLICY "Users can view their own assignments" ON user_coding_assignments
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own submissions" ON coding_submissions
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view their evaluation logs" ON ai_evaluation_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM coding_submissions cs 
            WHERE cs.id = submission_id AND cs.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view their proctoring events" ON proctoring_events
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can view CSV imports" ON coding_questions_csv_import
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert CSV imports" ON coding_questions_csv_import
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update their own CSV imports" ON coding_questions_csv_import
    FOR UPDATE USING (imported_by = auth.uid() OR auth.role() = 'service_role');

-- STEP 10: Insert Sample Coding Questions
-- ============================================================================

-- JavaScript Easy Questions
INSERT INTO coding_questions_bank (
    question_title, question_description, skill_name, difficulty_level, programming_language,
    problem_statement, input_format, output_format, starter_code, correct_solution,
    test_cases, hidden_test_cases, time_limit_seconds, topics
) VALUES
(
    'Two Sum',
    'Find two numbers in an array that add up to a target sum',
    'JavaScript',
    'easy',
    'javascript',
    'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.',
    'nums: array of integers, target: integer',
    'array of two integers representing indices',
    'function twoSum(nums, target) {
    // Write your solution here
    // Return an array of two indices
    return [];
}',
    'function twoSum(nums, target) {
    const map = new Map();
    
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        
        map.set(nums[i], i);
    }
    
    return [];
}',
    '[
        {
            "input": {"nums": [2,7,11,15], "target": 9},
            "expected_output": [0,1],
            "explanation": "nums[0] + nums[1] = 2 + 7 = 9"
        },
        {
            "input": {"nums": [3,2,4], "target": 6},
            "expected_output": [1,2],
            "explanation": "nums[1] + nums[2] = 2 + 4 = 6"
        }
    ]',
    '[
        {
            "input": {"nums": [3,3], "target": 6},
            "expected_output": [0,1],
            "explanation": "nums[0] + nums[1] = 3 + 3 = 6"
        },
        {
            "input": {"nums": [1,2,3,4,5], "target": 9},
            "expected_output": [3,4],
            "explanation": "nums[3] + nums[4] = 4 + 5 = 9"
        }
    ]',
    1800,
    ARRAY['arrays', 'hash-table', 'two-pointers']
),
(
    'Valid Parentheses',
    'Determine if a string of brackets is valid',
    'JavaScript',
    'easy',
    'javascript',
    'Given a string s containing just the characters ''('', '')'', ''{'', ''}'', ''['' and '']'', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.',
    's: string containing only brackets',
    'boolean (true if valid, false otherwise)',
    'function isValid(s) {
    // Write your solution here
    // Return true if valid, false otherwise
    return false;
}',
    'function isValid(s) {
    const stack = [];
    const mapping = {
        ")": "(",
        "}": "{",
        "]": "["
    };
    
    for (let char of s) {
        if (char in mapping) {
            const topElement = stack.length === 0 ? "#" : stack.pop();
            if (mapping[char] !== topElement) {
                return false;
            }
        } else {
            stack.push(char);
        }
    }
    
    return stack.length === 0;
}',
    '[
        {
            "input": {"s": "()"},
            "expected_output": true,
            "explanation": "Valid parentheses"
        },
        {
            "input": {"s": "()[]{}"},
            "expected_output": true,
            "explanation": "All types of brackets are properly closed"
        },
        {
            "input": {"s": "(]"},
            "expected_output": false,
            "explanation": "Mismatched bracket types"
        }
    ]',
    '[
        {
            "input": {"s": "([)]"},
            "expected_output": false,
            "explanation": "Brackets are not closed in correct order"
        },
        {
            "input": {"s": "{[]}"},
            "expected_output": true,
            "explanation": "Nested brackets are valid"
        },
        {
            "input": {"s": ""},
            "expected_output": true,
            "explanation": "Empty string is valid"
        }
    ]',
    1800,
    ARRAY['stack', 'string', 'parsing']
);

-- Python Easy Questions
INSERT INTO coding_questions_bank (
    question_title, question_description, skill_name, difficulty_level, programming_language,
    problem_statement, input_format, output_format, starter_code, correct_solution,
    test_cases, hidden_test_cases, time_limit_seconds, topics
) VALUES
(
    'Two Sum',
    'Find two numbers in an array that add up to a target sum',
    'Python',
    'easy',
    'python',
    'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.',
    'nums: List[int], target: int',
    'List[int] - array of two integers representing indices',
    'def two_sum(nums, target):
    """
    Write your solution here
    Return a list of two indices
    """
    return []',
    'def two_sum(nums, target):
    """
    Find two numbers that add up to target
    """
    num_map = {}
    
    for i, num in enumerate(nums):
        complement = target - num
        
        if complement in num_map:
            return [num_map[complement], i]
        
        num_map[num] = i
    
    return []',
    '[
        {
            "input": {"nums": [2,7,11,15], "target": 9},
            "expected_output": [0,1],
            "explanation": "nums[0] + nums[1] = 2 + 7 = 9"
        },
        {
            "input": {"nums": [3,2,4], "target": 6},
            "expected_output": [1,2],
            "explanation": "nums[1] + nums[2] = 2 + 4 = 6"
        }
    ]',
    '[
        {
            "input": {"nums": [3,3], "target": 6},
            "expected_output": [0,1],
            "explanation": "nums[0] + nums[1] = 3 + 3 = 6"
        },
        {
            "input": {"nums": [1,2,3,4,5], "target": 9},
            "expected_output": [3,4],
            "explanation": "nums[3] + nums[4] = 4 + 5 = 9"
        }
    ]',
    1800,
    ARRAY['arrays', 'hash-table', 'two-pointers']
);

-- SUCCESS MESSAGE
SELECT '🎉 COMPLETE CODING SYSTEM SETUP SUCCESSFUL!' as result;
SELECT 'All 6 tables created with sample questions!' as status;