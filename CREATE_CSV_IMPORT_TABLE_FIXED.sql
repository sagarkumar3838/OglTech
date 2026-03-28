-- ============================================================================
-- CSV IMPORT TABLE FOR CODING QUESTIONS FROM CHATGPT - FIXED VERSION
-- ============================================================================
-- This creates a separate table to import .csv files from ChatGPT
-- Questions can be reviewed and then moved to the main coding_questions_bank

-- STEP 1: Drop existing table if it exists
-- ============================================================================

DROP TABLE IF EXISTS coding_questions_csv_import CASCADE;

-- STEP 2: Create CSV Import Table
-- ============================================================================

CREATE TABLE coding_questions_csv_import (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Basic question info (from CSV)
    question_title TEXT NOT NULL,
    question_description TEXT,
    problem_statement TEXT NOT NULL,
    
    -- Skill and difficulty
    skill_name VARCHAR(100) NOT NULL,
    difficulty_level VARCHAR(20) NOT NULL CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
    programming_language VARCHAR(50) NOT NULL,
    
    -- Code and solutions (from CSV)
    starter_code TEXT,
    correct_solution TEXT,
    alternative_solution_1 TEXT,
    alternative_solution_2 TEXT,
    alternative_solution_3 TEXT,
    
    -- Input/Output examples (from CSV)
    example_input_1 TEXT,
    example_output_1 TEXT,
    example_explanation_1 TEXT,
    
    example_input_2 TEXT,
    example_output_2 TEXT,
    example_explanation_2 TEXT,
    
    example_input_3 TEXT,
    example_output_3 TEXT,
    example_explanation_3 TEXT,
    
    -- Test cases (from CSV)
    test_case_1_input TEXT,
    test_case_1_output TEXT,
    test_case_2_input TEXT,
    test_case_2_output TEXT,
    test_case_3_input TEXT,
    test_case_3_output TEXT,
    test_case_4_input TEXT,
    test_case_4_output TEXT,
    test_case_5_input TEXT,
    test_case_5_output TEXT,
    
    -- Additional metadata (from CSV)
    topics TEXT, -- Comma-separated topics
    company_tags TEXT, -- Comma-separated company tags
    time_complexity TEXT,
    space_complexity TEXT,
    hints TEXT,
    constraints TEXT,
    input_format TEXT,
    output_format TEXT,
    
    -- Processing status
    import_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'reviewed', 'approved', 'rejected', 'processed'
    review_notes TEXT,
    processed_to_main_table BOOLEAN DEFAULT false,
    main_table_question_id UUID, -- Reference to coding_questions_bank after processing
    
    -- Import metadata
    csv_filename VARCHAR(255),
    csv_row_number INTEGER,
    imported_by UUID REFERENCES auth.users(id),
    imported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    reviewed_by UUID REFERENCES auth.users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    processed_at TIMESTAMP WITH TIME ZONE,
    
    -- Quality check columns (regular columns, not generated)
    has_starter_code BOOLEAN DEFAULT false,
    has_correct_solution BOOLEAN DEFAULT false,
    has_test_cases BOOLEAN DEFAULT false,
    
    -- Quality score (calculated from quality check columns)
    quality_score INTEGER GENERATED ALWAYS AS (
        CASE WHEN has_starter_code THEN 1 ELSE 0 END +
        CASE WHEN has_correct_solution THEN 1 ELSE 0 END +
        CASE WHEN has_test_cases THEN 1 ELSE 0 END +
        CASE WHEN LENGTH(problem_statement) > 50 THEN 1 ELSE 0 END +
        CASE WHEN topics IS NOT NULL AND LENGTH(topics) > 0 THEN 1 ELSE 0 END
    ) STORED
);

-- STEP 3: Create Trigger to Update Quality Check Columns
-- ============================================================================

CREATE OR REPLACE FUNCTION update_csv_quality_checks()
RETURNS TRIGGER AS $$
BEGIN
    -- Update quality check columns based on data
    NEW.has_starter_code := (NEW.starter_code IS NOT NULL AND LENGTH(NEW.starter_code) > 0);
    NEW.has_correct_solution := (NEW.correct_solution IS NOT NULL AND LENGTH(NEW.correct_solution) > 0);
    NEW.has_test_cases := (
        (NEW.test_case_1_input IS NOT NULL AND NEW.test_case_1_output IS NOT NULL) OR
        (NEW.example_input_1 IS NOT NULL AND NEW.example_output_1 IS NOT NULL)
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_csv_quality_checks
    BEFORE INSERT OR UPDATE ON coding_questions_csv_import
    FOR EACH ROW
    EXECUTE FUNCTION update_csv_quality_checks();

-- STEP 4: Create Indexes for Performance
-- ============================================================================

CREATE INDEX idx_csv_import_status ON coding_questions_csv_import(import_status);
CREATE INDEX idx_csv_import_skill_difficulty ON coding_questions_csv_import(skill_name, difficulty_level);
CREATE INDEX idx_csv_import_processed ON coding_questions_csv_import(processed_to_main_table);
CREATE INDEX idx_csv_import_filename ON coding_questions_csv_import(csv_filename);
CREATE INDEX idx_csv_import_imported_at ON coding_questions_csv_import(imported_at);

-- STEP 5: Enable Row Level Security
-- ============================================================================

ALTER TABLE coding_questions_csv_import ENABLE ROW LEVEL SECURITY;

-- RLS Policies for CSV Import
CREATE POLICY "Authenticated users can view CSV imports" ON coding_questions_csv_import
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert CSV imports" ON coding_questions_csv_import
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update their own CSV imports" ON coding_questions_csv_import
    FOR UPDATE USING (imported_by = auth.uid() OR auth.role() = 'service_role');

-- STEP 6: Create Views for Easy Data Access
-- ============================================================================

-- View for CSV import statistics
CREATE OR REPLACE VIEW csv_import_stats AS
SELECT 
    skill_name,
    difficulty_level,
    programming_language,
    COUNT(*) as total_imported,
    COUNT(CASE WHEN import_status = 'pending' THEN 1 END) as pending_review,
    COUNT(CASE WHEN import_status = 'approved' THEN 1 END) as approved,
    COUNT(CASE WHEN import_status = 'rejected' THEN 1 END) as rejected,
    COUNT(CASE WHEN import_status = 'processed' THEN 1 END) as processed,
    ROUND(AVG(quality_score), 1) as avg_quality_score,
    MAX(imported_at) as last_import
FROM coding_questions_csv_import
GROUP BY skill_name, difficulty_level, programming_language
ORDER BY skill_name, difficulty_level;

-- View for questions ready to process
CREATE OR REPLACE VIEW csv_questions_ready_to_process AS
SELECT *
FROM coding_questions_csv_import
WHERE import_status = 'approved' 
  AND processed_to_main_table = false
ORDER BY reviewed_at DESC;

-- STEP 7: Create Helper Functions
-- ============================================================================

-- Function to bulk approve questions by quality score
CREATE OR REPLACE FUNCTION bulk_approve_by_quality(min_quality_score INTEGER DEFAULT 3)
RETURNS INTEGER AS $$
DECLARE
    updated_count INTEGER;
BEGIN
    UPDATE coding_questions_csv_import
    SET import_status = 'approved',
        reviewed_at = NOW(),
        review_notes = 'Auto-approved based on quality score >= ' || min_quality_score
    WHERE import_status = 'pending'
      AND quality_score >= min_quality_score;
    
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RETURN updated_count;
END;
$$ LANGUAGE plpgsql;

-- Function to get import summary
CREATE OR REPLACE FUNCTION get_csv_import_summary()
RETURNS TABLE(
    status VARCHAR(20),
    count BIGINT,
    avg_quality NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        import_status as status,
        COUNT(*) as count,
        ROUND(AVG(quality_score), 2) as avg_quality
    FROM coding_questions_csv_import
    GROUP BY import_status
    ORDER BY 
        CASE import_status
            WHEN 'pending' THEN 1
            WHEN 'approved' THEN 2
            WHEN 'processed' THEN 3
            WHEN 'rejected' THEN 4
            ELSE 5
        END;
END;
$$ LANGUAGE plpgsql;

-- STEP 8: Success Message
-- ============================================================================

SELECT '✅ CSV IMPORT TABLE SETUP COMPLETE!' as result;
SELECT 'Table created: coding_questions_csv_import' as table_created;
SELECT 'Views created: csv_import_stats, csv_questions_ready_to_process' as views_created;
SELECT 'Functions created: bulk_approve_by_quality, get_csv_import_summary' as functions_created;