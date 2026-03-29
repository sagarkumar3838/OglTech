-- Fix Schema for AI Evaluation Tables

-- 1. MCQ Questions
ALTER TABLE IF EXISTS public.ai_eval_mcq_questions 
    ADD CONSTRAINT unique_mcq_text UNIQUE (question_text);

-- 2. Coding Problems
ALTER TABLE IF EXISTS public.ai_eval_coding_problems 
    ADD CONSTRAINT unique_coding_title UNIQUE (title);

-- 3. Scenarios
-- Check if metadata column exists first (handled by error suppression in script if needed)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='ai_eval_scenarios' AND column_name='metadata') THEN
        ALTER TABLE public.ai_eval_scenarios ADD COLUMN metadata JSONB DEFAULT '{}'::jsonb;
    END IF;
END $$;

ALTER TABLE IF EXISTS public.ai_eval_scenarios 
    ADD CONSTRAINT unique_scenario_title UNIQUE (title);

-- 4. Results Aggregation
-- Ensure all score columns exist in ai_eval_results
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='ai_eval_results' AND column_name='mcq_score') THEN
        ALTER TABLE public.ai_eval_results ADD COLUMN mcq_score INTEGER;
        ALTER TABLE public.ai_eval_results ADD COLUMN coding_score INTEGER;
        ALTER TABLE public.ai_eval_results ADD COLUMN scenario_score INTEGER;
        ALTER TABLE public.ai_eval_results ADD COLUMN cri_score NUMERIC(5,2);
    END IF;
END $$;
