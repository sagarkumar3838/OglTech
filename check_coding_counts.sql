-- ==========================================
-- CODING PROBLEMS MISSING SKILLS REPORT
-- Run this in the Supabase SQL Editor!
-- ==========================================

-- This incredibly powerful query grabs all of the unique skills you currently 
-- have mapped in the `practice_questions` (MCQ) table and cross-references 
-- them safely with your `coding_problems` table without duplicating rows!

SELECT 
    pq.skill,
    COALESCE(cp.coding_beginner, 0) as beginner_coding,
    COALESCE(cp.coding_intermediate, 0) as intermediate_coding,
    COALESCE(cp.coding_advanced, 0) as advanced_coding,
    COALESCE(cp.total_coding, 0) as total_coding_questions,
    CASE 
        WHEN COALESCE(cp.total_coding, 0) >= 100 THEN '✅ COMPLETE'
        WHEN COALESCE(cp.total_coding, 0) >= 50 THEN '⚠️ NEEDS MORE'
        ELSE '❌ MISSING / INCOMPLETE'
    END as status
FROM 
    -- Get list of unique skills from MCQs
    (SELECT DISTINCT skill FROM public.practice_questions WHERE skill IS NOT NULL) pq
LEFT JOIN 
    -- Get aggregated counts matching exactly to your real coding problems
    (
        SELECT 
            LOWER(skill_name) as skill_name_lower,
            COUNT(CASE WHEN difficulty = 'beginner' THEN 1 END) as coding_beginner,
            COUNT(CASE WHEN difficulty = 'intermediate' THEN 1 END) as coding_intermediate,
            COUNT(CASE WHEN difficulty = 'advanced' THEN 1 END) as coding_advanced,
            COUNT(*) as total_coding
        FROM public.coding_problems
        GROUP BY LOWER(skill_name)
    ) cp ON LOWER(pq.skill) = cp.skill_name_lower
ORDER BY 
    total_coding_questions DESC, 
    pq.skill ASC;
