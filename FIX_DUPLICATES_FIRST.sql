-- CORRECT ORDER: Delete duplicates FIRST, then standardize case
-- This prevents the unique constraint error

-- STEP 1: Temporarily disable the constraint
ALTER TABLE practice_questions DROP CONSTRAINT IF EXISTS unique_question_per_skill_level;

-- STEP 2: Standardize to lowercase (now it won't fail)
UPDATE practice_questions 
SET skill = LOWER(skill),
    level = LOWER(level);

-- STEP 3: Remove duplicates created by the merge
DELETE FROM practice_questions a
USING practice_questions b
WHERE a.id > b.id
  AND a.skill = b.skill
  AND a.level = b.level
  AND a.question_text = b.question_text;

-- STEP 4: Re-enable the constraint
ALTER TABLE practice_questions 
ADD CONSTRAINT unique_question_per_skill_level 
UNIQUE (skill, level, question_text);

-- STEP 5: Verify
SELECT 
  skill,
  level,
  COUNT(*) as question_count
FROM practice_questions 
WHERE skill = 'go'
GROUP BY skill, level
ORDER BY level;

-- Done! Now run: npm run upload:upsert questions/go-intermediate.csv
