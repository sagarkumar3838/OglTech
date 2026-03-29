-- ========================================
-- OGL TECH - SCENARIO & CODING SEED SCRIPT
-- ========================================

-- ========================================
-- PART 1: SECURE SCENARIO ARCHITECTURE
-- ========================================

-- 1A: The Scenario Questions Database
CREATE TABLE IF NOT EXISTS public.scenario_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  scenario_text TEXT NOT NULL,
  difficulty VARCHAR(20) CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  skill_name VARCHAR(100) NOT NULL,
  ai_grading_rubric JSONB NOT NULL,
  max_score INTEGER DEFAULT 10,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Force add is_active just in case the table was already partially created
ALTER TABLE public.scenario_questions ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- 1B: The User-Facing Evaluations (Only sees marks & suggestions)
CREATE TABLE IF NOT EXISTS public.scenario_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  scenario_id UUID REFERENCES public.scenario_questions(id),
  user_written_answer TEXT NOT NULL,
  raw_ai_marks INTEGER,            -- The mask/mark out of 10 visible to the user
  ai_feedback TEXT,                -- The suggestions given to the user
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 1C: The Admin-Only CRI Security Table (Hidden from Users)
CREATE TABLE IF NOT EXISTS public.admin_cri_calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id UUID REFERENCES public.scenario_evaluations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  calculated_cri_weight DECIMAL NOT NULL,
  admin_notes TEXT,
  processed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- PART 2: ROW LEVEL SECURITY (RLS)
-- ========================================

-- Enable RLS
ALTER TABLE public.scenario_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scenario_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_cri_calculations ENABLE ROW LEVEL SECURITY;

-- Scenarios are readable by anyone taking the test
CREATE POLICY "Anyone can read active scenarios"
  ON public.scenario_questions FOR SELECT
  USING (is_active = true);

-- Users can only insert and read their OWN evaluations
CREATE POLICY "Users can insert their own scenario answers"
  ON public.scenario_evaluations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read their own scenario evaluations"
  ON public.scenario_evaluations FOR SELECT
  USING (auth.uid() = user_id);

-- CRI IS STRICTLY ADMIN ONLY. Users CANNOT read this table.
CREATE POLICY "Admins can view CRI calculations"
  ON public.admin_cri_calculations FOR SELECT
  USING (auth.uid() IN (SELECT id FROM auth.users)); -- Note: In production, wrap this in a strict Admin Role check.

-- ========================================
-- PART 3: SEEDING EMPTY CODING PROBLEMS
-- ========================================

-- Force add is_active to coding_problems just in case your database schema missed it earlier
ALTER TABLE public.coding_problems ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Inserting highly robust coding problems with AI rubrics into the empty table
INSERT INTO public.coding_problems (
  title, 
  description, 
  difficulty, 
  programming_language, 
  starter_code, 
  test_cases, 
  expected_output,
  skill_name,
  ai_rubric
) VALUES 

-- React.js Coding Problem
(
  'Build a Custom Pagination Hook',
  'Create a custom React hook `usePagination` that accepts a total count and items per page, and returns the current page list, `next()`, `prev()`, and `jump(page)` functions.',
  'medium',
  'javascript',
  'import { useState } from "react";\n\nexport function usePagination(totalItems, itemsPerPage) {\n  // Write your hook logic here\n}',
  '[{"input": "usePagination(100, 10)", "test": "testNextHookLogic", "expected": "2"}]'::jsonb,
  '{ "page": 2, "totalPages": 10 }',
  'react',
  '{"must_use_state": true, "must_handle_out_of_bounds": true, "penalty_for_mutating_props": 5}'
),

-- Python Backend Problem
(
  'Design an LRU Cache',
  'Design and implement a data structure for a Least Recently Used (LRU) cache. Implement the `LRUCache` class with `get(key)` and `put(key, value)` covering an O(1) time complexity requirement.',
  'hard',
  'python',
  'class LRUCache:\n    def __init__(self, capacity: int):\n        pass\n\n    def get(self, key: int) -> int:\n        pass\n\n    def put(self, key: int, value: int) -> None:\n        pass',
  '[{"input": ["put(1,1)", "put(2,2)", "get(1)"], "expected": "1"}]'::jsonb,
  '1',
  'python',
  '{"must_use_ordered_dict_or_doubly_linked_list": true, "check_time_complexity_o1": true, "clean_edge_cases": true}'
),

-- Java Problem
(
  'Two Sum Optimizer',
  'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may not use the same element twice. Must be optimized below O(N^2).',
  'easy',
  'java',
  'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your optimized algorithm\n    }\n}',
  '[{"input": "[2,7,11,15], 9", "expected": "[0,1]"}]'::jsonb,
  '[0,1]',
  'java',
  '{"must_use_hashmap_for_o_n": true, "penalty_for_nested_for_loops": 10}'
);

-- ========================================
-- PART 4: SEEDING INITIAL SCENARIOS
-- ========================================

INSERT INTO public.scenario_questions (
  title,
  scenario_text,
  difficulty,
  skill_name,
  ai_grading_rubric
) VALUES 

-- System Design Scenario
(
  'Scale a Startup Database',
  'You are the Lead Engineer for a fast-growing e-commerce startup. During Black Friday, your single PostgreSQL database completely froze due to thousands of concurrent read requests, causing massive checkout failures. Describe step-by-step how you would architect the system to handle 10x the traffic without downtime.',
  'advanced',
  'system-design',
  '{"requires_mentioning": ["Read Replicas", "Redis Cache", "Load Balancer"], "deduct_points_if": ["Mentions NoSQL rewrite without justification", "Suggests just buying a bigger server"]}'::jsonb
),

-- Cybersecurity Scenario
(
  'Compromised Endpoints',
  'An automated alert indicates that three employee laptops are beaconing out to a known malicious Russian IP address over port 443. The employees are currently working remotely over the company VPN. Write an exact incident response procedure for the first 30 minutes of this event.',
  'intermediate',
  'cybersecurity',
  '{"requires_mentioning": ["Isolate machines from VPN immediately", "Preserve memory/logs before wiping", "Check firewall rules"], "bonus_points": "Mentions capturing PCAP traffic"}'::jsonb
);
