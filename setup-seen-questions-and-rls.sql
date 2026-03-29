-- Create the ai_eval_user_seen_questions table
CREATE TABLE IF NOT EXISTS public.ai_eval_user_seen_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    question_type TEXT NOT NULL CHECK (question_type IN ('mcq', 'coding', 'scenario')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, question_id, question_type)
);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_seen_questions_user ON public.ai_eval_user_seen_questions(user_id);

-- Enable RLS
ALTER TABLE public.ai_eval_user_seen_questions ENABLE ROW LEVEL SECURITY;

-- RLS: Users can only see/insert their own seen questions
CREATE POLICY IF NOT EXISTS "Users can view their own seen questions"
    ON public.ai_eval_user_seen_questions
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can insert their own seen questions"
    ON public.ai_eval_user_seen_questions
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- RLS: Admins can view all seen questions
CREATE POLICY IF NOT EXISTS "Admins can view all seen questions"
    ON public.ai_eval_user_seen_questions
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.admin_profiles
            WHERE user_id = auth.uid() AND is_active = true
        )
    );

-- Update RLS for CRI scores: Only admins can view ai_eval_results
-- First, disable standard user select if it exists
DROP POLICY IF EXISTS "Users can view their own results" ON public.ai_eval_results;

-- New policy: Users can see basic metrics but not the index score (partial protection)
-- Note: In a production app, the 'final_cri' column would be filtered out in the API layer,
-- but for now we'll ensure only admins have full access to result rows.
CREATE POLICY IF NOT EXISTS "Admins have full access to ai_eval_results"
    ON public.ai_eval_results
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.admin_profiles
            WHERE user_id = auth.uid() AND is_active = true
        )
    );

-- Standard users can only view their own results (restricted columns logic will be in services)
CREATE POLICY IF NOT EXISTS "Users can view their own result rows"
    ON public.ai_eval_results
    FOR SELECT
    USING (auth.uid() = user_id);
