-- STEP 3: Create RLS Policies for CRI Tables
-- Run this after Step 2 completes successfully

-- Enable RLS on all CRI tables
ALTER TABLE user_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_cri_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE cri_calculation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_configurations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies first to avoid conflicts
DROP POLICY IF EXISTS "Users can view own assessments" ON user_assessments;
DROP POLICY IF EXISTS "Users can insert own assessments" ON user_assessments;
DROP POLICY IF EXISTS "Users can view own CRI metrics" ON user_cri_metrics;
DROP POLICY IF EXISTS "Service can manage CRI metrics" ON user_cri_metrics;
DROP POLICY IF EXISTS "Users can view own CRI history" ON cri_calculation_history;
DROP POLICY IF EXISTS "Authenticated users can view assessment configs" ON assessment_configurations;
DROP POLICY IF EXISTS "Authenticated users can view all assessments for admin" ON user_assessments;
DROP POLICY IF EXISTS "Authenticated users can view all CRI metrics for admin" ON user_cri_metrics;
DROP POLICY IF EXISTS "Authenticated users can view all CRI history for admin" ON cri_calculation_history;

-- Create RLS policies for user_assessments
CREATE POLICY "Users can view own assessments" ON user_assessments
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessments" ON user_assessments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can view all assessments for admin" ON user_assessments
    FOR SELECT USING (auth.role() = 'authenticated');

-- Create RLS policies for user_cri_metrics
CREATE POLICY "Users can view own CRI metrics" ON user_cri_metrics
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Service can manage CRI metrics" ON user_cri_metrics
    FOR ALL USING (true);

CREATE POLICY "Authenticated users can view all CRI metrics for admin" ON user_cri_metrics
    FOR SELECT USING (auth.role() = 'authenticated');

-- Create RLS policies for cri_calculation_history
CREATE POLICY "Users can view own CRI history" ON cri_calculation_history
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can view all CRI history for admin" ON cri_calculation_history
    FOR SELECT USING (auth.role() = 'authenticated');

-- Create RLS policies for assessment_configurations
CREATE POLICY "Authenticated users can view assessment configs" ON assessment_configurations
    FOR SELECT USING (auth.role() = 'authenticated');

-- Success message
SELECT 'Step 3 Complete: RLS policies created successfully!' as status;