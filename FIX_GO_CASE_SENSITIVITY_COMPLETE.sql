-- COMPLETE FIX: Merge "Go" and "go" into single skill
-- This solves the duplicate/case sensitivity issue permanently

-- STEP 1: Check current state
SELECT 
  skill,
  level,
  COUNT(*) as question_count
FROM practice_questions 
WHERE LOWER(skill) = 'go'
GROUP BY skill, level
ORDER BY skill, level;

-- STEP 2: Standardize ALL "Go" to lowercase "go"
UPDATE practice_questions 
SET skill = 'go'
WHERE skill = 'Go';

-- STEP 3: Now handle any actual duplicates created by the merge
-- Delete duplicate questions (keeping the first occurrence)
DELETE FROM practice_questions a
USING practice_questions b
WHERE a.id > b.id
  AND a.skill = b.skill
  AND a.level = b.level
  AND a.question_text = b.question_text;

-- STEP 4: Verify the fix
SELECT 
  skill,
  level,
  COUNT(*) as question_count
FROM practice_questions 
WHERE skill = 'go'
GROUP BY skill, level
ORDER BY level;

-- Expected result:
-- skill | level        | question_count
-- go    | beginner     | 101
-- go    | intermediate | ~190 (134 + 56 merged, minus any duplicates)
-- go    | advanced     | 34

-- STEP 5: Now you can upload with UPSERT
-- Run: npm run upload:upsert questions/go-intermediate.csv
