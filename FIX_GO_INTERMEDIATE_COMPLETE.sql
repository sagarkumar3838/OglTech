-- Complete Fix for Go Intermediate Questions
-- This will remove old questions and allow all 136 new questions to upload

-- STEP 1: Check current state
SELECT 
  'BEFORE DELETE' as status,
  COUNT(*) as total_questions,
  MIN(created_at) as oldest,
  MAX(created_at) as newest
FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate';

-- STEP 2: Delete ALL existing Go Intermediate questions
-- This removes the 36 duplicates blocking the upload
DELETE FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate';

-- STEP 3: Verify deletion
SELECT 
  'AFTER DELETE' as status,
  COUNT(*) as remaining_questions
FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate';
-- Should show 0

-- STEP 4: Now re-upload using command line:
-- npm run upload:multiple-answers questions/go-intermediate.csv

-- STEP 5: Verify all 136 questions uploaded
SELECT 
  'AFTER UPLOAD' as status,
  COUNT(*) as total_questions
FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate';
-- Should show 136
