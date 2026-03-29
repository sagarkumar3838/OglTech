-- AI Evaluation Simple Schema - Sample Test Data
-- This file contains sample data for testing the AI evaluation system

-- ============================================================================
-- SAMPLE MCQ QUESTIONS
-- ============================================================================

INSERT INTO ai_eval_mcq_questions (question_text, option_a, option_b, option_c, option_d, correct_answer, difficulty, category, explanation) VALUES
('What is the time complexity of binary search?', 'O(n)', 'O(log n)', 'O(n²)', 'O(1)', 'B', 'easy', 'algorithms', 'Binary search divides the search space in half with each iteration, resulting in O(log n) complexity.'),

('Which of the following is NOT a JavaScript primitive type?', 'string', 'number', 'array', 'boolean', 'C', 'easy', 'javascript', 'Arrays are objects in JavaScript, not primitive types. Primitive types include string, number, boolean, undefined, null, symbol, and bigint.'),

('What does REST stand for?', 'Representational State Transfer', 'Remote State Transfer', 'Relational State Transfer', 'Reactive State Transfer', 'A', 'medium', 'web-development', 'REST stands for Representational State Transfer, an architectural style for web services.'),

('In React, what is the purpose of useEffect hook?', 'To manage component state', 'To handle side effects', 'To create components', 'To style components', 'B', 'medium', 'react', 'useEffect is used to handle side effects like API calls, subscriptions, and DOM manipulation.'),

('What is the space complexity of merge sort?', 'O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'C', 'hard', 'algorithms', 'Merge sort requires O(n) additional space for the temporary arrays used during the merge process.');

-- ============================================================================
-- SAMPLE CODING PROBLEMS
-- ============================================================================

INSERT INTO ai_eval_coding_problems (title, description, difficulty, language, starter_code, test_cases, expected_output, time_limit_seconds, memory_limit_mb) VALUES
('Two Sum', 
'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.',
'easy',
'javascript',
'function twoSum(nums, target) {
    // Your code here
}',
'[{"input": {"nums": [2,7,11,15], "target": 9}, "expected": [0,1]}, {"input": {"nums": [3,2,4], "target": 6}, "expected": [1,2]}]',
'[0,1]',
300,
128),

('Reverse String',
'Write a function that reverses a string. The input string is given as an array of characters s. You must do this by modifying the input array in-place with O(1) extra memory.',
'easy',
'javascript',
'function reverseString(s) {
    // Your code here
}',
'[{"input": {"s": ["h","e","l","l","o"]}, "expected": ["o","l","l","e","h"]}, {"input": {"s": ["H","a","n","n","a","h"]}, "expected": ["h","a","n","n","a","H"]}]',
'["o","l","l","e","h"]',
300,
128),

('Valid Parentheses',
'Given a string s containing just the characters ''('', '')'', ''{'', ''}'', ''['' and '']'', determine if the input string is valid. An input string is valid if: Open brackets must be closed by the same type of brackets and in the correct order.',
'medium',
'javascript',
'function isValid(s) {
    // Your code here
}',
'[{"input": {"s": "()"}, "expected": true}, {"input": {"s": "()[]{}"}, "expected": true}, {"input": {"s": "(]"}, "expected": false}]',
'true',
300,
128);

-- ============================================================================
-- SAMPLE SCENARIOS
-- ============================================================================

INSERT INTO ai_eval_scenarios (title, description, scenario_text, difficulty, category, evaluation_criteria, time_limit_minutes) VALUES
('System Design: Chat Application',
'Design a scalable chat application',
'You are tasked with designing a real-time chat application that can handle 1 million concurrent users. The application should support:
- Real-time messaging
- Group chats
- Message history
- User presence indicators
- File sharing

Describe your system architecture, including:
1. Database design
2. Real-time communication strategy
3. Scalability considerations
4. Security measures',
'hard',
'system-design',
'{"architecture_clarity": 25, "scalability_approach": 25, "technology_choices": 25, "security_considerations": 25}',
45),

('Problem Solving: Performance Optimization',
'Optimize a slow web application',
'A client reports that their e-commerce website is loading very slowly, especially during peak hours. The site has:
- 100,000+ products
- High traffic during sales events
- Complex search functionality
- User reviews and ratings
- Shopping cart functionality

Analyze the potential performance bottlenecks and propose solutions. Consider:
1. Database optimization
2. Caching strategies
3. Frontend performance
4. Infrastructure scaling',
'medium',
'performance',
'{"problem_identification": 30, "solution_feasibility": 30, "implementation_plan": 25, "monitoring_strategy": 15}',
30),

('Code Review: Security Assessment',
'Review code for security vulnerabilities',
'You are reviewing a login system implementation. Identify security issues and suggest improvements:

```javascript
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    const query = `SELECT * FROM users WHERE username = ''${username}'' AND password = ''${password}''`;
    
    db.query(query, (err, results) => {
        if (results.length > 0) {
            req.session.user = results[0];
            res.json({ success: true });
        } else {
            res.json({ success: false });
        }
    });
});
```

Provide:
1. Security vulnerabilities identified
2. Recommended fixes
3. Additional security measures',
'medium',
'security',
'{"vulnerability_identification": 40, "solution_quality": 35, "security_best_practices": 25}',
25);

-- ============================================================================
-- SAMPLE ACCESS CONTROL DATA
-- ============================================================================

-- Note: This would typically be created when users sign up, but for testing we can create some sample data
-- INSERT INTO ai_eval_access (user_id, has_premium_access, access_level, features_enabled) VALUES
-- ('00000000-0000-0000-0000-000000000001', true, 'premium', '{"unlimited_assessments": true, "detailed_analytics": true, "priority_support": true}'),
-- ('00000000-0000-0000-0000-000000000002', false, 'basic', '{"basic_assessments": true}');

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Count sample data
SELECT 
    'MCQ Questions' as table_name,
    COUNT(*) as record_count
FROM ai_eval_mcq_questions

UNION ALL

SELECT 
    'Coding Problems' as table_name,
    COUNT(*) as record_count
FROM ai_eval_coding_problems

UNION ALL

SELECT 
    'Scenarios' as table_name,
    COUNT(*) as record_count
FROM ai_eval_scenarios

UNION ALL

SELECT 
    'Scoring Config' as table_name,
    COUNT(*) as record_count
FROM ai_eval_scoring_config;

-- Success message
SELECT 'Sample data inserted successfully! Ready for testing.' as status;