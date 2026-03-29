-- STEP 5: Create CRI Admin Dashboard View
-- Run this after Step 4 completes successfully

-- Create admin dashboard view that works with existing structure
CREATE OR REPLACE VIEW admin_cri_dashboard AS
SELECT 
    ucm.user_id,
    COALESCE(up.full_name, au.email, 'Unknown User') as full_name,
    COALESCE(up.email, au.email, 'No Email') as email,
    COALESCE(up.career_goal, 'Not Set') as career_goal,
    ucm.final_cri,
    ucm.confidence,
    ucm.assessment_integrity,
    ucm.raw_score,
    ucm.balance_factor,
    ucm.reliability_score,
    ucm.last_calculated,
    (SELECT COUNT(*) FROM user_assessments ua WHERE ua.user_id = ucm.user_id) as total_assessments,
    (SELECT COUNT(DISTINCT assessment_type) FROM user_assessments ua WHERE ua.user_id = ucm.user_id) as assessment_types_completed,
    (SELECT AVG(score) FROM user_assessments ua WHERE ua.user_id = ucm.user_id AND assessment_type = 'mcq') as avg_mcq_score,
    (SELECT AVG(score) FROM user_assessments ua WHERE ua.user_id = ucm.user_id AND assessment_type = 'coding') as avg_coding_score,
    (SELECT AVG(score) FROM user_assessments ua WHERE ua.user_id = ucm.user_id AND assessment_type = 'scenario') as avg_scenario_score
FROM user_cri_metrics ucm
LEFT JOIN user_profiles up ON ucm.user_id = up.user_id
LEFT JOIN auth.users au ON ucm.user_id = au.id
ORDER BY ucm.final_cri DESC;

-- Grant permissions on all CRI tables and views
GRANT SELECT ON admin_cri_dashboard TO authenticated;
GRANT ALL ON user_assessments TO authenticated;
GRANT ALL ON user_cri_metrics TO authenticated;
GRANT SELECT ON cri_calculation_history TO authenticated;
GRANT SELECT ON assessment_configurations TO authenticated;

-- Success message
SELECT 'Step 5 Complete: CRI admin dashboard view created successfully!' as status;