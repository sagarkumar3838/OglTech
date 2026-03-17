-- ============================================
-- NORMALIZE ALL SKILL NAMES TO LOWERCASE
-- ============================================
-- This ensures no duplicate skill rows in dashboard
-- Run this ONCE to fix existing data

-- Step 1: Check current issues (BEFORE fix)
SELECT 
    skill,
    COUNT(*) as total_questions,
    COUNT(CASE WHEN level = 'beginner' THEN 1 END) as beginner,
    COUNT(CASE WHEN level = 'intermediate' THEN 1 END) as intermediate,
    COUNT(CASE WHEN level = 'advanced' THEN 1 END) as advanced
FROM practice_questions
GROUP BY skill
ORDER BY LOWER(skill), skill;

-- Step 2: Normalize ALL skills to lowercase
UPDATE practice_questions
SET skill = LOWER(skill),
    level = LOWER(level);

-- Step 3: Verify - should show only lowercase skills now (AFTER fix)
SELECT 
    skill,
    COUNT(*) as total_questions,
    COUNT(CASE WHEN level = 'beginner' THEN 1 END) as beginner,
    COUNT(CASE WHEN level = 'intermediate' THEN 1 END) as intermediate,
    COUNT(CASE WHEN level = 'advanced' THEN 1 END) as advanced
FROM practice_questions
GROUP BY skill
ORDER BY skill;

-- Step 4: Check for any remaining duplicates (should be NONE)
SELECT 
    LOWER(skill) as normalized_skill,
    COUNT(DISTINCT skill) as case_variations
FROM practice_questions
GROUP BY LOWER(skill)
HAVING COUNT(DISTINCT skill) > 1;

-- Step 5: Summary by skill and level
SELECT 
    skill,
    level,
    COUNT(*) as question_count
FROM practice_questions
GROUP BY skill, level
ORDER BY skill, level;

-- ============================================
-- RESULT: All skills should now be lowercase
-- ============================================
-- Example:
-- ✅ "java" (lowercase) - 188 questions
-- ❌ "Java" (capitalized) - REMOVED
-- 
-- Now when you upload new questions, they will be added
-- to the existing lowercase skill row instead of creating
-- a new row with different capitalization.
