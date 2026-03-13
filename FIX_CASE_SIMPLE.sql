-- SIMPLE FIX: Standardize all skills to lowercase
-- Run this in Supabase SQL Editor

-- STEP 1: Standardize to lowercase
UPDATE practice_questions 
SET skill = LOWER(skill),
    level = LOWER(level);

-- STEP 2: Remove duplicates
DELETE FROM practice_questions a
USING practice_questions b
WHERE a.id > b.id
  AND a.skill = b.skill
  AND a.level = b.level
  AND a.question_text = b.question_text;

-- STEP 3: Check result
SELECT 
  skill,
  level,
  COUNT(*) as question_count
FROM practice_questions 
GROUP BY skill, level
ORDER BY skill, level;

-- Done! Now run: npm run upload:upsert questions/go-intermediate.csv
