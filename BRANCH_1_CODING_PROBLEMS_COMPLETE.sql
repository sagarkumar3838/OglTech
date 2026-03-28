-- ============================================================================
-- BRANCH 1: CODING-CASE-PROBLEMS - COMPLETE IMPLEMENTATION
-- ============================================================================
-- This creates the complete coding problems system with AI evaluation

-- STEP 1: Create Coding Problems Database Schema
-- ============================================================================

-- Main coding problems table
CREATE TABLE IF NOT EXISTS coding_problems (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Problem details
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
    
    -- Technical specifications
    programming_language VARCHAR(50) NOT NULL,
    starter_code TEXT,
    solution_template TEXT,
    
    -- Test cases (public and hidden)
    test_cases JSONB NOT NULL DEFAULT '[]',
    hidden_test_cases JSONB DEFAULT '[]',
    expected_output TEXT,
    
    -- Execution constraints
    time_limit INTEGER DEFAULT 3600, -- seconds
    memory_limit INTEGER DEFAULT 256, -- MB
    
    -- Skills and topics mapping
    skill_name VARCHAR(100),
    topics TEXT[],
    difficulty_points INTEGER DEFAULT 0,
    
    -- AI evaluation criteria
    evaluation_criteria JSONB DEFAULT '{}',
    ai_rubric TEXT,
    
    -- Metadata
    created_by UUID REFERENCES auth.users(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Code submissions table
CREATE TABLE IF NOT EXISTS code_submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    problem_id UUID REFERENCES coding_problems(id) ON DELETE CASCADE,
    
    -- Submission details
    code TEXT NOT NULL,
    language VARCHAR(50) NOT NULL,
    
    -- Execution results
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'running', 'completed', 'error', 'timeout'
    execution_time INTEGER, -- milliseconds
    memory_used INTEGER, -- bytes
    
    -- Test results
    test_results JSONB DEFAULT '{}',
    passed_tests INTEGER DEFAULT 0,
    total_tests INTEGER DEFAULT 0,
    success_rate DECIMAL(5,2) DEFAULT 0,
    
    -- AI evaluation scores
    ai_overall_score DECIMAL(5,2) DEFAULT 0,
    code_quality_score DECIMAL(5,2) DEFAULT 0,
    efficiency_score DECIMAL(5,2) DEFAULT 0,
    readability_score DECIMAL(5,2) DEFAULT 0,
    best_practices_score DECIMAL(5,2) DEFAULT 0,
    
    -- AI feedback
    ai_feedback TEXT,
    ai_suggestions TEXT[],
    ai_strengths TEXT[],
    ai_improvements TEXT[],
    
    -- Performance metrics
    big_o_complexity VARCHAR(50),
    space_complexity VARCHAR(50),
    
    -- CRI contribution
    cri_impact DECIMAL(5,2) DEFAULT 0,
    
    -- Timestamps
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    evaluated_at TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT valid_ai_score CHECK (ai_overall_score >= 0 AND ai_overall_score <= 100),
    CONSTRAINT valid_success_rate CHECK (success_rate >= 0 AND success_rate <= 100)
);

-- Code execution logs
CREATE TABLE IF NOT EXISTS code_execution_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES code_submissions(id) ON DELETE CASCADE,
    
    -- Execution details
    execution_environment VARCHAR(100),
    docker_image VARCHAR(200),
    
    -- Results
    stdout TEXT,
    stderr TEXT,
    exit_code INTEGER,
    
    -- Performance
    cpu_usage DECIMAL(5,2),
    memory_peak INTEGER,
    execution_duration INTEGER,
    
    -- Security
    security_violations TEXT[],
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- STEP 2: Insert Sample Coding Problems
-- ============================================================================

-- JavaScript Problems
INSERT INTO coding_problems (title, description, difficulty, programming_language, starter_code, test_cases, skill_name, topics, evaluation_criteria) VALUES
(
    'Two Sum',
    'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

Example:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].',
    'easy',
    'javascript',
    'function twoSum(nums, target) {
    // Your code here
    return [];
}',
    '[
        {"input": "([2,7,11,15], 9)", "expected": "[0,1]", "description": "Basic case"},
        {"input": "([3,2,4], 6)", "expected": "[1,2]", "description": "Different indices"},
        {"input": "([3,3], 6)", "expected": "[0,1]", "description": "Same values"}
    ]',
    'JavaScript',
    ARRAY['arrays', 'hash-tables', 'two-pointers'],
    '{"correctness": 40, "efficiency": 30, "code_quality": 20, "edge_cases": 10}'
),
(
    'Valid Parentheses',
    'Given a string s containing just the characters ''('', '')'', ''{'', ''}'', ''['' and '']'', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.

Example:
Input: s = "()[]{}"
Output: true',
    'easy',
    'javascript',
    'function isValid(s) {
    // Your code here
    return false;
}',
    '[
        {"input": "(\"()[]{}\")", "expected": "true", "description": "All valid brackets"},
        {"input": "(\"([)]\")", "expected": "false", "description": "Wrong order"},
        {"input": "(\"((\")", "expected": "false", "description": "Unclosed brackets"}
    ]',
    'JavaScript',
    ARRAY['stacks', 'strings', 'parsing'],
    '{"correctness": 50, "efficiency": 25, "code_quality": 15, "edge_cases": 10}'
);

-- Python Problems
INSERT INTO coding_problems (title, description, difficulty, programming_language, starter_code, test_cases, skill_name, topics, evaluation_criteria) VALUES
(
    'Binary Tree Inorder Traversal',
    'Given the root of a binary tree, return the inorder traversal of its nodes'' values.

Definition for a binary tree node:
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

Example:
Input: root = [1,null,2,3]
Output: [1,3,2]',
    'medium',
    'python',
    'class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def inorderTraversal(root):
    # Your code here
    return []',
    '[
        {"input": "([1,null,2,3])", "expected": "[1,3,2]", "description": "Basic tree"},
        {"input": "([])", "expected": "[]", "description": "Empty tree"},
        {"input": "([1])", "expected": "[1]", "description": "Single node"}
    ]',
    'Python',
    ARRAY['binary-trees', 'recursion', 'depth-first-search'],
    '{"correctness": 40, "efficiency": 25, "code_quality": 20, "recursion_usage": 15}'
);

-- System Design Problem
INSERT INTO coding_problems (title, description, difficulty, programming_language, starter_code, test_cases, skill_name, topics, evaluation_criteria) VALUES
(
    'Design URL Shortener',
    'Design a URL shortening service like bit.ly or tinyurl.com.

Requirements:
1. Shorten long URLs to short URLs
2. Redirect short URLs to original URLs
3. Handle 100M URLs per day
4. URLs should be as short as possible
5. Analytics (optional)

Provide:
1. System architecture diagram (text description)
2. Database schema
3. API design
4. Scalability considerations',
    'hard',
    'system_design',
    '// Describe your system design here
// Include:
// 1. High-level architecture
// 2. Database design
// 3. API endpoints
// 4. Scalability approach
// 5. Caching strategy

class URLShortener {
    // Your design here
}',
    '[
        {"criteria": "architecture_design", "weight": 30, "description": "Overall system design"},
        {"criteria": "scalability", "weight": 25, "description": "Handles high load"},
        {"criteria": "database_design", "weight": 20, "description": "Efficient data model"},
        {"criteria": "api_design", "weight": 15, "description": "Clean API interface"},
        {"criteria": "caching_strategy", "weight": 10, "description": "Performance optimization"}
    ]',
    'System Design',
    ARRAY['system-design', 'scalability', 'databases', 'caching'],
    '{"architecture": 30, "scalability": 25, "database": 20, "api": 15, "caching": 10}'
);

-- STEP 3: Create Indexes for Performance
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_coding_problems_skill ON coding_problems(skill_name);
CREATE INDEX IF NOT EXISTS idx_coding_problems_difficulty ON coding_problems(difficulty);
CREATE INDEX IF NOT EXISTS idx_coding_problems_language ON coding_problems(programming_language);
CREATE INDEX IF NOT EXISTS idx_coding_problems_active ON coding_problems(is_active);

CREATE INDEX IF NOT EXISTS idx_code_submissions_user_id ON code_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_code_submissions_problem_id ON code_submissions(problem_id);
CREATE INDEX IF NOT EXISTS idx_code_submissions_status ON code_submissions(status);
CREATE INDEX IF NOT EXISTS idx_code_submissions_submitted_at ON code_submissions(submitted_at);

-- STEP 4: Enable RLS (Row Level Security)
-- ============================================================================

ALTER TABLE coding_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE code_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE code_execution_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Public read access to coding problems" ON coding_problems
    FOR SELECT USING (is_active = true);

CREATE POLICY "Users can access own code submissions" ON code_submissions
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can access own execution logs" ON code_execution_logs
    FOR ALL USING (EXISTS (
        SELECT 1 FROM code_submissions cs 
        WHERE cs.id = submission_id AND cs.user_id = auth.uid()
    ));

-- STEP 5: Create Functions for Code Evaluation
-- ============================================================================

-- Function to calculate coding score
CREATE OR REPLACE FUNCTION calculate_coding_score(p_user_id UUID)
RETURNS DECIMAL(5,2) AS $$
DECLARE
    avg_score DECIMAL(5,2) := 0;
    total_submissions INTEGER := 0;
    recent_submissions INTEGER := 0;
BEGIN
    -- Get average AI score from all submissions
    SELECT 
        COALESCE(AVG(ai_overall_score), 0),
        COUNT(*)
    INTO avg_score, total_submissions
    FROM code_submissions 
    WHERE user_id = p_user_id 
    AND ai_overall_score > 0;
    
    -- Get recent submissions (last 30 days) for recency bonus
    SELECT COUNT(*)
    INTO recent_submissions
    FROM code_submissions 
    WHERE user_id = p_user_id 
    AND submitted_at > NOW() - INTERVAL '30 days';
    
    -- Apply recency bonus (up to 10% boost)
    IF recent_submissions > 0 THEN
        avg_score := avg_score * (1 + LEAST(recent_submissions * 0.02, 0.1));
    END IF;
    
    RETURN LEAST(100.0, GREATEST(0.0, avg_score));
END;
$$ LANGUAGE plpgsql;

-- Function to update coding CRI contribution
CREATE OR REPLACE FUNCTION update_coding_cri_contribution()
RETURNS TRIGGER AS $$
BEGIN
    -- Update CRI impact based on problem difficulty and score
    NEW.cri_impact := CASE 
        WHEN NEW.ai_overall_score >= 90 THEN
            CASE 
                WHEN (SELECT difficulty FROM coding_problems WHERE id = NEW.problem_id) = 'hard' THEN 15.0
                WHEN (SELECT difficulty FROM coding_problems WHERE id = NEW.problem_id) = 'medium' THEN 10.0
                ELSE 5.0
            END
        WHEN NEW.ai_overall_score >= 70 THEN
            CASE 
                WHEN (SELECT difficulty FROM coding_problems WHERE id = NEW.problem_id) = 'hard' THEN 10.0
                WHEN (SELECT difficulty FROM coding_problems WHERE id = NEW.problem_id) = 'medium' THEN 7.0
                ELSE 3.0
            END
        ELSE NEW.ai_overall_score * 0.1
    END;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for CRI contribution
CREATE TRIGGER update_coding_cri_trigger
    BEFORE INSERT OR UPDATE ON code_submissions
    FOR EACH ROW
    EXECUTE FUNCTION update_coding_cri_contribution();

-- STEP 6: Create Views for Analytics
-- ============================================================================

-- Coding problems analytics view
CREATE OR REPLACE VIEW coding_problems_analytics AS
SELECT 
    cp.id,
    cp.title,
    cp.difficulty,
    cp.programming_language,
    cp.skill_name,
    
    -- Submission statistics
    COUNT(cs.id) as total_submissions,
    COUNT(CASE WHEN cs.status = 'completed' THEN 1 END) as completed_submissions,
    ROUND(AVG(cs.ai_overall_score), 2) as avg_score,
    ROUND(AVG(cs.success_rate), 2) as avg_success_rate,
    
    -- Performance statistics
    ROUND(AVG(cs.execution_time), 2) as avg_execution_time,
    ROUND(AVG(cs.memory_used), 2) as avg_memory_used,
    
    -- Difficulty analysis
    CASE 
        WHEN AVG(cs.ai_overall_score) < 50 THEN 'Very Hard'
        WHEN AVG(cs.ai_overall_score) < 70 THEN 'Hard'
        WHEN AVG(cs.ai_overall_score) < 85 THEN 'Medium'
        ELSE 'Easy'
    END as actual_difficulty,
    
    cp.created_at
FROM coding_problems cp
LEFT JOIN code_submissions cs ON cp.id = cs.problem_id
WHERE cp.is_active = true
GROUP BY cp.id, cp.title, cp.difficulty, cp.programming_language, cp.skill_name, cp.created_at;

-- User coding performance view
CREATE OR REPLACE VIEW user_coding_performance AS
SELECT 
    u.id as user_id,
    u.email,
    
    -- Overall statistics
    COUNT(cs.id) as total_submissions,
    COUNT(CASE WHEN cs.status = 'completed' THEN 1 END) as completed_submissions,
    ROUND(AVG(cs.ai_overall_score), 2) as avg_overall_score,
    ROUND(AVG(cs.code_quality_score), 2) as avg_code_quality,
    ROUND(AVG(cs.efficiency_score), 2) as avg_efficiency,
    
    -- By difficulty
    COUNT(CASE WHEN cp.difficulty = 'easy' AND cs.status = 'completed' THEN 1 END) as easy_completed,
    COUNT(CASE WHEN cp.difficulty = 'medium' AND cs.status = 'completed' THEN 1 END) as medium_completed,
    COUNT(CASE WHEN cp.difficulty = 'hard' AND cs.status = 'completed' THEN 1 END) as hard_completed,
    
    -- Recent activity
    COUNT(CASE WHEN cs.submitted_at > NOW() - INTERVAL '7 days' THEN 1 END) as submissions_last_week,
    COUNT(CASE WHEN cs.submitted_at > NOW() - INTERVAL '30 days' THEN 1 END) as submissions_last_month,
    
    -- CRI contribution
    ROUND(AVG(cs.cri_impact), 2) as avg_cri_impact,
    
    MAX(cs.submitted_at) as last_submission
FROM auth.users u
LEFT JOIN code_submissions cs ON u.id = cs.user_id
LEFT JOIN coding_problems cp ON cs.problem_id = cp.id
GROUP BY u.id, u.email;

-- STEP 7: Success Verification
-- ============================================================================

-- Test the system
SELECT 'Branch 1: Coding Problems System Setup Complete!' as status;

-- Show table counts
SELECT 
    'coding_problems' as table_name, 
    COUNT(*) as record_count 
FROM coding_problems
UNION ALL
SELECT 
    'code_submissions' as table_name, 
    COUNT(*) as record_count 
FROM code_submissions;

-- Show sample problems
SELECT 
    title,
    difficulty,
    programming_language,
    skill_name
FROM coding_problems 
ORDER BY difficulty, title;

SELECT '✅ BRANCH 1: CODING-CASE-PROBLEMS COMPLETE!' as result;