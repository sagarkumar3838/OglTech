-- SAFE FIX: Remove duplicates and standardize case
-- This works even if constraint names are different

-- STEP 1: Create a temporary table with cleaned data
CREATE TEMP TABLE cleaned_questions AS
SELECT DISTINCT ON (LOWER(skill), LOWER(level), question_text)
  id,
  LOWER(skill) as skill,
  LOWER(level) as level,
  question_text,
  option_a,
  option_b,
  option_c,
  option_d,
  correct_answer,
  correct_answers,
  question_type,
  explanation,
  topic,
  subtopic,
  mdn_link,
  youtube_english,
  youtube_hindi,
  youtube_kannada,
  youtube_tamil,
  youtube_telugu,
  created_at,
  updated_at
FROM practice_questions
ORDER BY LOWER(skill), LOWER(level), question_text, created_at ASC;

-- STEP 2: Find all constraint names and drop them
DO $$ 
DECLARE
  constraint_name text;
BEGIN
  FOR constraint_name IN 
    SELECT conname 
    FROM pg_constraint 
    WHERE conrelid = 'practice_questions'::regclass 
    AND contype = 'u'
  LOOP
    EXECUTE 'ALTER TABLE practice_questions DROP CONSTRAINT ' || constraint_name;
  END LOOP;
END $$;

-- STEP 3: Delete all questions
DELETE FROM practice_questions;

-- STEP 4: Insert cleaned data back
INSERT INTO practice_questions (
  id, skill, level, question_text, option_a, option_b, option_c, option_d,
  correct_answer, correct_answers, question_type, explanation, topic, subtopic,
  mdn_link, youtube_english, youtube_hindi, youtube_kannada, youtube_tamil, youtube_telugu,
  created_at, updated_at
)
SELECT 
  id, skill, level, question_text, option_a, option_b, option_c, option_d,
  correct_answer, correct_answers, question_type, explanation, topic, subtopic,
  mdn_link, youtube_english, youtube_hindi, youtube_kannada, youtube_tamil, youtube_telugu,
  created_at, updated_at
FROM cleaned_questions;

-- STEP 5: Re-add the unique constraint
ALTER TABLE practice_questions 
ADD CONSTRAINT unique_question_per_skill_level 
UNIQUE (skill, level, question_text);

-- STEP 6: Verify the fix
SELECT 
  skill,
  level,
  COUNT(*) as question_count
FROM practice_questions 
WHERE skill = 'go'
GROUP BY skill, level
ORDER BY level;

-- STEP 7: Show total by all skills
SELECT 
  skill,
  COUNT(*) as total_questions
FROM practice_questions 
GROUP BY skill
ORDER BY skill;

-- Done! Now you can run: npm run upload:upsert questions/go-intermediate.csv
