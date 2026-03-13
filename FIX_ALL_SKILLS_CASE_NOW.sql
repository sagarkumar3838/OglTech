-- FIX ALL SKILLS: Standardize to lowercase
-- This prevents case sensitivity issues for ALL skills permanently

-- STEP 1: Show current case variations (simplified)
WITH skill_counts AS (
  SELECT 
    LOWER(skill) as skill_lower,
    skill as skill_original,
    COUNT(*) as question_count
  FROM practice_questions 
  GROUP BY LOWER(skill), skill
)
SELECT 
  skill_lower,
  skill_original,
  question_count
FROM skill_counts
WHERE skill_lower IN (
  SELECT skill_lower 
  FROM skill_counts 
  GROUP BY skill_lower 
  HAVING COUNT(*) > 1
)
ORDER BY skill_lower, skill_original;

-- STEP 2: Standardize ALL skills to lowercase
UPDATE practice_questions 
SET skill = LOWER(skill),
    level = LOWER(level);

-- STEP 3: Remove duplicates created by case merge
DELETE FROM practice_questions a
USING practice_questions b
WHERE a.id > b.id
  AND a.skill = b.skill
  AND a.level = b.level
  AND a.question_text = b.question_text;

-- STEP 4: Verify - should show no case variations
SELECT 
  skill,
  level,
  COUNT(*) as question_count
FROM practice_questions 
GROUP BY skill, level
ORDER BY skill, level;

-- STEP 5: Update your CSV files to use lowercase
-- Then use: npm run upload:upsert
