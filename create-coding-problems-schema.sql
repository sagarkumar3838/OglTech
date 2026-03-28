-- Coding Problems Feature - Database Schema
-- Branch: feature/coding-case-problems

-- Create coding problems table
CREATE TABLE IF NOT EXISTS coding_problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
    programming_language VARCHAR(50) NOT NULL,
    starter_code TEXT,
    solution_code TEXT,
    test_cases JSONB NOT NULL DEFAULT '[]',
    time_limit INTEGER DEFAULT 3600, -- seconds
    memory_limit INTEGER DEFAULT 256, -- MB
    tags TEXT[] DEFAULT '{}',
    category VARCHAR(100),
    points INTEGER DEFAULT 100,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create code submissions table
CREATE TABLE IF NOT EXISTS code_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    problem_id UUID REFERENCES coding_problems(id),
    code TEXT NOT NULL,
    language VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (
        status IN ('pending', 'running', 'passed', 'failed', 'timeout', 'error')
    ),
    score INTEGER DEFAULT 0,
    execution_time INTEGER, -- milliseconds
    memory_used INTEGER, -- KB
    test_results JSONB DEFAULT '[]',
    ai_feedback TEXT,
    ai_score INTEGER,
    plagiarism_score DECIMAL(3,2) DEFAULT 0.0,
    submitted_at TIMESTAMP DEFAULT NOW()
);

-- Create execution logs table
CREATE TABLE IF NOT EXISTS execution_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES code_submissions(id),
    stdout TEXT,
    stderr TEXT,
    exit_code INTEGER,
    execution_time INTEGER, -- milliseconds
    memory_peak INTEGER, -- KB
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create coding problem categories table
CREATE TABLE IF NOT EXISTS coding_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(7), -- hex color
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create user coding progress table
CREATE TABLE IF NOT EXISTS user_coding_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    problem_id UUID REFERENCES coding_problems(id),
    status VARCHAR(20) DEFAULT 'not_started' CHECK (
        status IN ('not_started', 'in_progress', 'completed', 'skipped')
    ),
    best_score INTEGER DEFAULT 0,
    attempts INTEGER DEFAULT 0,
    total_time_spent INTEGER DEFAULT 0, -- seconds
    first_attempt_at TIMESTAMP,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, problem_id)
);

-- Enable Row Level Security
ALTER TABLE coding_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE code_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE execution_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE coding_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_coding_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies for coding_problems
CREATE POLICY "Anyone can view coding problems" ON coding_problems
    FOR SELECT USING (true);

CREATE POLICY "Admins can insert coding problems" ON coding_problems
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can update coding problems" ON coding_problems
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

-- RLS Policies for code_submissions
CREATE POLICY "Users can insert their own submissions" ON code_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own submissions" ON code_submissions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all submissions" ON code_submissions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

-- RLS Policies for execution_logs
CREATE POLICY "Users can view logs for their submissions" ON execution_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM code_submissions 
            WHERE id = execution_logs.submission_id AND user_id = auth.uid()
        )
    );

-- RLS Policies for coding_categories
CREATE POLICY "Anyone can view coding categories" ON coding_categories
    FOR SELECT USING (true);

-- RLS Policies for user_coding_progress
CREATE POLICY "Users can view their own progress" ON user_coding_progress
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress" ON user_coding_progress
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress" ON user_coding_progress
    FOR UPDATE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_coding_problems_difficulty ON coding_problems(difficulty);
CREATE INDEX IF NOT EXISTS idx_coding_problems_language ON coding_problems(programming_language);
CREATE INDEX IF NOT EXISTS idx_coding_problems_category ON coding_problems(category);
CREATE INDEX IF NOT EXISTS idx_code_submissions_user_id ON code_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_code_submissions_problem_id ON code_submissions(problem_id);
CREATE INDEX IF NOT EXISTS idx_code_submissions_status ON code_submissions(status);
CREATE INDEX IF NOT EXISTS idx_user_coding_progress_user_id ON user_coding_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_coding_progress_status ON user_coding_progress(status);

-- Insert sample coding categories
INSERT INTO coding_categories (name, description, icon, color) VALUES
('Algorithms', 'Data structures and algorithms problems', 'algorithm', '#3B82F6'),
('Data Structures', 'Array, linked list, tree, graph problems', 'database', '#10B981'),
('Dynamic Programming', 'Optimization and memoization problems', 'zap', '#8B5CF6'),
('String Manipulation', 'Text processing and pattern matching', 'type', '#F59E0B'),
('Math & Logic', 'Mathematical and logical reasoning problems', 'calculator', '#EF4444'),
('System Design', 'Architecture and scalability problems', 'layers', '#6366F1')
ON CONFLICT (name) DO NOTHING;

-- Insert sample coding problems
INSERT INTO coding_problems (
    title, 
    description, 
    difficulty, 
    programming_language, 
    starter_code, 
    solution_code,
    test_cases,
    category,
    points,
    tags
) VALUES 
(
    'Two Sum',
    'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.',
    'easy',
    'javascript',
    'function twoSum(nums, target) {
    // Your solution here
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
            "input": "nums = [2,7,11,15], target = 9",
            "expectedOutput": "[0,1]",
            "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1].",
            "isHidden": false
        },
        {
            "input": "nums = [3,2,4], target = 6",
            "expectedOutput": "[1,2]",
            "explanation": "Because nums[1] + nums[2] == 6, we return [1, 2].",
            "isHidden": false
        },
        {
            "input": "nums = [3,3], target = 6",
            "expectedOutput": "[0,1]",
            "explanation": "Because nums[0] + nums[1] == 6, we return [0, 1].",
            "isHidden": true
        }
    ]',
    'Algorithms',
    100,
    ARRAY['array', 'hash-table', 'easy']
),
(
    'Reverse String',
    'Write a function that reverses a string. The input string is given as an array of characters s. You must do this by modifying the input array in-place with O(1) extra memory.',
    'easy',
    'python',
    'def reverseString(s):
    """
    Do not return anything, modify s in-place instead.
    """
    # Your solution here
    pass',
    'def reverseString(s):
    """
    Do not return anything, modify s in-place instead.
    """
    left, right = 0, len(s) - 1
    while left < right:
        s[left], s[right] = s[right], s[left]
        left += 1
        right -= 1',
    '[
        {
            "input": "s = [\"h\",\"e\",\"l\",\"l\",\"o\"]",
            "expectedOutput": "[\"o\",\"l\",\"l\",\"e\",\"h\"]",
            "explanation": "Reverse the string in-place",
            "isHidden": false
        },
        {
            "input": "s = [\"H\",\"a\",\"n\",\"n\",\"a\",\"h\"]",
            "expectedOutput": "[\"h\",\"a\",\"n\",\"n\",\"a\",\"H\"]",
            "explanation": "Reverse the string in-place",
            "isHidden": false
        }
    ]',
    'String Manipulation',
    100,
    ARRAY['string', 'two-pointers', 'easy']
),
(
    'Binary Tree Inorder Traversal',
    'Given the root of a binary tree, return the inorder traversal of its nodes values. Implement both recursive and iterative solutions.',
    'medium',
    'java',
    'import java.util.*;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode() {}
    TreeNode(int val) { this.val = val; }
    TreeNode(int val, TreeNode left, TreeNode right) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

public class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        // Your solution here
        return new ArrayList<>();
    }
}',
    'import java.util.*;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode() {}
    TreeNode(int val) { this.val = val; }
    TreeNode(int val, TreeNode left, TreeNode right) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

public class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        Stack<TreeNode> stack = new Stack<>();
        TreeNode current = root;
        
        while (current != null || !stack.isEmpty()) {
            while (current != null) {
                stack.push(current);
                current = current.left;
            }
            current = stack.pop();
            result.add(current.val);
            current = current.right;
        }
        
        return result;
    }
}',
    '[
        {
            "input": "root = [1,null,2,3]",
            "expectedOutput": "[1,3,2]",
            "explanation": "Inorder traversal: left -> root -> right",
            "isHidden": false
        },
        {
            "input": "root = []",
            "expectedOutput": "[]",
            "explanation": "Empty tree returns empty list",
            "isHidden": false
        },
        {
            "input": "root = [1]",
            "expectedOutput": "[1]",
            "explanation": "Single node tree",
            "isHidden": false
        }
    ]',
    'Data Structures',
    200,
    ARRAY['tree', 'binary-tree', 'stack', 'medium']
)
ON CONFLICT DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_coding_problems_updated_at 
    BEFORE UPDATE ON coding_problems 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_coding_progress_updated_at 
    BEFORE UPDATE ON user_coding_progress 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create view for coding problem statistics
CREATE OR REPLACE VIEW coding_problem_stats AS
SELECT 
    cp.id,
    cp.title,
    cp.difficulty,
    cp.programming_language,
    cp.category,
    cp.points,
    COUNT(cs.id) as total_submissions,
    COUNT(CASE WHEN cs.status = 'passed' THEN 1 END) as successful_submissions,
    ROUND(
        COUNT(CASE WHEN cs.status = 'passed' THEN 1 END)::DECIMAL / 
        NULLIF(COUNT(cs.id), 0) * 100, 2
    ) as success_rate,
    AVG(CASE WHEN cs.status = 'passed' THEN cs.score END) as avg_score,
    COUNT(DISTINCT cs.user_id) as unique_solvers
FROM coding_problems cp
LEFT JOIN code_submissions cs ON cp.id = cs.problem_id
GROUP BY cp.id, cp.title, cp.difficulty, cp.programming_language, cp.category, cp.points;

-- Create view for user coding statistics
CREATE OR REPLACE VIEW user_coding_stats AS
SELECT 
    u.id as user_id,
    COUNT(DISTINCT cs.problem_id) as problems_attempted,
    COUNT(CASE WHEN cs.status = 'passed' THEN 1 END) as problems_solved,
    ROUND(
        COUNT(CASE WHEN cs.status = 'passed' THEN 1 END)::DECIMAL / 
        NULLIF(COUNT(DISTINCT cs.problem_id), 0) * 100, 2
    ) as success_rate,
    SUM(CASE WHEN cs.status = 'passed' THEN cp.points ELSE 0 END) as total_points,
    AVG(cs.execution_time) as avg_execution_time,
    COUNT(cs.id) as total_submissions
FROM auth.users u
LEFT JOIN code_submissions cs ON u.id = cs.user_id
LEFT JOIN coding_problems cp ON cs.problem_id = cp.id
GROUP BY u.id;

COMMENT ON TABLE coding_problems IS 'Stores coding challenge problems with test cases and solutions';
COMMENT ON TABLE code_submissions IS 'Stores user code submissions and execution results';
COMMENT ON TABLE execution_logs IS 'Stores detailed execution logs for debugging';
COMMENT ON TABLE coding_categories IS 'Categories for organizing coding problems';
COMMENT ON TABLE user_coding_progress IS 'Tracks user progress on coding problems';