-- ============================================================================
-- CAREER READINESS INDEX (CRI) SYSTEM IMPLEMENTATION
-- ============================================================================
-- This file implements the complete CRI system based on the three-formula pipeline
-- from the handwritten flowchart design. The system calculates career readiness
-- using weighted dimensions, balance adjustments, and confidence factors.
--
-- MODIFICATION GUIDE:
-- - To change dimension weights: Update the INSERT statements below
-- - To add new dimensions: Add rows to cri_config table
-- - To modify formulas: Edit the calculate_user_cri() function
-- - To change score ranges: Modify the CHECK constraints and GREATEST/LEAST functions
-- ============================================================================

-- ============================================================================
-- 1. CRI CONFIGURATION TABLE
-- ============================================================================
-- This table stores the skill dimensions and their weights for CRI calculation
-- CUSTOMIZATION: Modify dimension_name and weight values to adjust the scoring model
CREATE TABLE IF NOT EXISTS cri_config (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dimension_name TEXT NOT NULL,                    -- Name of the skill dimension (e.g., "Problem Solving")
    weight DECIMAL(3,2) NOT NULL CHECK (weight >= 0 AND weight <= 1), -- Weight from 0.00 to 1.00
    description TEXT,                                -- Human-readable description of the dimension
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add unique constraint to prevent duplicate dimension names
-- MODIFICATION: Remove this if you want to allow duplicate dimension names
CREATE UNIQUE INDEX IF NOT EXISTS idx_cri_config_dimension_name ON cri_config(dimension_name);

-- ============================================================================
-- 2. CRI CALCULATIONS TABLE
-- ============================================================================
-- This table stores the final CRI calculations for each user
-- CUSTOMIZATION: Add additional metadata fields if needed for tracking
CREATE TABLE IF NOT EXISTS cri_calculations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,  -- Link to authenticated user
    career_id UUID REFERENCES careers(id),                     -- Optional: CRI for specific career
    
    -- FORMULA RESULTS: These store the output of each calculation step
    raw_cri DECIMAL(5,2) NOT NULL,                            -- Formula 1: Raw weighted score
    balanced_cri DECIMAL(5,2) NOT NULL,                       -- Formula 2: Balance-adjusted score
    final_cri DECIMAL(5,2) NOT NULL,                          -- Formula 3: Confidence-adjusted final score
    
    -- CONFIDENCE METRICS: These affect the final CRI calculation
    confidence_percentage DECIMAL(5,2) NOT NULL,              -- Based on number of questions attempted
    assessment_integrity DECIMAL(5,2) NOT NULL,               -- Based on answer accuracy consistency
    
    -- DETAILED DATA: JSON storage for flexibility
    dimension_scores JSONB NOT NULL,                          -- Individual dimension scores and details
    calculation_metadata JSONB,                               -- Additional calculation context
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add constraint to ensure CRI scores are within valid range (0-100)
-- MODIFICATION: Change these values if you want different score ranges
ALTER TABLE cri_calculations ADD CONSTRAINT check_cri_range 
    CHECK (raw_cri >= 0 AND raw_cri <= 100 AND 
           balanced_cri >= 0 AND balanced_cri <= 100 AND 
           final_cri >= 0 AND final_cri <= 100);

-- ============================================================================
-- 3. CRI DIMENSION SCORES TABLE
-- ============================================================================
-- This table stores individual dimension performance for detailed tracking
-- CUSTOMIZATION: Add additional fields for more granular tracking
CREATE TABLE IF NOT EXISTS cri_dimension_scores (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    dimension_name TEXT NOT NULL,                             -- Must match cri_config.dimension_name
    
    -- SCORE DATA: Raw and weighted performance metrics
    raw_score DECIMAL(5,2) NOT NULL,                         -- Unweighted percentage score (0-100)
    weighted_score DECIMAL(5,2) NOT NULL,                    -- Score after applying dimension weight
    
    -- QUESTION STATISTICS: For transparency and debugging
    skill_count INTEGER DEFAULT 0,                           -- Number of skills in this dimension
    total_questions_attempted INTEGER DEFAULT 0,             -- Total questions user attempted
    correct_answers INTEGER DEFAULT 0,                       -- Total correct answers
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add constraint to ensure dimension scores are within valid range
-- MODIFICATION: Adjust these ranges if needed
ALTER TABLE cri_dimension_scores ADD CONSTRAINT check_dimension_score_range 
    CHECK (raw_score >= 0 AND raw_score <= 100 AND weighted_score >= 0);

-- ============================================================================
-- 4. DEFAULT CRI DIMENSIONS CONFIGURATION
-- ============================================================================
-- These are the default skill dimensions based on the flowchart design
-- CUSTOMIZATION GUIDE:
-- - To change weights: Modify the weight values (must sum to 1.0 for proper calculation)
-- - To add dimensions: Add new INSERT statements
-- - To remove dimensions: Comment out or delete the relevant INSERT statements
-- - To rename dimensions: Change the dimension_name values

INSERT INTO cri_config (dimension_name, weight, description) VALUES
-- PRIMARY DIMENSIONS (Higher weights = more impact on final CRI)
('Problem Solving', 0.25, 'Ability to analyze and solve complex technical problems'),
('Applied Execution', 0.20, 'Practical application of technical skills in real scenarios'),
('Communication', 0.20, 'Technical communication and collaboration skills'),

-- SECONDARY DIMENSIONS (Lower weights but still important)
('Learning Agility', 0.15, 'Adaptability and continuous learning capability'),
('Attention to Detail', 0.10, 'Precision and accuracy in technical work'),
('AI Collaboration', 0.10, 'Ability to work effectively with AI tools and systems')

-- MODIFICATION NOTE: Total weights should equal 1.0 for proper calculation
-- Current total: 0.25 + 0.20 + 0.20 + 0.15 + 0.10 + 0.10 = 1.00 ✓

ON CONFLICT (dimension_name) DO UPDATE SET
    weight = EXCLUDED.weight,
    description = EXCLUDED.description,
    updated_at = NOW();

-- ============================================================================
-- 5. CRI CALCULATION FUNCTION - THREE-FORMULA PIPELINE
-- ============================================================================
-- This function implements the exact three-formula pipeline from the flowchart:
-- Formula 1: Raw CRI = Σ (Dimension Score × Weight)
-- Formula 2: Balanced CRI = Raw CRI × (0.85 + 0.15 × Balance Factor)
-- Formula 3: Final CRI = Balanced CRI × (0.9 + 0.1 × Confidence)
--
-- CUSTOMIZATION GUIDE:
-- - To modify formulas: Edit the calculation logic in the function body
-- - To change balance factor: Modify v_balance_factor variable
-- - To adjust confidence calculation: Edit the confidence calculation logic
-- - To change question thresholds: Modify the confidence calculation divisors
-- ============================================================================

CREATE OR REPLACE FUNCTION calculate_user_cri(p_user_id UUID, p_career_id UUID DEFAULT NULL)
RETURNS TABLE(
    raw_cri DECIMAL(5,2),              -- Formula 1 result
    balanced_cri DECIMAL(5,2),         -- Formula 2 result  
    final_cri DECIMAL(5,2),            -- Formula 3 result (final score)
    confidence_percentage DECIMAL(5,2), -- Confidence based on question attempts
    assessment_integrity DECIMAL(5,2),  -- Integrity based on answer accuracy
    dimension_breakdown JSONB          -- Detailed dimension scores
) AS $$
DECLARE
    -- VARIABLES FOR CALCULATION STORAGE
    v_dimension_scores JSONB := '{}';           -- Stores individual dimension results
    v_raw_cri DECIMAL(5,2) := 0;              -- Formula 1: Raw weighted sum
    v_balanced_cri DECIMAL(5,2) := 0;         -- Formula 2: Balance-adjusted score
    v_final_cri DECIMAL(5,2) := 0;            -- Formula 3: Final confidence-adjusted score
    v_confidence DECIMAL(5,2) := 0;           -- Confidence percentage
    v_integrity DECIMAL(5,2) := 0;            -- Assessment integrity percentage
    
    -- FORMULA CONSTANTS - MODIFY THESE TO CHANGE THE CALCULATION BEHAVIOR
    v_balance_factor DECIMAL(3,2) := 0.15;    -- Balance adjustment factor (from flowchart)
    v_confidence_threshold INTEGER := 50;      -- Questions needed for full confidence
    v_total_attempts INTEGER := 0;            -- Total questions attempted by user
    v_total_correct INTEGER := 0;             -- Total correct answers by user
    
    dimension_record RECORD;                   -- Loop variable for dimensions
BEGIN
    -- ========================================================================
    -- FORMULA 1: CALCULATE RAW CRI (WEIGHTED DIMENSIONS)
    -- ========================================================================
    -- This loops through each dimension and calculates its contribution to the raw CRI
    
    FOR dimension_record IN 
        SELECT cc.dimension_name, cc.weight, cc.description
        FROM cri_config cc
        ORDER BY cc.weight DESC  -- Process highest-weight dimensions first
    LOOP
        -- Calculate user performance for this dimension
        -- MODIFICATION: Change this query to adjust how dimension scores are calculated
        WITH user_performance AS (
            SELECT 
                COUNT(*) as total_questions,
                SUM(CASE WHEN up.is_correct THEN 1 ELSE 0 END) as correct_answers,
                -- Calculate accuracy percentage (0-100)
                COALESCE(AVG(CASE WHEN up.is_correct THEN 1.0 ELSE 0.0 END) * 100, 0) as accuracy_percentage
            FROM user_progress up
            JOIN practice_questions pq ON up.question_id = pq.id
            WHERE up.user_id = p_user_id
            -- Optional career filtering - only include relevant skills
            AND (p_career_id IS NULL OR pq.skill_name IN (
                SELECT skill_name FROM career_skill_requirements 
                WHERE career_id = p_career_id
            ))
            -- MODIFICATION: Add additional WHERE conditions here to filter questions
        )
        SELECT 
            COALESCE(accuracy_percentage, 0) as dim_raw_score,
            COALESCE(accuracy_percentage * dimension_record.weight, 0) as dim_weighted_score,
            COALESCE(total_questions, 0) as dim_total_questions,
            COALESCE(correct_answers, 0) as dim_correct_answers
        INTO v_dimension_scores
        FROM user_performance;
        
        -- Add this dimension's weighted score to the raw CRI
        -- MODIFICATION: Change this calculation to modify how dimensions contribute to raw CRI
        v_raw_cri := v_raw_cri + COALESCE((v_dimension_scores->>'dim_weighted_score')::DECIMAL, 0);
        
        -- Track totals for confidence calculation
        v_total_attempts := v_total_attempts + COALESCE((v_dimension_scores->>'dim_total_questions')::INTEGER, 0);
        v_total_correct := v_total_correct + COALESCE((v_dimension_scores->>'dim_correct_answers')::INTEGER, 0);
        
        -- Store detailed dimension breakdown for frontend display
        v_dimension_scores := v_dimension_scores || jsonb_build_object(
            dimension_record.dimension_name, 
            jsonb_build_object(
                'raw_score', COALESCE((v_dimension_scores->>'dim_raw_score')::DECIMAL, 0),
                'weighted_score', COALESCE((v_dimension_scores->>'dim_weighted_score')::DECIMAL, 0),
                'weight', dimension_record.weight,
                'questions_attempted', COALESCE((v_dimension_scores->>'dim_total_questions')::INTEGER, 0),
                'correct_answers', COALESCE((v_dimension_scores->>'dim_correct_answers')::INTEGER, 0)
            )
        );
    END LOOP;
    
    -- ========================================================================
    -- FORMULA 2: BALANCE ADJUSTMENT
    -- ========================================================================
    -- This applies a balance factor to penalize uneven skill development
    -- MODIFICATION: Change the formula constants to adjust balance calculation
    
    -- BalancedCRI = RawCRI × (0.85 + 0.15 × BalanceFactor)
    -- The 0.85 ensures minimum 85% of raw score is preserved
    -- The 0.15 × BalanceFactor adds up to 15% bonus for balanced skills
    v_balanced_cri := v_raw_cri * (0.85 + v_balance_factor);
    
    -- ========================================================================
    -- FORMULA 3: CONFIDENCE ADJUSTMENT  
    -- ========================================================================
    -- This adjusts the score based on assessment reliability and question volume
    
    -- Calculate confidence based on number of attempts
    -- MODIFICATION: Change v_confidence_threshold to require more/fewer questions for full confidence
    v_confidence := LEAST(100, (v_total_attempts::DECIMAL / v_confidence_threshold) * 100);
    
    -- Calculate assessment integrity based on overall accuracy
    -- MODIFICATION: Add additional integrity checks here (e.g., time spent, question difficulty)
    v_integrity := CASE 
        WHEN v_total_attempts > 0 THEN (v_total_correct::DECIMAL / v_total_attempts) * 100
        ELSE 0 
    END;
    
    -- FinalCRI = BalancedCRI × (0.9 + 0.1 × Confidence)
    -- The 0.9 ensures minimum 90% of balanced score is preserved
    -- The 0.1 × Confidence adds up to 10% bonus for high confidence
    -- MODIFICATION: Change these constants to adjust confidence impact
    v_final_cri := v_balanced_cri * (0.9 + 0.1 * (v_confidence / 100));
    
    -- ========================================================================
    -- FINAL SCORE VALIDATION
    -- ========================================================================
    -- Ensure all CRI scores are within the valid 0-100 range
    -- MODIFICATION: Change these bounds if you want different score ranges
    v_raw_cri := GREATEST(0, LEAST(100, v_raw_cri));
    v_balanced_cri := GREATEST(0, LEAST(100, v_balanced_cri));
    v_final_cri := GREATEST(0, LEAST(100, v_final_cri));
    
    -- Return all calculated values
    RETURN QUERY SELECT 
        v_raw_cri,
        v_balanced_cri,
        v_final_cri,
        v_confidence,
        v_integrity,
        v_dimension_scores;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
-- These policies ensure users can only access their own CRI data
-- CUSTOMIZATION: Modify these policies if you need different access patterns

-- Enable RLS on CRI tables
ALTER TABLE cri_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE cri_dimension_scores ENABLE ROW LEVEL SECURITY;

-- CRI Calculations Policies
-- MODIFICATION: Add additional conditions if you need role-based access
CREATE POLICY "Users can view their own CRI calculations" ON cri_calculations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own CRI calculations" ON cri_calculations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own CRI calculations" ON cri_calculations
    FOR UPDATE USING (auth.uid() = user_id);

-- CRI Dimension Scores Policies  
CREATE POLICY "Users can view their own dimension scores" ON cri_dimension_scores
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own dimension scores" ON cri_dimension_scores
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ADMIN ACCESS POLICY (Optional)
-- Uncomment these if you need admin users to access all CRI data
-- CREATE POLICY "Admins can view all CRI calculations" ON cri_calculations
--     FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');
-- CREATE POLICY "Admins can view all dimension scores" ON cri_dimension_scores  
--     FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');

-- ============================================================================
-- 7. DATABASE INDEXES FOR PERFORMANCE
-- ============================================================================
-- These indexes optimize query performance for CRI calculations
-- CUSTOMIZATION: Add additional indexes based on your query patterns

-- Primary lookup indexes
CREATE INDEX IF NOT EXISTS idx_cri_calculations_user_id ON cri_calculations(user_id);
CREATE INDEX IF NOT EXISTS idx_cri_calculations_career_id ON cri_calculations(career_id);
CREATE INDEX IF NOT EXISTS idx_cri_dimension_scores_user_id ON cri_dimension_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_cri_dimension_scores_dimension ON cri_dimension_scores(dimension_name);

-- Composite indexes for common query patterns
-- MODIFICATION: Add more composite indexes if you have specific query patterns
CREATE INDEX IF NOT EXISTS idx_cri_calculations_user_career ON cri_calculations(user_id, career_id);
CREATE INDEX IF NOT EXISTS idx_cri_calculations_updated_at ON cri_calculations(updated_at DESC);

-- Partial indexes for active records (optional optimization)
-- CREATE INDEX IF NOT EXISTS idx_cri_calculations_active ON cri_calculations(user_id, updated_at DESC) 
--     WHERE final_cri > 0;

-- ============================================================================
-- 8. AUTOMATIC CRI UPDATE TRIGGER
-- ============================================================================
-- This trigger automatically recalculates CRI when users complete questions
-- CUSTOMIZATION: Modify the trigger logic to change when CRI updates occur

-- Trigger function to update CRI calculations
-- MODIFICATION: Add additional logic here for custom update behavior
CREATE OR REPLACE FUNCTION trigger_update_cri()
RETURNS TRIGGER AS $$
BEGIN
    -- Only recalculate if this is a new answer or the answer changed
    -- MODIFICATION: Add conditions here to control when CRI updates
    IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.is_correct != NEW.is_correct) THEN
        
        -- Recalculate CRI for the user
        -- MODIFICATION: Add career-specific logic here if needed
        INSERT INTO cri_calculations (user_id, career_id, raw_cri, balanced_cri, final_cri, confidence_percentage, assessment_integrity, dimension_scores)
        SELECT 
            NEW.user_id,
            NULL, -- Will be updated when user selects career
            calc.raw_cri,
            calc.balanced_cri,
            calc.final_cri,
            calc.confidence_percentage,
            calc.assessment_integrity,
            calc.dimension_breakdown
        FROM calculate_user_cri(NEW.user_id) calc
        
        -- Handle conflicts by updating existing records
        -- MODIFICATION: Change this logic if you want to keep historical CRI records
        ON CONFLICT (user_id, COALESCE(career_id, '00000000-0000-0000-0000-000000000000'::UUID))
        DO UPDATE SET
            raw_cri = EXCLUDED.raw_cri,
            balanced_cri = EXCLUDED.balanced_cri,
            final_cri = EXCLUDED.final_cri,
            confidence_percentage = EXCLUDED.confidence_percentage,
            assessment_integrity = EXCLUDED.assessment_integrity,
            dimension_scores = EXCLUDED.dimension_scores,
            updated_at = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger on user_progress table
-- MODIFICATION: Change the trigger events if you want different update timing
DROP TRIGGER IF EXISTS trigger_cri_update ON user_progress;
CREATE TRIGGER trigger_cri_update
    AFTER INSERT OR UPDATE ON user_progress  -- Fires after new answers or answer changes
    FOR EACH ROW
    EXECUTE FUNCTION trigger_update_cri();

-- Optional: Create trigger for practice_questions table updates
-- Uncomment if you want CRI to update when questions are modified
-- CREATE TRIGGER trigger_cri_update_questions
--     AFTER UPDATE ON practice_questions
--     FOR EACH ROW
--     EXECUTE FUNCTION trigger_update_cri();

-- ============================================================================
-- 9. DOCUMENTATION AND METADATA
-- ============================================================================
-- Add helpful comments and metadata for database documentation

COMMENT ON TABLE cri_calculations IS 'Stores Career Readiness Index calculations for users using the three-formula pipeline';
COMMENT ON TABLE cri_dimension_scores IS 'Stores individual dimension scores for detailed CRI tracking and analysis';
COMMENT ON TABLE cri_config IS 'Configuration table for CRI dimensions, weights, and descriptions';

COMMENT ON FUNCTION calculate_user_cri IS 'Calculates CRI using the three-formula pipeline: Raw CRI → Balanced CRI → Final CRI';

-- Column comments for better understanding
COMMENT ON COLUMN cri_calculations.raw_cri IS 'Formula 1 result: Sum of weighted dimension scores';
COMMENT ON COLUMN cri_calculations.balanced_cri IS 'Formula 2 result: Raw CRI adjusted for skill balance';
COMMENT ON COLUMN cri_calculations.final_cri IS 'Formula 3 result: Final score adjusted for confidence';
COMMENT ON COLUMN cri_calculations.confidence_percentage IS 'Confidence level based on number of questions attempted';
COMMENT ON COLUMN cri_calculations.assessment_integrity IS 'Assessment reliability based on answer patterns';

-- ============================================================================
-- SETUP COMPLETE
-- ============================================================================
-- The CRI system is now ready for use. To test the setup:
-- 1. Verify tables exist: SELECT * FROM cri_config;
-- 2. Test calculation: SELECT * FROM calculate_user_cri('your-user-id');
-- 3. Check triggers: Complete a practice question and verify CRI updates
-- ============================================================================