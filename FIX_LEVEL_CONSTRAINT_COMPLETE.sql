-- ============================================
-- COMPLETE FIX: Update Constraint + Normalize Data
-- ============================================
-- This fixes the "practice_questions_level_check" constraint error

-- Step 1: Drop the old constraint (if it exists)
ALTER TABLE practice_questions 
DROP CONSTRAINT IF EXISTS practice_questions_level_check;

-- Step 2: Add new constraint with lowercase values
ALTER TABLE practice_questions
ADD CONSTRAINT practice_questions_level_check 
CHECK (level IN ('beginner', 'intermediate', 'advanced'));

-- Step 3: Normalize all existing data to lowercase
UPDATE practice_questions
SET skill = LOWER(skill),
    level = LOWER(level);

-- Step 4: Verify it worked
SELECT 
    skill,
    level,
    COUNT(*) as question_count
FROM practice_questions
GROUP BY skill, level
ORDER BY skill, level;

-- ============================================
-- DONE! Now you can upload questions
-- ============================================
