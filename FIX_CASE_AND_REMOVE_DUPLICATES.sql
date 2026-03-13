-- ============================================
-- FIX CASE SENSITIVITY AND REMOVE DUPLICATES
-- ============================================
-- This script safely merges skills and removes duplicates

-- Step 1: Find and remove duplicate questions BEFORE merging
-- Keep the oldest question (lowest ID) for each duplicate
DELETE FROM practice_questions a
USING practice_questions b
WHERE a.id > b.id
  AND LOWER(a.skill) = LOWER(b.skill)
  AND a.level = b.level
  AND a.question_text = b.question_text;

-- Step 2: Now safely standardize all skill names
UPDATE practice_questions SET skill = 'Angular' WHERE LOWER(skill) = 'angular';
UPDATE practice_questions SET skill = 'Ansible' WHERE LOWER(skill) = 'ansible';
UPDATE practice_questions SET skill = 'AWS' WHERE LOWER(skill) = 'aws';
UPDATE practice_questions SET skill = 'Azure' WHERE LOWER(skill) = 'azure';
UPDATE practice_questions SET skill = 'C++' WHERE LOWER(skill) = 'c++';
UPDATE practice_questions SET skill = 'C#' WHERE LOWER(skill) = 'c#' OR LOWER(skill) = 'csharp';
UPDATE practice_questions SET skill = 'CSS' WHERE LOWER(skill) = 'css';
UPDATE practice_questions SET skill = 'Cypress' WHERE LOWER(skill) = 'cypress';
UPDATE practice_questions SET skill = 'DevTools' WHERE LOWER(skill) = 'devtools';
UPDATE practice_questions SET skill = 'Docker' WHERE LOWER(skill) = 'docker';
UPDATE practice_questions SET skill = 'Flutter' WHERE LOWER(skill) = 'flutter';
UPDATE practice_questions SET skill = 'GCP' WHERE LOWER(skill) = 'gcp';
UPDATE practice_questions SET skill = 'Git' WHERE LOWER(skill) = 'git';
UPDATE practice_questions SET skill = 'GLSL' WHERE LOWER(skill) = 'glsl';
UPDATE practice_questions SET skill = 'Go' WHERE LOWER(skill) = 'go';
UPDATE practice_questions SET skill = 'HTML' WHERE LOWER(skill) = 'html';
UPDATE practice_questions SET skill = 'Java' WHERE LOWER(skill) = 'java';
UPDATE practice_questions SET skill = 'JavaScript' WHERE LOWER(skill) = 'javascript';
UPDATE practice_questions SET skill = 'Jest' WHERE LOWER(skill) = 'jest';
UPDATE practice_questions SET skill = 'Kotlin' WHERE LOWER(skill) = 'kotlin';
UPDATE practice_questions SET skill = 'Kubernetes' WHERE LOWER(skill) = 'kubernetes';
UPDATE practice_questions SET skill = 'Linux' WHERE LOWER(skill) = 'linux';
UPDATE practice_questions SET skill = 'MongoDB' WHERE LOWER(skill) = 'mongodb';
UPDATE practice_questions SET skill = 'Node.js' WHERE LOWER(skill) = 'nodejs' OR LOWER(skill) = 'node.js';
UPDATE practice_questions SET skill = 'OpenGL' WHERE LOWER(skill) = 'opengl';
UPDATE practice_questions SET skill = 'Oracle' WHERE LOWER(skill) = 'oracle';
UPDATE practice_questions SET skill = 'PHP' WHERE LOWER(skill) = 'php';
UPDATE practice_questions SET skill = 'PostgreSQL' WHERE LOWER(skill) = 'postgresql';
UPDATE practice_questions SET skill = 'Python' WHERE LOWER(skill) = 'python';
UPDATE practice_questions SET skill = 'React' WHERE LOWER(skill) = 'react';
UPDATE practice_questions SET skill = 'React Native' WHERE LOWER(skill) = 'reactnative' OR LOWER(skill) = 'react native';
UPDATE practice_questions SET skill = 'Redis' WHERE LOWER(skill) = 'redis';
UPDATE practice_questions SET skill = 'Ruby' WHERE LOWER(skill) = 'ruby';
UPDATE practice_questions SET skill = 'Rust' WHERE LOWER(skill) = 'rust';
UPDATE practice_questions SET skill = 'Selenium' WHERE LOWER(skill) = 'selenium';
UPDATE practice_questions SET skill = 'SQL' WHERE LOWER(skill) = 'sql';
UPDATE practice_questions SET skill = 'Swift' WHERE LOWER(skill) = 'swift';
UPDATE practice_questions SET skill = 'Terraform' WHERE LOWER(skill) = 'terraform';
UPDATE practice_questions SET skill = 'TypeScript' WHERE LOWER(skill) = 'typescript';
UPDATE practice_questions SET skill = 'Unity' WHERE LOWER(skill) = 'unity';
UPDATE practice_questions SET skill = 'Unreal' WHERE LOWER(skill) = 'unreal';
UPDATE practice_questions SET skill = 'Vue' WHERE LOWER(skill) = 'vue';
UPDATE practice_questions SET skill = 'Webpack' WHERE LOWER(skill) = 'webpack';
UPDATE practice_questions SET skill = 'VS Code' WHERE LOWER(skill) = 'vscode' OR LOWER(skill) = 'vs code';

-- Step 3: Show final summary
SELECT 
    skill,
    COUNT(*) as total,
    COUNT(*) FILTER (WHERE level = 'beginner') as beginner,
    COUNT(*) FILTER (WHERE level = 'intermediate') as intermediate,
    COUNT(*) FILTER (WHERE level = 'advanced') as advanced
FROM practice_questions
GROUP BY skill
ORDER BY skill;

-- Success message
DO $$
DECLARE
    total_skills INTEGER;
    total_questions INTEGER;
    duplicates_removed INTEGER;
BEGIN
    SELECT COUNT(DISTINCT skill) INTO total_skills FROM practice_questions;
    SELECT COUNT(*) INTO total_questions FROM practice_questions;
    
    -- Get count of removed duplicates from the transaction
    GET DIAGNOSTICS duplicates_removed = ROW_COUNT;
    
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ SKILLS STANDARDIZED & DUPLICATES REMOVED!';
    RAISE NOTICE '========================================';
    RAISE NOTICE '';
    RAISE NOTICE 'Summary:';
    RAISE NOTICE '  - Total Skills: %', total_skills;
    RAISE NOTICE '  - Total Questions: %', total_questions;
    RAISE NOTICE '  - Duplicates Removed: Check the DELETE output above';
    RAISE NOTICE '';
    RAISE NOTICE 'All skill names now use consistent capitalization.';
    RAISE NOTICE 'Duplicate questions have been removed.';
    RAISE NOTICE '';
END $$;
