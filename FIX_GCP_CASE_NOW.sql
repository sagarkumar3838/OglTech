-- ============================================
-- FIX GCP CASE SENSITIVITY ISSUE
-- ============================================
-- This merges 'gcp' and 'GCP' into single 'GCP' skill
-- Run this in Supabase SQL Editor

BEGIN;

-- Step 1: Remove any duplicate questions between gcp and GCP
-- Keep the oldest question (first in created_at order)
WITH duplicates AS (
  SELECT 
    skill,
    level,
    question_text,
    array_agg(id ORDER BY created_at) as all_ids
  FROM practice_questions
  WHERE LOWER(skill) = 'gcp'
  GROUP BY skill, level, question_text
  HAVING COUNT(*) > 1
)
DELETE FROM practice_questions
WHERE id IN (
  SELECT unnest(all_ids[2:]) 
  FROM duplicates
);

-- Step 2: Standardize all GCP skill names to 'GCP' (uppercase)
UPDATE practice_questions
SET skill = 'GCP'
WHERE LOWER(skill) = 'gcp' AND skill != 'GCP';

-- Step 3: Verify the fix
SELECT 
  skill,
  level,
  COUNT(*) as question_count
FROM practice_questions
WHERE LOWER(skill) = 'gcp'
GROUP BY skill, level
ORDER BY level;

-- Step 4: Show total count
SELECT 
  'GCP' as skill,
  COUNT(*) as total_questions,
  COUNT(*) FILTER (WHERE level = 'beginner') as beginner,
  COUNT(*) FILTER (WHERE level = 'intermediate') as intermediate,
  COUNT(*) FILTER (WHERE level = 'advanced') as advanced
FROM practice_questions
WHERE LOWER(skill) = 'gcp';

COMMIT;
