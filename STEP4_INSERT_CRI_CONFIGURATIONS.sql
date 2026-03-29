-- STEP 4: Insert Assessment Configurations
-- Run this after Step 3 completes successfully

-- Insert sample assessment configurations (no user data dependencies)
INSERT INTO assessment_configurations (assessment_type, skill, level, total_questions, time_limit, skill_weights) VALUES
-- MCQ Assessments
('mcq', 'JavaScript', 'beginner', 20, 30, '{"problemSolving": 0.3, "appliedExecution": 0.2, "communication": 0.1, "learningAgility": 0.2, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'JavaScript', 'intermediate', 25, 40, '{"problemSolving": 0.3, "appliedExecution": 0.25, "communication": 0.1, "learningAgility": 0.15, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'JavaScript', 'advanced', 30, 50, '{"problemSolving": 0.35, "appliedExecution": 0.25, "communication": 0.1, "learningAgility": 0.1, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'React', 'beginner', 20, 30, '{"problemSolving": 0.3, "appliedExecution": 0.2, "communication": 0.1, "learningAgility": 0.2, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'React', 'intermediate', 25, 40, '{"problemSolving": 0.3, "appliedExecution": 0.25, "communication": 0.1, "learningAgility": 0.15, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'React', 'advanced', 30, 50, '{"problemSolving": 0.35, "appliedExecution": 0.25, "communication": 0.1, "learningAgility": 0.1, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'Python', 'beginner', 20, 30, '{"problemSolving": 0.3, "appliedExecution": 0.2, "communication": 0.1, "learningAgility": 0.2, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'Python', 'intermediate', 25, 40, '{"problemSolving": 0.3, "appliedExecution": 0.25, "communication": 0.1, "learningAgility": 0.15, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),
('mcq', 'Python', 'advanced', 30, 50, '{"problemSolving": 0.35, "appliedExecution": 0.25, "communication": 0.1, "learningAgility": 0.1, "attentionToDetail": 0.1, "aiCollaboration": 0.1}'),

-- Coding Assessments
('coding', 'JavaScript', 'beginner', 3, 90, '{"problemSolving": 0.4, "appliedExecution": 0.35, "communication": 0.05, "learningAgility": 0.1, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('coding', 'JavaScript', 'intermediate', 4, 120, '{"problemSolving": 0.4, "appliedExecution": 0.4, "communication": 0.05, "learningAgility": 0.05, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('coding', 'JavaScript', 'advanced', 5, 150, '{"problemSolving": 0.45, "appliedExecution": 0.4, "communication": 0.05, "learningAgility": 0.05, "attentionToDetail": 0.025, "aiCollaboration": 0.025}'),
('coding', 'React', 'beginner', 3, 90, '{"problemSolving": 0.4, "appliedExecution": 0.35, "communication": 0.05, "learningAgility": 0.1, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('coding', 'React', 'intermediate', 4, 120, '{"problemSolving": 0.4, "appliedExecution": 0.4, "communication": 0.05, "learningAgility": 0.05, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('coding', 'React', 'advanced', 5, 150, '{"problemSolving": 0.45, "appliedExecution": 0.4, "communication": 0.05, "learningAgility": 0.05, "attentionToDetail": 0.025, "aiCollaboration": 0.025}'),
('coding', 'Python', 'beginner', 3, 90, '{"problemSolving": 0.4, "appliedExecution": 0.35, "communication": 0.05, "learningAgility": 0.1, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('coding', 'Python', 'intermediate', 4, 120, '{"problemSolving": 0.4, "appliedExecution": 0.4, "communication": 0.05, "learningAgility": 0.05, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('coding', 'Python', 'advanced', 5, 150, '{"problemSolving": 0.45, "appliedExecution": 0.4, "communication": 0.05, "learningAgility": 0.05, "attentionToDetail": 0.025, "aiCollaboration": 0.025}'),

-- Scenario Assessments
('scenario', 'System Design', 'intermediate', 3, 60, '{"problemSolving": 0.35, "appliedExecution": 0.2, "communication": 0.25, "learningAgility": 0.1, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('scenario', 'System Design', 'advanced', 4, 90, '{"problemSolving": 0.4, "appliedExecution": 0.2, "communication": 0.25, "learningAgility": 0.05, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('scenario', 'Team Leadership', 'intermediate', 2, 45, '{"problemSolving": 0.2, "appliedExecution": 0.15, "communication": 0.4, "learningAgility": 0.15, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('scenario', 'Team Leadership', 'advanced', 3, 60, '{"problemSolving": 0.25, "appliedExecution": 0.15, "communication": 0.4, "learningAgility": 0.1, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('scenario', 'Project Management', 'intermediate', 3, 60, '{"problemSolving": 0.25, "appliedExecution": 0.2, "communication": 0.3, "learningAgility": 0.15, "attentionToDetail": 0.05, "aiCollaboration": 0.05}'),
('scenario', 'Project Management', 'advanced', 4, 75, '{"problemSolving": 0.3, "appliedExecution": 0.2, "communication": 0.3, "learningAgility": 0.1, "attentionToDetail": 0.05, "aiCollaboration": 0.05}')
ON CONFLICT DO NOTHING;

-- Success message
SELECT 'Step 4 Complete: Assessment configurations inserted successfully!' as status;