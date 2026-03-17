-- Check what the level constraint expects
SELECT 
    conname as constraint_name,
    pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint
WHERE conrelid = 'practice_questions'::regclass
  AND conname LIKE '%level%';

-- Check current level values in database
SELECT DISTINCT level, COUNT(*) 
FROM practice_questions 
GROUP BY level 
ORDER BY level;
