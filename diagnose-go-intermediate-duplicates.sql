-- Diagnose Go Intermediate Duplicate Questions
-- This will show which questions already exist in the database

-- 1. Check total count of Go Intermediate questions
SELECT 
  'Total Go Intermediate Questions' as check_type,
  COUNT(*) as count
FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate';

-- 2. Find duplicate question texts
SELECT 
  question_text,
  COUNT(*) as duplicate_count,
  MIN(id) as first_id,
  MAX(id) as last_id
FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate'
GROUP BY question_text
HAVING COUNT(*) > 1
ORDER BY duplicate_count DESC;

-- 3. Show all Go Intermediate questions (first 10)
SELECT 
  id,
  LEFT(question_text, 80) as question_preview,
  correct_answer,
  created_at
FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate'
ORDER BY created_at DESC
LIMIT 10;

-- 4. Check if there are questions with different skill name casing
SELECT 
  skill,
  level,
  COUNT(*) as count
FROM practice_questions 
WHERE LOWER(skill) = 'go' AND LOWER(level) = 'intermediate'
GROUP BY skill, level;

-- 5. Count questions by exact skill/level combination
SELECT 
  skill,
  level,
  COUNT(*) as total_questions
FROM practice_questions 
WHERE skill IN ('go', 'Go', 'GO') 
  AND level IN ('intermediate', 'Intermediate', 'INTERMEDIATE')
GROUP BY skill, level;
