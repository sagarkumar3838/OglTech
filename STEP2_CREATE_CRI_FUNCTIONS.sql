-- STEP 2: Create CRI Functions and Triggers
-- Run this after Step 1 completes successfully

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_user_assessments_updated_at ON user_assessments;
CREATE TRIGGER update_user_assessments_updated_at 
    BEFORE UPDATE ON user_assessments 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_cri_metrics_updated_at ON user_cri_metrics;
CREATE TRIGGER update_user_cri_metrics_updated_at 
    BEFORE UPDATE ON user_cri_metrics 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_assessment_configurations_updated_at ON assessment_configurations;
CREATE TRIGGER update_assessment_configurations_updated_at 
    BEFORE UPDATE ON assessment_configurations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create CRI history entry when metrics are updated
CREATE OR REPLACE FUNCTION create_cri_history_entry()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO cri_calculation_history (
        user_id, 
        raw_score, 
        balance_factor, 
        reliability_score, 
        final_cri, 
        confidence, 
        assessment_integrity,
        assessment_count,
        trigger_reason
    )
    SELECT 
        NEW.user_id,
        NEW.raw_score,
        NEW.balance_factor,
        NEW.reliability_score,
        NEW.final_cri,
        NEW.confidence,
        NEW.assessment_integrity,
        (SELECT COUNT(*) FROM user_assessments WHERE user_id = NEW.user_id),
        CASE 
            WHEN TG_OP = 'INSERT' THEN 'initial_calculation'
            ELSE 'recalculation'
        END;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for CRI history
DROP TRIGGER IF EXISTS create_cri_history_on_metrics_change ON user_cri_metrics;
CREATE TRIGGER create_cri_history_on_metrics_change
    AFTER INSERT OR UPDATE ON user_cri_metrics
    FOR EACH ROW EXECUTE FUNCTION create_cri_history_entry();

-- Function to add sample CRI data for a real user
CREATE OR REPLACE FUNCTION add_sample_cri_data_for_user(target_user_id UUID)
RETURNS TEXT AS $$
BEGIN
    -- Check if user exists in auth.users
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = target_user_id) THEN
        RETURN 'Error: User ID does not exist in auth.users table';
    END IF;
    
    -- Insert sample assessments
    INSERT INTO user_assessments (user_id, assessment_type, skill, level, score, total_questions, correct_answers, time_spent, skill_breakdown) VALUES
    -- Sample MCQ assessment
    (target_user_id, 'mcq', 'JavaScript', 'intermediate', 85, 25, 21, 35, 
     '{"problemSolving": 88, "appliedExecution": 82, "communication": 85, "learningAgility": 86, "attentionToDetail": 80, "aiCollaboration": 78}'),
    
    -- Sample Coding assessment
    (target_user_id, 'coding', 'JavaScript', 'intermediate', 72, 4, 3, 110, 
     '{"problemSolving": 85, "appliedExecution": 78, "communication": 65, "learningAgility": 75, "attentionToDetail": 82, "aiCollaboration": 70}'),
    
    -- Sample Scenario assessment
    (target_user_id, 'scenario', 'System Design', 'intermediate', 78, 3, 3, 85, 
     '{"problemSolving": 82, "appliedExecution": 75, "communication": 88, "learningAgility": 80, "attentionToDetail": 76, "aiCollaboration": 68}');
    
    -- Calculate and insert CRI metrics
    INSERT INTO user_cri_metrics (user_id, raw_score, balance_factor, reliability_score, final_cri, confidence, assessment_integrity) VALUES
    (target_user_id, 78.5, 0.92, 0.88, 63.7, 88, 81)
    ON CONFLICT (user_id) DO UPDATE SET
        raw_score = EXCLUDED.raw_score,
        balance_factor = EXCLUDED.balance_factor,
        reliability_score = EXCLUDED.reliability_score,
        final_cri = EXCLUDED.final_cri,
        confidence = EXCLUDED.confidence,
        assessment_integrity = EXCLUDED.assessment_integrity,
        last_calculated = NOW();
    
    RETURN 'Sample CRI data added successfully for user: ' || target_user_id;
END;
$$ LANGUAGE plpgsql;

-- Success message
SELECT 'Step 2 Complete: CRI functions and triggers created successfully!' as status;