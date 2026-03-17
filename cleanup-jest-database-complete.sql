-- Comprehensive Jest Database Cleanup
-- Removes duplicates and fixes data issues

-- Step 1: Backup current Jest questions (optional)
-- CREATE TABLE jest_questions_backup AS 
-- SELECT * FROM practice_questions WHERE LOWER(skill) LIKE '%jest%';

-- Step 2: Show current state
SELECT 'BEFORE CLEANUP - Jest Questions Count' as status;
SELECT 
    skill,
    level,
    COUNT(*) as count
FROM practice_questions 
WHERE LOWER(skill) LIKE '%jest%'
GROUP BY skill, level
ORDER BY skill, level;

-- Step 3: Identify exact duplicates
SELECT 'DUPLICATE ANALYSIS' as status;
WITH duplicate_analysis AS (
    SELECT 
        skill,
        level,
        question_text,
        COUNT(*) as duplicate_count,
        MIN(id) as keep_id,
        STRING_AGG(id::text, ', ' ORDER BY id) as all_ids
    FROM practice_questions 
    WHERE LOWER(skill) LIKE '%jest%'
    GROUP BY skill, level, question_text
    HAVING COUNT(*) > 1
)
SELECT * FROM duplicate_analysis ORDER BY duplicate_count DESC;

-- Step 4: Remove duplicates (keep oldest)
WITH duplicates_to_remove AS (
    SELECT 
        id,
        ROW_NUMBER() OVER (
            PARTITION BY 
                LOWER(TRIM(skill)), 
                LOWER(TRIM(level)), 
                LOWER(TRIM(question_text))
            ORDER BY 
                CASE WHEN created_at IS NOT NULL THEN created_at ELSE NOW() END ASC,
                id ASC
        ) as row_num
    FROM practice_questions 
    WHERE LOWER(skill) LIKE '%jest%'
)
DELETE FROM practice_questions 
WHERE id IN (
    SELECT id 
    FROM duplicates_to_remove 
    WHERE row_num > 1
);

-- Step 5: Fix skill name consistency
UPDATE practice_questions 
SET skill = 'Jest'
WHERE LOWER(skill) LIKE '%jest%' 
AND skill != 'Jest';

-- Step 6: Fix level name consistency  
UPDATE practice_questions 
SET level = CASE 
    WHEN LOWER(level) IN ('basic', 'beginner', 'easy') THEN 'Beginner'
    WHEN LOWER(level) IN ('intermediate', 'medium') THEN 'Intermediate'
    WHEN LOWER(level) IN ('advanced', 'hard') THEN 'Advanced'
    ELSE level
END
WHERE LOWER(skill) = 'jest';

-- Step 7: Show final state
SELECT 'AFTER CLEANUP - Jest Questions Count' as status;
SELECT 
    skill,
    level,
    COUNT(*) as count
FROM practice_questions 
WHERE LOWER(skill) = 'jest'
GROUP BY skill, level
ORDER BY 
    CASE level 
        WHEN 'Beginner' THEN 1 
        WHEN 'Intermediate' THEN 2 
        WHEN 'Advanced' THEN 3 
        ELSE 4 
    END;

-- Step 8: Verify no duplicates remain
SELECT 'DUPLICATE CHECK - Should be empty' as status;
SELECT 
    skill,
    level,
    question_text,
    COUNT(*) as count
FROM practice_questions 
WHERE LOWER(skill) = 'jest'
GROUP BY skill, level, question_text
HAVING COUNT(*) > 1;

-- Step 9: Check for data quality issues
SELECT 'DATA QUALITY CHECK' as status;
SELECT 
    'Missing question_text' as issue,
    COUNT(*) as count
FROM practice_questions 
WHERE LOWER(skill) = 'jest' 
AND (question_text IS NULL OR TRIM(question_text) = '')

UNION ALL

SELECT 
    'Missing correct_answer' as issue,
    COUNT(*) as count
FROM practice_questions 
WHERE LOWER(skill) = 'jest' 
AND (correct_answer IS NULL OR TRIM(correct_answer) = '')

UNION ALL

SELECT 
    'Invalid correct_answer' as issue,
    COUNT(*) as count
FROM practice_questions 
WHERE LOWER(skill) = 'jest' 
AND correct_answer NOT IN ('A', 'B', 'C', 'D')

UNION ALL

SELECT 
    'Missing options' as issue,
    COUNT(*) as count
FROM practice_questions 
WHERE LOWER(skill) = 'jest' 
AND (
    option_a IS NULL OR TRIM(option_a) = '' OR
    option_b IS NULL OR TRIM(option_b) = '' OR
    option_c IS NULL OR TRIM(option_c) = '' OR
    option_d IS NULL OR TRIM(option_d) = ''
);

-- Step 10: Final summary
SELECT 'FINAL SUMMARY' as status;
SELECT 
    COUNT(*) as total_jest_questions,
    COUNT(DISTINCT question_text) as unique_questions,
    COUNT(CASE WHEN level = 'Beginner' THEN 1 END) as beginner_count,
    COUNT(CASE WHEN level = 'Intermediate' THEN 1 END) as intermediate_count,
    COUNT(CASE WHEN level = 'Advanced' THEN 1 END) as advanced_count
FROM practice_questions 
WHERE LOWER(skill) = 'jest';