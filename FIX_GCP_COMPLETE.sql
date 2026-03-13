-- ============================================
-- COMPLETE FIX FOR GCP CASE SENSITIVITY
-- ============================================
-- This removes ALL duplicates and merges gcp/GCP into single 'GCP' skill

BEGIN;

-- Step 1: Find and remove duplicate questions across BOTH gcp and GCP
-- Keep the oldest question based on created_at
WITH duplicates AS (
  SELECT 
    LOWER(skill) as skill_lower,
    level,
    question_text,
    array_agg(id ORDER BY created_at, skill) as all_ids
  FROM practice_questions
  WHERE LOWER(skill) = 'gcp'
  GROUP BY LOWER(skill), level, question_text
  HAVING COUNT(*) > 1
)
DELETE FROM practice_questions
WHERE id IN (
  SELECT unnest(all_ids[2:]) 
  FROM duplicates
);

-- Step 2: Now standardize all remaining GCP skill names to 'GCP' (uppercase)
UPDATE practice_questions
SET skill = 'GCP'
WHERE LOWER(skill) = 'gcp' AND skill != 'GCP';

-- Step 3: Verify the fix - should show only 'GCP' now
SELECT 
  skill,
  level,
  COUNT(*) as question_count
FROM practice_questions
WHERE LOWER(skill) = 'gcp'
GROUP BY skill, level
ORDER BY level;

-- Step 4: Show total count by level
SELECT 
  'GCP' as skill,
  COUNT(*) as total_questions,
  COUNT(*) FILTER (WHERE level = 'beginner') as beginner,
  COUNT(*) FILTER (WHERE level = 'intermediate') as intermediate,
  COUNT(*) FILTER (WHERE level = 'advanced') as advanced
FROM practice_questions
WHERE LOWER(skill) = 'gcp';

COMMIT;
