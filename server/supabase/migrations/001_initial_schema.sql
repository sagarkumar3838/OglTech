-- ============================================================
-- CRI Platform — Initial Schema Migration
-- Run in: Supabase Dashboard → SQL Editor
--
-- NOTE: 'questions' and 'careers' tables already exist in this
-- database with a different schema. We use 'cri_questions' and
-- reference the existing 'careers' table where needed.
-- ============================================================

-- 1. profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  avatar_url TEXT,
  selected_career_id UUID,
  streak INTEGER DEFAULT 0,
  last_test_date TIMESTAMPTZ,
  notification_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. skills
CREATE TABLE IF NOT EXISTS skills (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  difficulty TEXT CHECK (difficulty IN ('beginner','intermediate','advanced')),
  total_questions INTEGER DEFAULT 10,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. career_skills (junction — references existing careers table)
CREATE TABLE IF NOT EXISTS career_skills (
  career_id UUID REFERENCES careers(id) ON DELETE CASCADE,
  skill_id UUID REFERENCES skills(id) ON DELETE CASCADE,
  weight NUMERIC(5,2) NOT NULL DEFAULT 20.0,
  PRIMARY KEY (career_id, skill_id)
);

-- 4. cri_questions (CRI-specific questions, separate from existing questions table)
CREATE TABLE IF NOT EXISTS cri_questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  skill_id UUID REFERENCES skills(id) ON DELETE CASCADE,
  career_id UUID REFERENCES careers(id),
  type TEXT NOT NULL CHECK (type IN ('mcq','coding','scenario')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy','medium','hard')),
  question_text TEXT NOT NULL,
  options JSONB,
  correct_answer TEXT,
  explanation TEXT,
  starter_code TEXT,
  language TEXT DEFAULT 'javascript',
  test_cases JSONB,
  scenario_context TEXT,
  time_limit_seconds INTEGER DEFAULT 60,
  points INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. assessments
CREATE TABLE IF NOT EXISTS assessments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  career_id UUID REFERENCES careers(id),
  selected_skills UUID[],
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress','completed','abandoned')),
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  total_time_seconds INTEGER
);

-- 6. mcq_responses
CREATE TABLE IF NOT EXISTS mcq_responses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  question_id UUID REFERENCES cri_questions(id),
  skill_id UUID REFERENCES skills(id),
  selected_answer TEXT,
  is_correct BOOLEAN,
  time_taken_seconds INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. coding_responses
CREATE TABLE IF NOT EXISTS coding_responses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  question_id UUID REFERENCES cri_questions(id),
  submitted_code TEXT,
  language TEXT,
  test_cases_passed INTEGER DEFAULT 0,
  test_cases_total INTEGER DEFAULT 0,
  ai_score NUMERIC(5,2),
  ai_feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 8. scenario_responses
CREATE TABLE IF NOT EXISTS scenario_responses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  question_id UUID REFERENCES cri_questions(id),
  answer_text TEXT,
  ai_score NUMERIC(5,2),
  ai_feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 9. cri_scores
CREATE TABLE IF NOT EXISTS cri_scores (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  assessment_id UUID REFERENCES assessments(id),
  overall_score NUMERIC(5,2),
  confidence_level TEXT CHECK (confidence_level IN ('high','medium','low')),
  assessment_integrity NUMERIC(5,2),
  skill_scores JSONB,
  career_scores JSONB,
  parameters JSONB,
  month INTEGER,
  year INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 10. notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('daily_reminder','score_update','achievement','recommendation')),
  title TEXT,
  message TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 11. leaderboard_cache
CREATE TABLE IF NOT EXISTS leaderboard_cache (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  user_name TEXT,
  avatar_url TEXT,
  career_name TEXT,
  overall_cri NUMERIC(5,2),
  rank INTEGER,
  prev_rank INTEGER,
  period TEXT CHECK (period IN ('daily','weekly','monthly','yearly','all_time')),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_assessments_user_id ON assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_assessments_created ON assessments(user_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_cri_scores_user_id ON cri_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_cri_scores_month ON cri_scores(user_id, year, month);
CREATE INDEX IF NOT EXISTS idx_mcq_responses_assessment ON mcq_responses(assessment_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_period ON leaderboard_cache(period, overall_cri DESC);
CREATE INDEX IF NOT EXISTS idx_cri_questions_skill ON cri_questions(skill_id, type, difficulty);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read, created_at DESC);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE cri_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE mcq_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE coding_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenario_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE cri_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard_cache ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- RLS POLICIES
-- ============================================================
CREATE POLICY "Users own profile"
  ON profiles FOR ALL USING (auth.uid() = id);

CREATE POLICY "Users own assessments"
  ON assessments FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users own mcq responses"
  ON mcq_responses FOR ALL
  USING (assessment_id IN (SELECT id FROM assessments WHERE user_id = auth.uid()));

CREATE POLICY "Users own coding responses"
  ON coding_responses FOR ALL
  USING (assessment_id IN (SELECT id FROM assessments WHERE user_id = auth.uid()));

CREATE POLICY "Users own scenario responses"
  ON scenario_responses FOR ALL
  USING (assessment_id IN (SELECT id FROM assessments WHERE user_id = auth.uid()));

CREATE POLICY "Users own CRI"
  ON cri_scores FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users own notifications"
  ON notifications FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Leaderboard public read"
  ON leaderboard_cache FOR SELECT USING (true);

CREATE POLICY "CRI questions public read"
  ON cri_questions FOR SELECT USING (is_active = true);

CREATE POLICY "Skills public read"
  ON skills FOR SELECT USING (is_active = true);

-- ============================================================
-- updated_at trigger for profiles
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profiles_updated_at ON profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
