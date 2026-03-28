-- ============================================================================
-- CSV IMPORT TABLE FOR CODING QUESTIONS FROM CHATGPT - SIMPLE VERSION
-- ============================================================================
-- This creates a separate table to import .csv files from ChatGPT
-- Questions can be reviewed and then moved to the main coding_questions_bank

-- STEP 1: Create CSV Import Table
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
    
    -- Quality checks (calculated in single expression to avoid dependency issues)
    quality_score INTEGER GENERATED ALWAYS AS (
        CASE WHEN starter_code IS NOT NULL AND LENGTH(starter_code) > 0 THEN 1 ELSE 0 END +
        CASE WHEN correct_solution IS NOT NULL AND LENGTH(correct_solution) > 0 THEN 1 ELSE 0 END +
        CASE WHEN 
            (test_case_1_input IS NOT NULL AND test_case_1_output IS NOT NULL) OR
            (example_input_1 IS NOT NULL AND example_output_1 IS NOT NULL)
        THEN 1 ELSE 0 END +
        CASE WHEN LENGTH(problem_statement) > 50 THEN 1 ELSE 0 END +
        CASE WHEN topics IS NOT NULL AND LENGTH(topics) > 0 THEN 1 ELSE 0 END
    ) STORED
);

-- Add regular columns for quality checks (not generated)
ALTER TABLE coding_questions_csv_import 
ADD COLUMN has_starter_code BOOLEAN DEFAULT false,
ADD COLUMN has_correct_solution BOOLEAN DEFAULT false,
ADD COLUMN has_test_cases BOOLEAN DEFAULT false;

-- STEP 2: Create Trigger to Update Quality Check Columns