-- ============================================
-- SIMPLE FIX: Normalize All Skills to Lowercase
-- ============================================
-- Run this to fix duplicate skill rows in dashboard

-- STEP 1: See the problem (BEFORE)
SELECT 
    skill,
    COUNT(*) as total_questions
FROM practice_questions
GROUP BY skill
ORDER BY skill;

-- STEP 2: Fix the constraint (allows lowercase values)
ALTER TABLE practice_questions 
DROP CONSTRAINT IF EXISTS practice_questions_level_check;

ALTER TABLE practice_questions
ADD CONSTRAINT practice_questions_level_check 
CHECK (level IN ('beginner', 'intermediate', 'advanced'));

-- STEP 3: Normalize data to lowercase
UPDATE practice_questions
SET skill = LOWER(skill),
    level = LOWER(level);

-- STEP 4: Verify it worked (AFTER)
SELECT 
    skill,
    COUNT(*) as total_questions
FROM practice_questions
GROUP BY skill
ORDER BY skill;

-- ============================================
-- DONE! All skills should now be lowercase
-- ============================================
-- Example result:
-- java  | 188
-- python | 300
-- react | 300
