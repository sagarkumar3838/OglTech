-- FINAL WORKING FIX: Drop constraint, clean data, re-add constraint
-- Run this in Supabase SQL Editor

-- STEP 1: Drop the unique constraint temporarily
ALTER TABLE practice_questions 
DROP CONSTRAINT IF EXISTS unique_question_per_skill_level;

-- STEP 2: Standardize to lowercase (if not already done)
UPDATE practice_questions 
SET skill = LOWER(skill),
    level = LOWER(level);

-- STEP 3: Remove duplicates (keeps oldest)
DELETE FROM practice_questions a
USING practice_questions b
WHERE a.id > b.id
  AND a.skill = b.skill
  AND a.level = b.level
  AND a.question_text = b.question_text;

-- STEP 4: Re-add the unique constraint
ALTER TABLE practice_questions 
ADD CONSTRAINT unique_question_per_skill_level 
UNIQUE (skill, level, question_text);

-- STEP 5: Verify the fix
SELECT 
  skill,
  level,
  COUNT(*) as question_count
FROM practice_questions 
WHERE skill = 'go'
GROUP BY skill, level
ORDER BY level;

-- STEP 6: Show all skills
SELECT 
  skill,
  COUNT(*) as total_questions
FROM practice_questions 
GROUP BY skill
ORDER BY skill;

-- Done! Now run: npm run upload:upsert questions/go-intermediate.csv
