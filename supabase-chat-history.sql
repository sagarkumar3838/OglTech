-- Instructions: Run this SQL directly in your Supabase SQL Editor to create the AI Chat History table and enable secure access.

-- 1. Create the table
CREATE TABLE public.ai_chat_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  problem_id TEXT NOT NULL,
  role TEXT CHECK (role IN ('user', 'assistant', 'system')) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create an index for faster queries (since we fetch by user and problem)
CREATE INDEX idx_ai_chat_history_user_problem ON public.ai_chat_history (user_id, problem_id);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.ai_chat_history ENABLE ROW LEVEL SECURITY;

-- 4. Create Policies so Users can only see and add their OWN chat history
CREATE POLICY "Users can view their own chat history" 
ON public.ai_chat_history 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own chat history" 
ON public.ai_chat_history 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);
