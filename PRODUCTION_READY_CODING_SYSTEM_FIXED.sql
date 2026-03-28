-- ============================================================================
-- PRODUCTION-READY CODING SYSTEM - FIXED VERSION
-- ============================================================================
-- This creates a complete coding question bank system with AI evaluation
-- Handles existing constraints and creates clean database structure

-- STEP 1: Clean up existing conflicting objects
-- ============================================================================

-- Drop existing tables if they exist (CASCADE removes dependencies)
DROP TABLE IF EXISTS coding_submissions CASCADE;
DROP TABLE IF EXISTS ai_evaluation_logs CASCADE;
DROP TABLE IF EXISTS proctoring_events CASCADE;
DROP TABLE IF EXISTS user_coding_assignments CASCADE;
DROP TABLE IF EXISTS coding_questions_bank CASCADE;

-- Drop existing constraints that might conflict
DO $$ 
BEGIN
    -- Drop constraint if it exists
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE constraint_name = 'unique_question_per_skill_level') THEN
        ALTER TABLE coding_questions_bank DROP CONSTRAINT unique_question_per_skill_level;
    END IF;
EXCEPTION
    WHEN OTHERS THEN NULL; -- Ignore errors if constraint doesn't exist
END $$;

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

-- STEP 7: Create Indexes for Performance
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

-- STEP 8: Create Database Functions for Business Logic
-- ============================================================================

-- Function to assign unique question to user
CREATE OR REPLACE FUNCTION assign_unique_question(
    p_user_id UUID,
    p_skill_name VARCHAR,
    p_difficulty VARCHAR
) RETURNS UUID AS $$
DECLARE
    v_question_id UUID;
    v_assignment_id UUID;
    v_time_limit INTEGER;
BEGIN
    -- Get time limit based on difficulty
    v_time_limit := CASE 
        WHEN p_difficulty = 'easy' THEN 1800    -- 30 minutes
        WHEN p_difficulty = 'medium' THEN 2700  -- 45 minutes
        WHEN p_difficulty = 'hard' THEN 3600    -- 60 minutes
        ELSE 1800
    END;
    
    -- Find a question the user hasn't attempted recently
    SELECT id INTO v_question_id
    FROM coding_questions_bank cqb
    WHERE cqb.skill_name = p_skill_name
      AND cqb.difficulty_level = p_difficulty
      AND cqb.is_active = true
      AND NOT EXISTS (
          SELECT 1 FROM user_coding_assignments uca
          WHERE uca.user_id = p_user_id
            AND uca.assigned_question_id = cqb.id
            AND uca.assigned_at > NOW() - INTERVAL '24 hours'
      )
    ORDER BY RANDOM()
    LIMIT 1;
    
    -- If no unique question found, get any active question
    IF v_question_id IS NULL THEN
        SELECT id INTO v_question_id
        FROM coding_questions_bank
        WHERE skill_name = p_skill_name
          AND difficulty_level = p_difficulty
          AND is_active = true
        ORDER BY RANDOM()
        LIMIT 1;
    END IF;
    
    -- Create assignment
    INSERT INTO user_coding_assignments (
        user_id, skill_name, difficulty_level, assigned_question_id,
        expires_at, time_limit_seconds
    ) VALUES (
        p_user_id, p_skill_name, p_difficulty, v_question_id,
        NOW() + (v_time_limit || ' seconds')::INTERVAL, v_time_limit
    ) RETURNING id INTO v_assignment_id;
    
    RETURN v_assignment_id;
END;
$$ LANGUAGE plpgsql;

-- Function to handle tab switching
CREATE OR REPLACE FUNCTION handle_tab_switch(
    p_user_id UUID,
    p_assignment_id UUID
) RETURNS UUID AS $$
DECLARE
    v_assignment RECORD;
    v_new_question_id UUID;
    v_tab_switches INTEGER;
BEGIN
    -- Get current assignment
    SELECT * INTO v_assignment
    FROM user_coding_assignments
    WHERE id = p_assignment_id AND user_id = p_user_id;
    
    -- Increment tab switches
    v_tab_switches := v_assignment.tab_switches + 1;
    
    -- Log proctoring event
    INSERT INTO proctoring_events (
        user_id, assignment_id, event_type, severity
    ) VALUES (
        p_user_id, p_assignment_id, 'tab_switch', 
        CASE WHEN v_tab_switches >= 3 THEN 'high' ELSE 'medium' END
    );
    
    -- If too many tab switches, change question
    IF v_tab_switches >= 3 THEN
        -- Find a different question
        SELECT id INTO v_new_question_id
        FROM coding_questions_bank
        WHERE skill_name = v_assignment.skill_name
          AND difficulty_level = v_assignment.difficulty_level
          AND is_active = true
          AND id != v_assignment.assigned_question_id
        ORDER BY RANDOM()
        LIMIT 1;
        
        -- Update assignment with new question
        UPDATE user_coding_assignments
        SET assigned_question_id = v_new_question_id,
            tab_switches = v_tab_switches,
            question_changed_due_to_violation = true
        WHERE id = p_assignment_id;
        
        RETURN v_new_question_id;
    ELSE
        -- Just update tab switch count
        UPDATE user_coding_assignments
        SET tab_switches = v_tab_switches
        WHERE id = p_assignment_id;
        
        RETURN v_assignment.assigned_question_id;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- STEP 9: Insert Sample Coding Questions with Solutions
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
),
(
    'Palindrome Number',
    'Determine if an integer is a palindrome',
    'JavaScript',
    'easy',
    'javascript',
    'Given an integer x, return true if x is palindrome integer.

An integer is a palindrome when it reads the same backward as forward.

For example, 121 is a palindrome while 123 is not.',
    'x: integer',
    'boolean (true if palindrome, false otherwise)',
    'function isPalindrome(x) {
    // Write your solution here
    // Return true if palindrome, false otherwise
    return false;
}',
    'function isPalindrome(x) {
    if (x < 0) return false;
    
    const str = x.toString();
    let left = 0;
    let right = str.length - 1;
    
    while (left < right) {
        if (str[left] !== str[right]) {
            return false;
        }
        left++;
        right--;
    }
    
    return true;
}',
    '[
        {
            "input": {"x": 121},
            "expected_output": true,
            "explanation": "121 reads as 121 from left to right and from right to left"
        },
        {
            "input": {"x": -121},
            "expected_output": false,
            "explanation": "From left to right, it reads -121. From right to left, it becomes 121-"
        },
        {
            "input": {"x": 10},
            "expected_output": false,
            "explanation": "Reads 01 from right to left"
        }
    ]',
    '[
        {
            "input": {"x": 0},
            "expected_output": true,
            "explanation": "0 is a palindrome"
        },
        {
            "input": {"x": 1221},
            "expected_output": true,
            "explanation": "1221 is a palindrome"
        }
    ]',
    1800,
    ARRAY['math', 'string', 'two-pointers']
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

-- STEP 10: Enable Row Level Security (RLS)
-- ============================================================================

ALTER TABLE coding_questions_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_coding_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE coding_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_evaluation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE proctoring_events ENABLE ROW LEVEL SECURITY;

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

-- STEP 11: Create Views for Easy Data Access
-- ============================================================================

-- View for question statistics
CREATE OR REPLACE VIEW coding_question_stats AS
SELECT 
    cqb.id,
    cqb.question_title,
    cqb.skill_name,
    cqb.difficulty_level,
    cqb.programming_language,
    COUNT(cs.id) as total_submissions,
    COUNT(CASE WHEN cs.overall_score >= 70 THEN 1 END) as successful_submissions,
    ROUND(AVG(cs.overall_score), 2) as avg_score,
    ROUND(
        COUNT(CASE WHEN cs.overall_score >= 70 THEN 1 END)::DECIMAL / 
        NULLIF(COUNT(cs.id), 0) * 100, 2
    ) as success_rate
FROM coding_questions_bank cqb
LEFT JOIN coding_submissions cs ON cqb.id = cs.question_id
WHERE cqb.is_active = true
GROUP BY cqb.id, cqb.question_title, cqb.skill_name, cqb.difficulty_level, cqb.programming_language;

-- View for user progress
CREATE OR REPLACE VIEW user_coding_progress AS
SELECT 
    cs.user_id,
    cqb.skill_name,
    cqb.difficulty_level,
    COUNT(cs.id) as attempts,
    COUNT(CASE WHEN cs.overall_score >= 70 THEN 1 END) as successful_attempts,
    ROUND(AVG(cs.overall_score), 2) as avg_score,
    MAX(cs.submitted_at) as last_attempt
FROM coding_submissions cs
JOIN coding_questions_bank cqb ON cs.question_id = cqb.id
GROUP BY cs.user_id, cqb.skill_name, cqb.difficulty_level;

-- STEP 12: Success Message
-- ============================================================================

SELECT '✅ PRODUCTION-READY CODING SYSTEM SETUP COMPLETE!' as result;
SELECT 'Tables created: coding_questions_bank, user_coding_assignments, coding_submissions, ai_evaluation_logs, proctoring_events' as tables_created;
SELECT 'Functions created: assign_unique_question, handle_tab_switch' as functions_created;
SELECT 'Views created: coding_question_stats, user_coding_progress' as views_created;
SELECT COUNT(*) as sample_questions FROM coding_questions_bank;