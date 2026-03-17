-- Fix Java case sensitivity issue
-- Move all questions from "Java" to "java"

-- Step 1: Check current status
SELECT 
    skill,
    level,
    COUNT(*) as count
FROM practice_questions
WHERE LOWER(skill) = 'java'
GROUP BY skill, level
ORDER BY skill, level;

-- Step 2: Update all "Java" to "java" (lowercase)
UPDATE practice_questions
SET skill = 'java'
WHERE skill = 'Java';

-- Step 3: Verify the fix
SELECT 
    skill,
    level,
    COUNT(*) as count
FROM practice_questions
WHERE skill = 'java'
GROUP BY skill, level
ORDER BY level;

-- Step 4: Check total count
SELECT 
    COUNT(*) as total_java_questions
FROM practice_questions
WHERE skill = 'java';
