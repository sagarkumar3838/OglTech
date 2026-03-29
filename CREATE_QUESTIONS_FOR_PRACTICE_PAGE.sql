-- ============================================================================
-- CREATE QUESTIONS TABLE FOR PRACTICE PAGE
-- ============================================================================
-- This creates the questions table with proper MCQ format for the practice page

-- Create questions table with proper MCQ format
CREATE TABLE IF NOT EXISTS questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    skill TEXT NOT NULL,
    level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    question_text TEXT NOT NULL,
    options JSONB NOT NULL, -- {"a": "Option A", "b": "Option B", "c": "Option C", "d": "Option D"}
    correct_answer TEXT NOT NULL, -- "a", "b", "c", or "d"
    explanation TEXT,
    topic TEXT,
    mdn_link TEXT,
    youtube_english TEXT,
    youtube_hindi TEXT,
    youtube_kannada TEXT,
    youtube_tamil TEXT,
    youtube_telugu TEXT,
    question_type TEXT DEFAULT 'single',
    difficulty_score INTEGER DEFAULT 1,
    points INTEGER DEFAULT 10,
    time_limit INTEGER DEFAULT 60,
    tags TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_questions_skill_level ON questions(skill, level);

-- Copy data from practice_questions (only if questions table is empty)
INSERT INTO questions (
    skill, level, question_text, options, correct_answer, explanation,
    topic, mdn_link, youtube_english, youtube_hindi, youtube_kannada, 
    youtube_tamil, youtube_telugu, question_type, difficulty_score, 
    points, time_limit, created_at, updated_at
)
SELECT 
    skill,
    level,
    question_text,
    -- Convert option_a, option_b, option_c, option_d to JSON format
    jsonb_build_object(
        'a', option_a,
        'b', option_b,
        'c', option_c,
        'd', option_d
    ) as options,
    -- Convert correct_answer from "A", "B", "C", "D" to "a", "b", "c", "d"
    CASE 
        WHEN UPPER(correct_answer) = 'A' THEN 'a'
        WHEN UPPER(correct_answer) = 'B' THEN 'b'
        WHEN UPPER(correct_answer) = 'C' THEN 'c'
        WHEN UPPER(correct_answer) = 'D' THEN 'd'
        ELSE LOWER(correct_answer)
    END as correct_answer,
    explanation,
    topic,
    mdn_link,
    youtube_english,
    youtube_hindi,
    youtube_kannada,
    youtube_tamil,
    youtube_telugu,
    question_type,
    difficulty_score,
    points,
    time_limit,
    created_at,
    updated_at
FROM practice_questions
WHERE (SELECT COUNT(*) FROM questions) = 0  -- Only if questions table is empty
LIMIT 500; -- Start with 500 questions to avoid timeout

-- Enable RLS
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

-- Policy for questions
CREATE POLICY "Anyone can view questions" ON questions
    FOR SELECT USING (true);

-- Test the setup
SELECT 'Questions table created successfully!' as status;
SELECT skill, level, COUNT(*) as count FROM questions GROUP BY skill, level ORDER BY skill, level LIMIT 10;