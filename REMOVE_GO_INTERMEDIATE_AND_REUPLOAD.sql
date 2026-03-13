-- Remove ALL Go Intermediate Questions and Re-upload
-- Use this if you want to replace all existing questions with the CSV file

-- STEP 1: Backup (optional - check what will be deleted)
SELECT 
  COUNT(*) as total_to_delete,
  MIN(created_at) as oldest_question,
  MAX(created_at) as newest_question
FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate';

-- STEP 2: Delete all Go Intermediate questions
-- CAUTION: This will permanently delete all existing Go Intermediate questions
DELETE FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate';

-- STEP 3: Verify deletion
SELECT COUNT(*) as remaining_count
FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate';
-- Should return 0

-- STEP 4: After running this SQL, re-upload the CSV:
-- npm run upload:multiple-answers questions/go-intermediate.csv

-- STEP 5: Verify upload
SELECT 
  COUNT(*) as total_uploaded,
  MIN(created_at) as first_upload,
  MAX(created_at) as last_upload
FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate';
-- Should return 136
