-- ==========================================
-- UPDATE ALL OLD PROBLEMS TO NEW SYSTEM
-- ==========================================

-- This error happened because you still have 4 old seed questions 
-- (like the Python LRU Cache or System Design) stuck on the old words!
-- This script safely updates ALL of them to the new format instantly.

UPDATE public.coding_problems
SET difficulty = 'beginner'
WHERE difficulty = 'easy';

UPDATE public.coding_problems
SET difficulty = 'intermediate'
WHERE difficulty = 'medium';

UPDATE public.coding_problems
SET difficulty = 'advanced'
WHERE difficulty = 'hard';

-- After this is done, you can safely run your strict_difficulty_check.sql!
