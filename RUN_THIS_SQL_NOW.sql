-- Copy and paste this into Supabase SQL Editor, then click "Run"

-- Fix the constraint first
ALTER TABLE practice_questions DROP CONSTRAINT IF EXISTS practice_questions_level_check;
ALTER TABLE practice_questions ADD CONSTRAINT practice_questions_level_check CHECK (level IN ('beginner', 'intermediate', 'advanced'));

-- Then normalize the data
UPDATE practice_questions SET skill = LOWER(skill), level = LOWER(level);
