-- ============================================
-- FIX DOCKER CASE SENSITIVITY ISSUE
-- ============================================
-- Merge "docker" (lowercase) with "Docker" (capitalized)

-- Step 1: Check current state
SELECT 
    skill,
    level,
    COUNT(*) as count
FROM practice_questions
WHERE LOWER(skill) = 'docker'
GROUP BY skill, level
ORDER BY skill, level;

-- Step 2: Update all lowercase "docker" to "Docker"
UPDATE practice_questions
SET skill = 'Docker'
WHERE skill = 'docker';

-- Step 3: Verify the merge
SELECT 
    skill,
    level,
    COUNT(*) as count
FROM practice_questions
WHERE skill = 'Docker'
GROUP BY skill, level
ORDER BY level;

-- Step 4: Show total count
SELECT 
    skill,
    COUNT(*) as total_questions,
    COUNT(*) FILTER (WHERE level = 'beginner') as beginner,
    COUNT(*) FILTER (WHERE level = 'intermediate') as intermediate,
    COUNT(*) FILTER (WHERE level = 'advanced') as advanced
FROM practice_questions
WHERE skill = 'Docker'
GROUP BY skill;

-- Success message
DO $$
DECLARE
    total_count INTEGER;
    beginner_count INTEGER;
    intermediate_count INTEGER;
    advanced_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO total_count FROM practice_questions WHERE skill = 'Docker';
    SELECT COUNT(*) INTO beginner_count FROM practice_questions WHERE skill = 'Docker' AND level = 'beginner';
    SELECT COUNT(*) INTO intermediate_count FROM practice_questions WHERE skill = 'Docker' AND level = 'intermediate';
    SELECT COUNT(*) INTO advanced_count FROM practice_questions WHERE skill = 'Docker' AND level = 'advanced';
    
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ DOCKER QUESTIONS MERGED!';
    RAISE NOTICE '========================================';
    RAISE NOTICE '';
    RAISE NOTICE 'Docker Question Count:';
    RAISE NOTICE '  - Beginner: %', beginner_count;
    RAISE NOTICE '  - Intermediate: %', intermediate_count;
    RAISE NOTICE '  - Advanced: %', advanced_count;
    RAISE NOTICE '  - TOTAL: %', total_count;
    RAISE NOTICE '';
END $$;
