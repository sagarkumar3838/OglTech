-- ============================================================================
-- CSV IMPORT TABLE FOR CODING QUESTIONS FROM CHATGPT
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
    
    -- Quality checks
    has_starter_code BOOLEAN GENERATED ALWAYS AS (starter_code IS NOT NULL AND LENGTH(starter_code) > 0) STORED,
    has_correct_solution BOOLEAN GENERATED ALWAYS AS (correct_solution IS NOT NULL AND LENGTH(correct_solution) > 0) STORED,
    has_test_cases BOOLEAN GENERATED ALWAYS AS (
        (test_case_1_input IS NOT NULL AND test_case_1_output IS NOT NULL) OR
        (example_input_1 IS NOT NULL AND example_output_1 IS NOT NULL)
    ) STORED,
    quality_score INTEGER GENERATED ALWAYS AS (
        CASE WHEN has_starter_code THEN 1 ELSE 0 END +
        CASE WHEN has_correct_solution THEN 1 ELSE 0 END +
        CASE WHEN has_test_cases THEN 1 ELSE 0 END +
        CASE WHEN LENGTH(problem_statement) > 50 THEN 1 ELSE 0 END +
        CASE WHEN topics IS NOT NULL AND LENGTH(topics) > 0 THEN 1 ELSE 0 END
    ) STORED
);

-- STEP 2: Create Indexes for Performance
-- ============================================================================

CREATE INDEX idx_csv_import_skill_difficulty ON coding_questions_csv_import(skill_name, difficulty_level);
CREATE INDEX idx_csv_import_status ON coding_questions_csv_import(import_status);
CREATE INDEX idx_csv_import_quality ON coding_questions_csv_import(quality_score);
CREATE INDEX idx_csv_import_processed ON coding_questions_csv_import(processed_to_main_table);
CREATE INDEX idx_csv_import_language ON coding_questions_csv_import(programming_language);

-- STEP 3: Create Function to Process CSV Questions to Main Table
-- ============================================================================

CREATE OR REPLACE FUNCTION process_csv_question_to_main(
    p_csv_question_id UUID,
    p_reviewer_id UUID
) RETURNS UUID AS $$
DECLARE
    v_csv_question RECORD;
    v_new_question_id UUID;
    v_test_cases JSONB;
    v_examples JSONB;
    v_topics TEXT[];
    v_alternative_solutions TEXT[];
BEGIN
    -- Get the CSV question
    SELECT * INTO v_csv_question
    FROM coding_questions_csv_import
    WHERE id = p_csv_question_id AND import_status = 'approved';
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'CSV question not found or not approved';
    END IF;
    
    -- Build test cases JSON
    v_test_cases := '[]'::jsonb;
    
    -- Add test cases from CSV
    IF v_csv_question.test_case_1_input IS NOT NULL AND v_csv_question.test_case_1_output IS NOT NULL THEN
        v_test_cases := v_test_cases || jsonb_build_array(jsonb_build_object(
            'input', v_csv_question.test_case_1_input,
            'expected_output', v_csv_question.test_case_1_output
        ));
    END IF;
    
    IF v_csv_question.test_case_2_input IS NOT NULL AND v_csv_question.test_case_2_output IS NOT NULL THEN
        v_test_cases := v_test_cases || jsonb_build_array(jsonb_build_object(
            'input', v_csv_question.test_case_2_input,
            'expected_output', v_csv_question.test_case_2_output
        ));
    END IF;
    
    IF v_csv_question.test_case_3_input IS NOT NULL AND v_csv_question.test_case_3_output IS NOT NULL THEN
        v_test_cases := v_test_cases || jsonb_build_array(jsonb_build_object(
            'input', v_csv_question.test_case_3_input,
            'expected_output', v_csv_question.test_case_3_output
        ));
    END IF;
    
    IF v_csv_question.test_case_4_input IS NOT NULL AND v_csv_question.test_case_4_output IS NOT NULL THEN
        v_test_cases := v_test_cases || jsonb_build_array(jsonb_build_object(
            'input', v_csv_question.test_case_4_input,
            'expected_output', v_csv_question.test_case_4_output
        ));
    END IF;
    
    IF v_csv_question.test_case_5_input IS NOT NULL AND v_csv_question.test_case_5_output IS NOT NULL THEN
        v_test_cases := v_test_cases || jsonb_build_array(jsonb_build_object(
            'input', v_csv_question.test_case_5_input,
            'expected_output', v_csv_question.test_case_5_output
        ));
    END IF;
    
    -- Build examples JSON
    v_examples := '[]'::jsonb;
    
    IF v_csv_question.example_input_1 IS NOT NULL AND v_csv_question.example_output_1 IS NOT NULL THEN
        v_examples := v_examples || jsonb_build_array(jsonb_build_object(
            'input', v_csv_question.example_input_1,
            'expected_output', v_csv_question.example_output_1,
            'explanation', COALESCE(v_csv_question.example_explanation_1, '')
        ));
    END IF;
    
    IF v_csv_question.example_input_2 IS NOT NULL AND v_csv_question.example_output_2 IS NOT NULL THEN
        v_examples := v_examples || jsonb_build_array(jsonb_build_object(
            'input', v_csv_question.example_input_2,
            'expected_output', v_csv_question.example_output_2,
            'explanation', COALESCE(v_csv_question.example_explanation_2, '')
        ));
    END IF;
    
    IF v_csv_question.example_input_3 IS NOT NULL AND v_csv_question.example_output_3 IS NOT NULL THEN
        v_examples := v_examples || jsonb_build_array(jsonb_build_object(
            'input', v_csv_question.example_input_3,
            'expected_output', v_csv_question.example_output_3,
            'explanation', COALESCE(v_csv_question.example_explanation_3, '')
        ));
    END IF;
    
    -- Parse topics
    IF v_csv_question.topics IS NOT NULL THEN
        v_topics := string_to_array(v_csv_question.topics, ',');
        -- Trim whitespace from each topic
        FOR i IN 1..array_length(v_topics, 1) LOOP
            v_topics[i] := trim(v_topics[i]);
        END LOOP;
    ELSE
        v_topics := '{}';
    END IF;
    
    -- Build alternative solutions array
    v_alternative_solutions := '{}';
    IF v_csv_question.alternative_solution_1 IS NOT NULL THEN
        v_alternative_solutions := v_alternative_solutions || ARRAY[v_csv_question.alternative_solution_1];
    END IF;
    IF v_csv_question.alternative_solution_2 IS NOT NULL THEN
        v_alternative_solutions := v_alternative_solutions || ARRAY[v_csv_question.alternative_solution_2];
    END IF;
    IF v_csv_question.alternative_solution_3 IS NOT NULL THEN
        v_alternative_solutions := v_alternative_solutions || ARRAY[v_csv_question.alternative_solution_3];
    END IF;
    
    -- Insert into main coding_questions_bank table
    INSERT INTO coding_questions_bank (
        question_title,
        question_description,
        skill_name,
        difficulty_level,
        programming_language,
        problem_statement,
        input_format,
        output_format,
        constraints,
        examples,
        starter_code,
        correct_solution,
        alternative_solutions,
        test_cases,
        hidden_test_cases,
        topics,
        company_tags,
        time_complexity,
        space_complexity,
        question_source
    ) VALUES (
        v_csv_question.question_title,
        COALESCE(v_csv_question.question_description, v_csv_question.problem_statement),
        v_csv_question.skill_name,
        v_csv_question.difficulty_level,
        v_csv_question.programming_language,
        v_csv_question.problem_statement,
        v_csv_question.input_format,
        v_csv_question.output_format,
        v_csv_question.constraints,
        v_examples,
        COALESCE(v_csv_question.starter_code, '// Write your solution here'),
        v_csv_question.correct_solution,
        v_alternative_solutions,
        v_test_cases,
        v_test_cases, -- Use same test cases as hidden for now
        v_topics,
        CASE WHEN v_csv_question.company_tags IS NOT NULL 
             THEN string_to_array(v_csv_question.company_tags, ',') 
             ELSE '{}' END,
        v_csv_question.time_complexity,
        v_csv_question.space_complexity,
        'csv_import'
    ) RETURNING id INTO v_new_question_id;
    
    -- Update CSV import record
    UPDATE coding_questions_csv_import
    SET 
        import_status = 'processed',
        processed_to_main_table = true,
        main_table_question_id = v_new_question_id,
        processed_at = NOW()
    WHERE id = p_csv_question_id;
    
    RETURN v_new_question_id;
END;
$$ LANGUAGE plpgsql;

-- STEP 4: Create Bulk Processing Function
-- ============================================================================

CREATE OR REPLACE FUNCTION bulk_process_approved_csv_questions(
    p_reviewer_id UUID,
    p_limit INTEGER DEFAULT 50
) RETURNS TABLE(
    csv_id UUID,
    new_question_id UUID,
    question_title TEXT,
    status TEXT
) AS $$
DECLARE
    v_csv_question RECORD;
    v_new_id UUID;
BEGIN
    FOR v_csv_question IN 
        SELECT id, question_title
        FROM coding_questions_csv_import
        WHERE import_status = 'approved' 
          AND processed_to_main_table = false
        ORDER BY quality_score DESC, imported_at ASC
        LIMIT p_limit
    LOOP
        BEGIN
            v_new_id := process_csv_question_to_main(v_csv_question.id, p_reviewer_id);
            
            RETURN QUERY SELECT 
                v_csv_question.id,
                v_new_id,
                v_csv_question.question_title,
                'success'::TEXT;
                
        EXCEPTION WHEN OTHERS THEN
            RETURN QUERY SELECT 
                v_csv_question.id,
                NULL::UUID,
                v_csv_question.question_title,
                ('error: ' || SQLERRM)::TEXT;
        END;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- STEP 5: Create Views for Easy Management
-- ============================================================================

-- View for pending review questions
CREATE OR REPLACE VIEW csv_questions_pending_review AS
SELECT 
    id,
    question_title,
    skill_name,
    difficulty_level,
    programming_language,
    quality_score,
    has_starter_code,
    has_correct_solution,
    has_test_cases,
    csv_filename,
    imported_at,
    LENGTH(problem_statement) as problem_length,
    CASE 
        WHEN topics IS NOT NULL THEN array_length(string_to_array(topics, ','), 1)
        ELSE 0 
    END as topic_count
FROM coding_questions_csv_import
WHERE import_status = 'pending'
ORDER BY quality_score DESC, imported_at ASC;

-- View for approved questions ready for processing
CREATE OR REPLACE VIEW csv_questions_ready_to_process AS
SELECT 
    id,
    question_title,
    skill_name,
    difficulty_level,
    programming_language,
    quality_score,
    imported_at,
    reviewed_at,
    reviewed_by
FROM coding_questions_csv_import
WHERE import_status = 'approved' AND processed_to_main_table = false
ORDER BY quality_score DESC, reviewed_at ASC;

-- View for import statistics
CREATE OR REPLACE VIEW csv_import_statistics AS
SELECT 
    skill_name,
    difficulty_level,
    programming_language,
    COUNT(*) as total_imported,
    COUNT(CASE WHEN import_status = 'pending' THEN 1 END) as pending_review,
    COUNT(CASE WHEN import_status = 'approved' THEN 1 END) as approved,
    COUNT(CASE WHEN import_status = 'rejected' THEN 1 END) as rejected,
    COUNT(CASE WHEN processed_to_main_table THEN 1 END) as processed,
    ROUND(AVG(quality_score), 2) as avg_quality_score,
    MAX(imported_at) as last_import
FROM coding_questions_csv_import
GROUP BY skill_name, difficulty_level, programming_language
ORDER BY skill_name, difficulty_level, programming_language;

-- STEP 6: Enable Row Level Security
-- ============================================================================

ALTER TABLE coding_questions_csv_import ENABLE ROW LEVEL SECURITY;

-- Policy for admins to manage all CSV imports
CREATE POLICY "Admins can manage all CSV imports" ON coding_questions_csv_import
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() AND role = 'admin'
        )
    );

-- Policy for users to view their own imports
CREATE POLICY "Users can view their own CSV imports" ON coding_questions_csv_import
    FOR SELECT USING (imported_by = auth.uid());

-- STEP 7: Sample CSV Template and Instructions
-- ============================================================================

-- Create a sample CSV structure comment
/*
CSV STRUCTURE FOR CHATGPT CODING QUESTIONS:

Required Columns:
- question_title
- problem_statement  
- skill_name (JavaScript, Python, Java, etc.)
- difficulty_level (easy, medium, hard)
- programming_language (javascript, python, java, etc.)
- correct_solution

Optional Columns:
- question_description
- starter_code
- alternative_solution_1, alternative_solution_2, alternative_solution_3
- example_input_1, example_output_1, example_explanation_1
- example_input_2, example_output_2, example_explanation_2
- example_input_3, example_output_3, example_explanation_3
- test_case_1_input, test_case_1_output
- test_case_2_input, test_case_2_output
- test_case_3_input, test_case_3_output
- test_case_4_input, test_case_4_output
- test_case_5_input, test_case_5_output
- topics (comma-separated)
- company_tags (comma-separated)
- time_complexity
- space_complexity
- hints
- constraints
- input_format
- output_format

CHATGPT PROMPT FOR GENERATING CSV:
"Generate 20 coding questions for [SKILL] at [DIFFICULTY] level in CSV format with the following columns: question_title, problem_statement, skill_name, difficulty_level, programming_language, starter_code, correct_solution, example_input_1, example_output_1, example_explanation_1, test_case_1_input, test_case_1_output, test_case_2_input, test_case_2_output, topics, time_complexity, space_complexity. Make sure each question is unique and includes proper test cases."
*/

-- STEP 8: Success Message
-- ============================================================================

SELECT '✅ CSV IMPORT TABLE FOR CODING QUESTIONS CREATED!' as result;
SELECT 'Table: coding_questions_csv_import' as table_created;
SELECT 'Functions: process_csv_question_to_main, bulk_process_approved_csv_questions' as functions_created;
SELECT 'Views: csv_questions_pending_review, csv_questions_ready_to_process, csv_import_statistics' as views_created;
SELECT 'Ready to import CSV files from ChatGPT!' as status;