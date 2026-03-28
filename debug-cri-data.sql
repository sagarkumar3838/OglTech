-- DEBUG: See what data the CRI system is using for calculation
-- Replace 'your-user-id' with an actual user ID from your database

-- 1. Check user's question performance by skill
SELECT 
    pq.skill_name,
    pq.level,
    COUNT(*) as questions_attempted,
    SUM(CASE WHEN up.is_correct THEN 1 ELSE 0 END) as correct_answers,
    ROUND(AVG(CASE WHEN up.is_correct THEN 1.0 ELSE 0.0 END) * 100, 2) as accuracy_percent
FROM user_progress up
JOIN practice_questions pq ON up.question_id = pq.id
WHERE up.user_id = 'your-user-id'  -- REPLACE WITH ACTUAL USER ID
GROUP BY pq.skill_name, pq.level
ORDER BY pq.skill_name, pq.level;

-- 2. Check overall user performance (what CRI currently uses)
SELECT 
    COUNT(*) as total_questions_attempted,
    SUM(CASE WHEN up.is_correct THEN 1 ELSE 0 END) as total_correct_answers,
    ROUND(AVG(CASE WHEN up.is_correct THEN 1.0 ELSE 0.0 END) * 100, 2) as overall_accuracy_percent
FROM user_progress up
JOIN practice_questions pq ON up.question_id = pq.id
WHERE up.user_id = 'your-user-id';  -- REPLACE WITH ACTUAL USER ID

-- 3. See current CRI dimension configuration
SELECT 
    dimension_name,
    weight,
    ROUND(weight * 100, 1) as weight_percentage,
    description
FROM cri_config 
ORDER BY weight DESC;

-- 4. Test CRI calculation for a user
SELECT * FROM calculate_user_cri('your-user-id');  -- REPLACE WITH ACTUAL USER ID

-- 5. Check if user has any CRI calculations stored
SELECT 
    raw_cri,
    balanced_cri,
    final_cri,
    confidence_percentage,
    assessment_integrity,
    created_at
FROM cri_calculations 
WHERE user_id = 'your-user-id'  -- REPLACE WITH ACTUAL USER ID
ORDER BY created_at DESC;

-- 6. Get a sample user ID to test with
SELECT DISTINCT user_id 
FROM user_progress 
LIMIT 5;