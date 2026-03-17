-- Check the question_type constraint
SELECT 
    conname AS constraint_name,
    pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conname = 'check_question_type';

-- Check the table structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'practice_questions'
ORDER BY ordinal_position;

-- Check what values are currently in the type column
SELECT DISTINCT type, COUNT(*) as count
FROM practice_questions
GROUP BY type;
