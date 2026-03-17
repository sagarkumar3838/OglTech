-- Check what values are allowed for question_type
SELECT 
    conname AS constraint_name,
    pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conrelid = 'practice_questions'::regclass
  AND conname LIKE '%question_type%';

-- Check current values in the table
SELECT DISTINCT question_type, COUNT(*) as count
FROM practice_questions
GROUP BY question_type
ORDER BY count DESC;
