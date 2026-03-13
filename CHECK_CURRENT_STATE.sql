-- Check Current Database State
-- Run this to see what you have before fixing

-- 1. Show all skill name variations (case sensitivity issues)
SELECT 
  skill,
  COUNT(*) as total_questions,
  COUNT(DISTINCT level) as level_count
FROM practice_questions
GROUP BY skill
ORDER BY LOWER(skill), skill;

-- 2. Show Go specifically (both cases)
SELECT 
  skill,
  level,
  COUNT(*) as question_count
FROM practice_questions
WHERE LOWER(skill) = 'go'
GROUP BY skill, level
ORDER BY skill, level;

-- 3. Find duplicate questions (same skill+level+question_text)
SELECT 
  skill,
  level,
  COUNT(*) as duplicate_groups,
  SUM(cnt - 1) as extra_duplicates
FROM (
  SELECT 
    skill,
    level,
    question_text,
    COUNT(*) as cnt
  FROM practice_questions
  GROUP BY skill, level, question_text
  HAVING COUNT(*) > 1
) duplicates
GROUP BY skill, level
ORDER BY extra_duplicates DESC;

-- 4. Total questions before fix
SELECT 
  COUNT(*) as total_questions,
  COUNT(DISTINCT skill) as unique_skills,
  COUNT(DISTINCT LOWER(skill)) as unique_skills_lowercase
FROM practice_questions;

-- 5. Show which skills have case variations
SELECT 
  LOWER(skill) as skill_lowercase,
  STRING_AGG(DISTINCT skill, ', ') as case_variations,
  COUNT(*) as total_questions
FROM practice_questions
GROUP BY LOWER(skill)
HAVING COUNT(DISTINCT skill) > 1
ORDER BY total_questions DESC;
