-- Check GCP beginner questions status

-- 1. Check if GCP questions exist (any case variation)
SELECT skill, level, COUNT(*) as question_count
FROM practice_questions
WHERE LOWER(skill) = 'gcp'
GROUP BY skill, level
ORDER BY skill, level;

-- 2. Check exact skill name in CSV vs database
SELECT DISTINCT skill
FROM practice_questions
WHERE LOWER(skill) = 'gcp';

-- 3. Count total GCP questions by level
SELECT 
  CASE 
    WHEN LOWER(skill) = 'gcp' THEN 'GCP (any case)'
  END as skill_normalized,
  level,
  COUNT(*) as total
FROM practice_questions
WHERE LOWER(skill) = 'gcp'
GROUP BY skill_normalized, level
ORDER BY level;

-- 4. Check if there are any case sensitivity issues
SELECT skill, COUNT(*) as count
FROM practice_questions
WHERE LOWER(skill) = 'gcp'
GROUP BY skill;
