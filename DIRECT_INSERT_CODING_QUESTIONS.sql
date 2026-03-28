-- ============================================================================
-- DIRECT INSERT CODING QUESTIONS - HYBRID APPROACH
-- ============================================================================
-- This allows you to insert questions directly into Supabase database
-- Then use your frontend to manage and process them

-- STEP 1: Insert questions directly into CSV import table
-- ============================================================================

-- JavaScript Easy Questions - Direct Insert
INSERT INTO coding_questions_csv_import (
    question_title,
    question_description,
    problem_statement,
    skill_name,
    difficulty_level,
    programming_language,
    starter_code,
    correct_solution,
    example_input_1,
    example_output_1,
    example_explanation_1,
    example_input_2,
    example_output_2,
    example_explanation_2,
    test_case_1_input,
    test_case_1_output,
    test_case_2_input,
    test_case_2_output,
    test_case_3_input,
    test_case_3_output,
    topics,
    time_complexity,
    space_complexity,
    constraints,
    hints,
    csv_filename,
    csv_row_number,
    import_status,
    has_starter_code,
    has_correct_solution,
    has_test_cases
) VALUES 
-- Question 1: Two Sum
(
    'Two Sum',
    'Find two numbers in an array that add up to a target sum',
    'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.',
    'JavaScript',
    'easy',
    'javascript',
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
    '[2,7,11,15], 9',
    '[0,1]',
    'nums[0] + nums[1] = 2 + 7 = 9',
    '[3,2,4], 6',
    '[1,2]',
    'nums[1] + nums[2] = 2 + 4 = 6',
    '[2,7,11,15], 9',
    '[0,1]',
    '[3,2,4], 6',
    '[1,2]',
    '[3,3], 6',
    '[0,1]',
    'arrays,hash-table,two-pointers',
    'O(n)',
    'O(n)',
    '2 <= nums.length <= 10^4, -10^9 <= nums[i] <= 10^9, -10^9 <= target <= 10^9',
    'Use a hash map to store complements while iterating through the array',
    'direct_insert_batch_1.sql',
    1,
    'approved',
    true,
    true,
    true
),

-- Question 2: Valid Parentheses
(
    'Valid Parentheses',
    'Determine if a string of brackets is valid',
    'Given a string s containing just the characters ''('', '')'', ''{'', ''}'', ''['' and '']'', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.',
    'JavaScript',
    'easy',
    'javascript',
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
    '()',
    'true',
    'Valid parentheses pair',
    '()[]{}',
    'true',
    'All types of brackets are properly closed',
    '()',
    'true',
    '()[]{}',
    'true',
    '(]',
    'false',
    'stack,string,parsing',
    'O(n)',
    'O(n)',
    '1 <= s.length <= 10^4, s consists of parentheses only ''()[]{}''',
    'Use a stack to keep track of opening brackets',
    'direct_insert_batch_1.sql',
    2,
    'approved',
    true,
    true,
    true
),

-- Question 3: Palindrome Number
(
    'Palindrome Number',
    'Determine if an integer is a palindrome',
    'Given an integer x, return true if x is palindrome integer.

An integer is a palindrome when it reads the same backward as forward.

For example, 121 is a palindrome while 123 is not.',
    'JavaScript',
    'easy',
    'javascript',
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
    '121',
    'true',
    '121 reads as 121 from left to right and from right to left',
    '-121',
    'false',
    'From left to right it reads -121, from right to left it becomes 121-',
    '121',
    'true',
    '-121',
    'false',
    '10',
    'false',
    'math,string,two-pointers',
    'O(log n)',
    'O(1)',
    '-2^31 <= x <= 2^31 - 1',
    'Convert to string and use two pointers, or reverse the number mathematically',
    'direct_insert_batch_1.sql',
    3,
    'approved',
    true,
    true,
    true
),

-- Question 4: Roman to Integer
(
    'Roman to Integer',
    'Convert a roman numeral to an integer',
    'Roman numerals are represented by seven different symbols: I, V, X, L, C, D and M.

Symbol       Value
I             1
V             5
X             10
L             50
C             100
D             500
M             1000

For example, 2 is written as II in Roman numeral, just two one''s added together. 12 is written as XII, which is simply X + II. The number 27 is written as XXVII, which is XX + V + II.

Roman numerals are usually written largest to smallest from left to right. However, the numeral for four is not IIII. Instead, the number four is written as IV. Because the one is before the five we subtract it making four. The same principle applies to the number nine, which is written as IX. There are six instances where subtraction is used:

I can be placed before V (5) and X (10) to make 4 and 9.
X can be placed before L (50) and C (100) to make 40 and 90.
C can be placed before D (500) and M (1000) to make 400 and 900.

Given a roman numeral, convert it to an integer.',
    'JavaScript',
    'easy',
    'javascript',
    'function romanToInt(s) {
    // Write your solution here
    // Return the integer value
    return 0;
}',
    'function romanToInt(s) {
    const romanMap = {
        "I": 1,
        "V": 5,
        "X": 10,
        "L": 50,
        "C": 100,
        "D": 500,
        "M": 1000
    };
    
    let result = 0;
    
    for (let i = 0; i < s.length; i++) {
        const current = romanMap[s[i]];
        const next = romanMap[s[i + 1]];
        
        if (next && current < next) {
            result -= current;
        } else {
            result += current;
        }
    }
    
    return result;
}',
    'III',
    '3',
    'III = 3',
    'LVIII',
    '58',
    'L = 50, V= 5, III = 3',
    'III',
    '3',
    'LVIII',
    '58',
    'MCMXC',
    '1990',
    'hash-table,math,string',
    'O(n)',
    'O(1)',
    '1 <= s.length <= 15, s contains only characters (I, V, X, L, C, D, M)',
    'Use a hash map and check if current value is less than next value for subtraction cases',
    'direct_insert_batch_1.sql',
    4,
    'approved',
    true,
    true,
    true
),

-- Question 5: Longest Common Prefix
(
    'Longest Common Prefix',
    'Find the longest common prefix string amongst an array of strings',
    'Write a function to find the longest common prefix string amongst an array of strings.

If there is no common prefix, return an empty string "".',
    'JavaScript',
    'easy',
    'javascript',
    'function longestCommonPrefix(strs) {
    // Write your solution here
    // Return the longest common prefix
    return "";
}',
    'function longestCommonPrefix(strs) {
    if (strs.length === 0) return "";
    
    let prefix = strs[0];
    
    for (let i = 1; i < strs.length; i++) {
        while (strs[i].indexOf(prefix) !== 0) {
            prefix = prefix.substring(0, prefix.length - 1);
            if (prefix === "") return "";
        }
    }
    
    return prefix;
}',
    '["flower","flow","flight"]',
    '"fl"',
    'The common prefix is "fl"',
    '["dog","racecar","car"]',
    '""',
    'There is no common prefix among the input strings',
    '["flower","flow","flight"]',
    '"fl"',
    '["dog","racecar","car"]',
    '""',
    '["interspecies","interstellar","interstate"]',
    '"inters"',
    'string,array',
    'O(S)',
    'O(1)',
    '1 <= strs.length <= 200, 0 <= strs[i].length <= 200',
    'Compare characters vertically or use the first string as initial prefix and trim it',
    'direct_insert_batch_1.sql',
    5,
    'approved',
    true,
    true,
    true
);

-- STEP 2: Verify the insertion
-- ============================================================================

SELECT 
    'INSERTION COMPLETE' as status,
    COUNT(*) as total_questions,
    COUNT(CASE WHEN import_status = 'approved' THEN 1 END) as approved_questions,
    COUNT(CASE WHEN has_starter_code = true THEN 1 END) as questions_with_starter_code,
    COUNT(CASE WHEN has_correct_solution = true THEN 1 END) as questions_with_solutions,
    COUNT(CASE WHEN has_test_cases = true THEN 1 END) as questions_with_test_cases
FROM coding_questions_csv_import 
WHERE csv_filename = 'direct_insert_batch_1.sql';

-- STEP 3: Check quality scores
-- ============================================================================

SELECT 
    question_title,
    quality_score,
    import_status,
    has_starter_code,
    has_correct_solution,
    has_test_cases
FROM coding_questions_csv_import 
WHERE csv_filename = 'direct_insert_batch_1.sql'
ORDER BY quality_score DESC;

-- SUCCESS MESSAGE
SELECT '✅ 5 JavaScript Easy questions inserted directly into database!' as result;
SELECT 'Now go to Admin Dashboard → CSV Import tab to review and process them!' as next_step;