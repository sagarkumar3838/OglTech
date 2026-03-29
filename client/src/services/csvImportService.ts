import { supabase } from '../config/supabase';

// Interfaces for CSV Import System
export interface CsvImportQuestion {
  id: string;
  question_title: string;
  question_description?: string;
  problem_statement: string;
  skill_name: string;
  difficulty_level: 'easy' | 'medium' | 'hard';
  programming_language: string;
  starter_code?: string;
  correct_solution?: string;
  alternative_solution_1?: string;
  alternative_solution_2?: string;
  alternative_solution_3?: string;
  example_input_1?: string;
  example_output_1?: string;
  example_explanation_1?: string;
  example_input_2?: string;
  example_output_2?: string;
  example_explanation_2?: string;
  example_input_3?: string;
  example_output_3?: string;
  example_explanation_3?: string;
  test_case_1_input?: string;
  test_case_1_output?: string;
  test_case_2_input?: string;
  test_case_2_output?: string;
  test_case_3_input?: string;
  test_case_3_output?: string;
  test_case_4_input?: string;
  test_case_4_output?: string;
  test_case_5_input?: string;
  test_case_5_output?: string;
  topics?: string;
  company_tags?: string;
  time_complexity?: string;
  space_complexity?: string;
  hints?: string;
  constraints?: string;
  input_format?: string;
  output_format?: string;
  import_status: 'pending' | 'reviewed' | 'approved' | 'rejected' | 'processed';
  review_notes?: string;
  processed_to_main_table: boolean;
  main_table_question_id?: string;
  csv_filename?: string;
  csv_row_number?: number;
  imported_at: string;
  reviewed_at?: string;
  processed_at?: string;
  quality_score: number;
  has_starter_code: boolean;
  has_correct_solution: boolean;
  has_test_cases: boolean;
}

export interface CsvImportStats {
  skill_name: string;
  difficulty_level: string;
  programming_language: string;
  total_imported: number;
  pending_review: number;
  approved: number;
  rejected: number;
  processed: number;
  avg_quality_score: number;
}

export interface BulkProcessResult {
  question_title: string;
  status: 'success' | 'error' | 'skipped';
  error_message?: string;
  main_table_id?: string;
}

class CsvImportService {
  // Parse CSV content into structured data
  parseCsvContent(csvContent: string): any[] {
    const lines = csvContent.split('\n').filter(line => line.trim());
    if (lines.length < 2) throw new Error('CSV must have header and at least one data row');

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCsvLine(lines[i]);
      if (values.length === headers.length) {
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index]?.trim() || null;
        });
        data.push(row);
      }
    }

    return data;
  }

  // Parse a single CSV line handling quoted values
  private parseCsvLine(line: string): string[] {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current);
    return result.map(val => val.replace(/"/g, ''));
  }

  /**
   * Import MCQ CSV questions to database
   */
  async importMcqQuestions(csvData: any[]): Promise<{ success: number; errors: string[] }> {
    try {
      const errors: string[] = [];
      let successCount = 0;

      for (let i = 0; i < csvData.length; i++) {
        const row = csvData[i];
        
        try {
          const { error } = await supabase
            .from('ai_eval_mcq_questions')
            .insert({
              question_text: row.question,
              option_a: row.option_a,
              option_b: row.option_b,
              option_c: row.option_c,
              option_d: row.option_d,
              correct_answer: row.correct_answer,
              difficulty: row.level.toLowerCase(),
              category: row.skill,
              explanation: row.explanation
            });

          if (error) {
            errors.push(`Row ${i + 2}: ${error.message}`);
          } else {
            successCount++;
          }
        } catch (error) {
          errors.push(`Row ${i + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      return { success: successCount, errors };
    } catch (error) {
      console.error('Error importing MCQs:', error);
      throw error;
    }
  }

  // Import CSV questions to database (Coding)
  async importCsvQuestions(csvData: any[], filename: string): Promise<{ success: number; errors: string[] }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const errors: string[] = [];
      let successCount = 0;

      for (let i = 0; i < csvData.length; i++) {
        const row = csvData[i];
        
        try {
          // Validate required fields
          if (!row.question_title || !row.problem_statement || !row.skill_name || 
              !row.difficulty_level || !row.programming_language) {
            errors.push(`Row ${i + 2}: Missing required fields`);
            continue;
          }

          // Validate difficulty level
          if (!['easy', 'medium', 'hard'].includes(row.difficulty_level?.toLowerCase())) {
            errors.push(`Row ${i + 2}: Invalid difficulty level '${row.difficulty_level}'`);
            continue;
          }

          // Prepare data for insertion
          const questionData = {
            question_title: row.question_title,
            question_description: row.question_description || null,
            problem_statement: row.problem_statement,
            skill_name: row.skill_name,
            difficulty_level: row.difficulty_level.toLowerCase(),
            programming_language: row.programming_language,
            starter_code: row.starter_code || null,
            correct_solution: row.correct_solution || null,
            alternative_solution_1: row.alternative_solution_1 || null,
            alternative_solution_2: row.alternative_solution_2 || null,
            alternative_solution_3: row.alternative_solution_3 || null,
            example_input_1: row.example_input_1 || null,
            example_output_1: row.example_output_1 || null,
            example_explanation_1: row.example_explanation_1 || null,
            example_input_2: row.example_input_2 || null,
            example_output_2: row.example_output_2 || null,
            example_explanation_2: row.example_explanation_2 || null,
            example_input_3: row.example_input_3 || null,
            example_output_3: row.example_output_3 || null,
            example_explanation_3: row.example_explanation_3 || null,
            test_case_1_input: row.test_case_1_input || null,
            test_case_1_output: row.test_case_1_output || null,
            test_case_2_input: row.test_case_2_input || null,
            test_case_2_output: row.test_case_2_output || null,
            test_case_3_input: row.test_case_3_input || null,
            test_case_3_output: row.test_case_3_output || null,
            test_case_4_input: row.test_case_4_input || null,
            test_case_4_output: row.test_case_4_output || null,
            test_case_5_input: row.test_case_5_input || null,
            test_case_5_output: row.test_case_5_output || null,
            topics: row.topics || null,
            company_tags: row.company_tags || null,
            time_complexity: row.time_complexity || null,
            space_complexity: row.space_complexity || null,
            hints: row.hints || null,
            constraints: row.constraints || null,
            input_format: row.input_format || null,
            output_format: row.output_format || null,
            csv_filename: filename,
            csv_row_number: i + 2,
            imported_by: user.id,
            has_starter_code: !!(row.starter_code && row.starter_code.trim()),
            has_correct_solution: !!(row.correct_solution && row.correct_solution.trim()),
            has_test_cases: !!(
              (row.test_case_1_input && row.test_case_1_output) ||
              (row.example_input_1 && row.example_output_1)
            )
          };

          const { error } = await supabase
            .from('ai_eval_coding_problems')
            .insert({
              title: row.question_title,
              description: row.problem_statement,
              difficulty: row.difficulty_level.toLowerCase(),
              language: row.programming_language,
              starter_code: row.starter_code || null,
              test_cases: [], // Simplified for now
              metadata: {
                csv_filename: filename,
                csv_row_number: i + 2,
                imported_at: new Date().toISOString()
              }
            });

          if (error) {
            errors.push(`Row ${i + 2}: ${error.message}`);
          } else {
            successCount++;
          }
        } catch (error) {
          errors.push(`Row ${i + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      return { success: successCount, errors };
    } catch (error) {
      console.error('Error importing CSV:', error);
      throw error;
    }
  }

  // Get questions pending review
  async getPendingReviewQuestions(): Promise<CsvImportQuestion[]> {
    try {
      const { data, error } = await supabase
        .from('coding_questions_csv_import')
        .select('*')
        .eq('import_status', 'pending')
        .order('imported_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching pending questions:', error);
      return [];
    }
  }

  // Get questions ready to process (approved but not processed)
  async getReadyToProcessQuestions(): Promise<CsvImportQuestion[]> {
    try {
      const { data, error } = await supabase
        .from('coding_questions_csv_import')
        .select('*')
        .eq('import_status', 'approved')
        .eq('processed_to_main_table', false)
        .order('reviewed_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching ready to process questions:', error);
      return [];
    }
  }

  // Review a single CSV question
  async reviewCsvQuestion(questionId: string, status: 'approved' | 'rejected', notes?: string): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('coding_questions_csv_import')
        .update({
          import_status: status,
          review_notes: notes || null,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString()
        })
        .eq('id', questionId);

      if (error) throw error;
    } catch (error) {
      console.error('Error reviewing question:', error);
      throw error;
    }
  }

  // Bulk review questions
  async bulkReviewQuestions(questionIds: string[], status: 'approved' | 'rejected', notes?: string): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('coding_questions_csv_import')
        .update({
          import_status: status,
          review_notes: notes || null,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString()
        })
        .in('id', questionIds);

      if (error) throw error;
    } catch (error) {
      console.error('Error bulk reviewing questions:', error);
      throw error;
    }
  }

  // Process approved questions to main table
  async bulkProcessApprovedQuestions(limit: number = 50): Promise<BulkProcessResult[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Get approved questions to process
      const { data: questions, error: fetchError } = await supabase
        .from('coding_questions_csv_import')
        .select('*')
        .eq('import_status', 'approved')
        .eq('processed_to_main_table', false)
        .limit(limit);

      if (fetchError) throw fetchError;
      if (!questions || questions.length === 0) {
        return [];
      }

      const results: BulkProcessResult[] = [];

      for (const question of questions) {
        try {
          // Convert CSV question to main table format
          const mainTableData = await this.convertCsvToMainTable(question);
          
          // Insert into main coding questions bank
          const { data: insertedQuestion, error: insertError } = await supabase
            .from('coding_questions_bank')
            .insert(mainTableData)
            .select('id')
            .single();

          if (insertError) {
            results.push({
              question_title: question.question_title,
              status: 'error',
              error_message: insertError.message
            });
            continue;
          }

          // Update CSV import record
          const { error: updateError } = await supabase
            .from('coding_questions_csv_import')
            .update({
              import_status: 'processed',
              processed_to_main_table: true,
              main_table_question_id: insertedQuestion.id,
              processed_at: new Date().toISOString()
            })
            .eq('id', question.id);

          if (updateError) {
            console.warn('Failed to update CSV import record:', updateError);
          }

          results.push({
            question_title: question.question_title,
            status: 'success',
            main_table_id: insertedQuestion.id
          });

        } catch (error) {
          results.push({
            question_title: question.question_title,
            status: 'error',
            error_message: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }

      return results;
    } catch (error) {
      console.error('Error bulk processing questions:', error);
      throw error;
    }
  }

  // Convert CSV question to main table format
  private async convertCsvToMainTable(csvQuestion: CsvImportQuestion): Promise<any> {
    // Build examples array
    const examples = [];
    if (csvQuestion.example_input_1 && csvQuestion.example_output_1) {
      examples.push({
        input: this.parseJsonSafely(csvQuestion.example_input_1),
        expected_output: this.parseJsonSafely(csvQuestion.example_output_1),
        explanation: csvQuestion.example_explanation_1 || undefined
      });
    }
    if (csvQuestion.example_input_2 && csvQuestion.example_output_2) {
      examples.push({
        input: this.parseJsonSafely(csvQuestion.example_input_2),
        expected_output: this.parseJsonSafely(csvQuestion.example_output_2),
        explanation: csvQuestion.example_explanation_2 || undefined
      });
    }
    if (csvQuestion.example_input_3 && csvQuestion.example_output_3) {
      examples.push({
        input: this.parseJsonSafely(csvQuestion.example_input_3),
        expected_output: this.parseJsonSafely(csvQuestion.example_output_3),
        explanation: csvQuestion.example_explanation_3 || undefined
      });
    }

    // Build test cases array
    const testCases = [];
    const hiddenTestCases = [];
    
    for (let i = 1; i <= 5; i++) {
      const inputKey = `test_case_${i}_input` as keyof CsvImportQuestion;
      const outputKey = `test_case_${i}_output` as keyof CsvImportQuestion;
      
      const input = csvQuestion[inputKey];
      const output = csvQuestion[outputKey];
      
      if (input && output) {
        const testCase = {
          input: this.parseJsonSafely(input as string),
          expected_output: this.parseJsonSafely(output as string)
        };
        
        // First 2 test cases are public, rest are hidden
        if (i <= 2) {
          testCases.push(testCase);
        } else {
          hiddenTestCases.push(testCase);
        }
      }
    }

    // Build alternative solutions array
    const alternativeSolutions = [];
    if (csvQuestion.alternative_solution_1) alternativeSolutions.push(csvQuestion.alternative_solution_1);
    if (csvQuestion.alternative_solution_2) alternativeSolutions.push(csvQuestion.alternative_solution_2);
    if (csvQuestion.alternative_solution_3) alternativeSolutions.push(csvQuestion.alternative_solution_3);

    // Parse topics
    const topics = csvQuestion.topics ? 
      csvQuestion.topics.split(',').map(t => t.trim()).filter(t => t) : [];

    // Parse company tags
    const companyTags = csvQuestion.company_tags ? 
      csvQuestion.company_tags.split(',').map(t => t.trim()).filter(t => t) : [];

    // Calculate time limit based on difficulty
    const timeLimit = csvQuestion.difficulty_level === 'easy' ? 1800 : 
                     csvQuestion.difficulty_level === 'medium' ? 2700 : 3600;

    return {
      question_title: csvQuestion.question_title,
      question_description: csvQuestion.question_description || csvQuestion.question_title,
      skill_name: csvQuestion.skill_name,
      difficulty_level: csvQuestion.difficulty_level,
      programming_language: csvQuestion.programming_language,
      problem_statement: csvQuestion.problem_statement,
      input_format: csvQuestion.input_format || null,
      output_format: csvQuestion.output_format || null,
      constraints: csvQuestion.constraints || null,
      examples: examples,
      starter_code: csvQuestion.starter_code || '',
      correct_solution: csvQuestion.correct_solution || '',
      alternative_solutions: alternativeSolutions,
      test_cases: testCases,
      hidden_test_cases: hiddenTestCases,
      evaluation_rubric: {
        correctness: { weight: 40, description: "Does the code produce correct output?" },
        efficiency: { weight: 25, description: "Is the algorithm efficient?" },
        code_quality: { weight: 20, description: "Is the code clean and readable?" },
        best_practices: { weight: 10, description: "Does it follow language best practices?" },
        edge_cases: { weight: 5, description: "Does it handle edge cases?" }
      },
      time_limit_seconds: timeLimit,
      topics: topics,
      company_tags: companyTags,
      question_source: 'csv_import',
      is_active: true,
      is_premium: false
    };
  }

  // Safely parse JSON or return as string
  private parseJsonSafely(value: string): any {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  // Get import statistics
  async getImportStatistics(): Promise<CsvImportStats[]> {
    try {
      const { data, error } = await supabase
        .from('coding_questions_csv_import')
        .select(`
          skill_name,
          difficulty_level,
          programming_language,
          import_status,
          quality_score
        `);

      if (error) throw error;
      if (!data) return [];

      // Group and calculate statistics
      const statsMap = new Map<string, any>();

      data.forEach(question => {
        const key = `${question.skill_name}-${question.difficulty_level}-${question.programming_language}`;
        
        if (!statsMap.has(key)) {
          statsMap.set(key, {
            skill_name: question.skill_name,
            difficulty_level: question.difficulty_level,
            programming_language: question.programming_language,
            total_imported: 0,
            pending_review: 0,
            approved: 0,
            rejected: 0,
            processed: 0,
            quality_scores: []
          });
        }

        const stats = statsMap.get(key);
        stats.total_imported++;
        stats.quality_scores.push(question.quality_score);

        switch (question.import_status) {
          case 'pending':
            stats.pending_review++;
            break;
          case 'approved':
            stats.approved++;
            break;
          case 'rejected':
            stats.rejected++;
            break;
          case 'processed':
            stats.processed++;
            break;
        }
      });

      // Calculate averages and return
      return Array.from(statsMap.values()).map(stats => ({
        skill_name: stats.skill_name,
        difficulty_level: stats.difficulty_level,
        programming_language: stats.programming_language,
        total_imported: stats.total_imported,
        pending_review: stats.pending_review,
        approved: stats.approved,
        rejected: stats.rejected,
        processed: stats.processed,
        avg_quality_score: stats.quality_scores.length > 0 ? 
          Math.round((stats.quality_scores.reduce((a: number, b: number) => a + b, 0) / stats.quality_scores.length) * 10) / 10 : 0
      }));
    } catch (error) {
      console.error('Error fetching import statistics:', error);
      return [];
    }
  }
}

export const csvImportService = new CsvImportService();