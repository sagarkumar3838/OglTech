-- ==========================================
-- CODING PROBLEMS COMPLETION REPORT
-- Run this in the Supabase SQL Editor!
-- ==========================================

-- This single query shows you exactly how many coding questions 
-- you currently have uploaded for each skill, broken down by difficulty.

SELECT 
    skill_name as "Skill", 
    difficulty as "Difficulty Level", 
    COUNT(*) as "Total Questions"
FROM 
    public.coding_problems
GROUP BY 
    skill_name, 
    difficulty
ORDER BY 
    skill_name ASC, 
    CASE difficulty
        WHEN 'beginner' THEN 1
        WHEN 'intermediate' THEN 2
        WHEN 'advanced' THEN 3
        ELSE 4
    END ASC;
