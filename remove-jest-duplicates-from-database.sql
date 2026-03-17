-- Remove Jest duplicates from database
-- This script identifies and removes duplicate Jest questions

-- Step 1: Check current Jest questions count
SELECT 
    skill,
    level,
    COUNT(*) as question_count
FROM practice_questions 
WHERE LOWER(skill) LIKE '%jest%'
GROUP BY skill, level
ORDER BY skill, level;

-- Step 2: Find duplicate Jest questions (same skill + level + question_text)
WITH jest_duplicates AS (
    SELECT 
        id,
        skill,
        level,
        question_text,
        ROW_NUMBER() OVER (
            PARTITION BY 
                LOWER(TRIM(skill)), 
                LOWER(TRIM(level)), 
                LOWER(TRIM(question_text))
            ORDER BY created_at ASC
        ) as row_num
    FROM practice_questions 
    WHERE LOWER(skill) LIKE '%jest%'
)
SELECT 
    skill,
    level,
    COUNT(*) as duplicate_count,
    STRING_AGG(id::text, ', ') as duplicate_ids
FROM jest_duplicates 
WHERE row_num > 1
GROUP BY skill, level
ORDER BY duplicate_count DESC;

-- Step 3: Remove duplicates (keep the oldest one)
WITH jest_duplicates AS (
    SELECT 
        id,
        ROW_NUMBER() OVER (
            PARTITION BY 
                LOWER(TRIM(skill)), 
                LOWER(TRIM(level)), 
                LOWER(TRIM(question_text))
            ORDER BY created_at ASC
        ) as row_num
    FROM practice_questions 
    WHERE LOWER(skill) LIKE '%jest%'
)
DELETE FROM practice_questions 
WHERE id IN (
    SELECT id 
    FROM jest_duplicates 
    WHERE row_num > 1
);

-- Step 4: Verify cleanup
SELECT 
    skill,
    level,
    COUNT(*) as final_count
FROM practice_questions 
WHERE LOWER(skill) LIKE '%jest%'
GROUP BY skill, level
ORDER BY skill, level;

-- Step 5: Check for any remaining issues
SELECT 
    skill,
    level,
    question_text,
    COUNT(*) as count
FROM practice_questions 
WHERE LOWER(skill) LIKE '%jest%'
GROUP BY skill, level, question_text
HAVING COUNT(*) > 1
ORDER BY count DESC;