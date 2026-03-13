-- Check if Go Beginner questions exist
SELECT COUNT(*) as total_questions
FROM practice_questions 
WHERE skill = 'Go' AND level = 'Basic';

-- Show first 5 questions
SELECT 
  id,
  question_text,
  option_a,
  option_b,
  correct_answer,
  topic
FROM practice_questions 
WHERE skill = 'Go' AND level = 'Basic'
LIMIT 5;

-- Check for any duplicates
SELECT 
  question_text,
  COUNT(*) as duplicate_count
FROM practice_questions 
WHERE skill = 'Go' AND level = 'Basic'
GROUP BY question_text
HAVING COUNT(*) > 1;
