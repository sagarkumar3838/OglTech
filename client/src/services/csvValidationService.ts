// CSV Validation Service with comprehensive error handling
export interface CsvValidationError {
  row: number;
  column: string;
  error: string;
  severity: 'error' | 'warning';
  suggestion?: string;
}

export interface CsvValidationResult {
  isValid: boolean;
  errors: CsvValidationError[];
  warnings: CsvValidationError[];
  totalRows: number;
  validRows: number;
  fileType: 'mcq' | 'coding' | 'scenario';
}

export class CsvValidationService {
  private static readonly REQUIRED_COLUMNS = {
    mcq: ['question', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer', 'skill_name', 'difficulty_level'],
    coding: ['question_title', 'problem_statement', 'programming_language', 'difficulty_level', 'correct_solution'],
    scenario: ['scenario_title', 'scenario_description', 'question', 'expected_approach', 'skill_name', 'difficulty_level']
  };

  private static readonly VALID_DIFFICULTY_LEVELS = ['easy', 'medium', 'hard'];
  private static readonly VALID_MCQ_ANSWERS = ['A', 'B', 'C', 'D'];
  private static readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  private static readonly MAX_ROWS = 10000;

  /**
   * Validate CSV file before processing
   */
  static validateFile(file: File): CsvValidationError[] {
    const errors: CsvValidationError[] = [];

    // Check file extension
    if (!file.name.toLowerCase().endsWith('.csv')) {
      errors.push({
        row: 0,
        column: 'file',
        error: 'Invalid file format. Only CSV files are allowed.',
        severity: 'error',
        suggestion: 'Please select a file with .csv extension'
      });
    }

    // Check file size
    if (file.size > this.MAX_FILE_SIZE) {
      errors.push({
        row: 0,
        column: 'file',
        error: `File size (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds maximum limit of 10MB.`,
        severity: 'error',
        suggestion: 'Please reduce file size or split into smaller files'
      });
    }

    // Check if file is empty
    if (file.size === 0) {
      errors.push({
        row: 0,
        column: 'file',
        error: 'File is empty.',
        severity: 'error',
        suggestion: 'Please select a file with content'
      });
    }

    return errors;
  }

  /**
   * Validate CSV content structure and data
   */
  static async validateCsvContent(
    content: string, 
    fileType: 'mcq' | 'coding' | 'scenario'
  ): Promise<CsvValidationResult> {
    const errors: CsvValidationError[] = [];
    const warnings: CsvValidationError[] = [];

    try {
      // Parse CSV content
      const lines = content.split('\n').filter(line => line.trim());
      
      if (lines.length === 0) {
        errors.push({
          row: 0,
          column: 'file',
          error: 'CSV file is empty or contains no valid data.',
          severity: 'error',
          suggestion: 'Add header row and data rows to the CSV file'
        });
        return { isValid: false, errors, warnings, totalRows: 0, validRows: 0, fileType };
      }

      if (lines.length === 1) {
        errors.push({
          row: 0,
          column: 'file',
          error: 'CSV file contains only header row. No data rows found.',
          severity: 'error',
          suggestion: 'Add at least one data row below the header'
        });
        return { isValid: false, errors, warnings, totalRows: 0, validRows: 0, fileType };
      }

      // Check row limit
      if (lines.length > this.MAX_ROWS) {
        errors.push({
          row: 0,
          column: 'file',
          error: `Too many rows (${lines.length}). Maximum allowed is ${this.MAX_ROWS}.`,
          severity: 'error',
          suggestion: 'Split the file into smaller chunks'
        });
        return { isValid: false, errors, warnings, totalRows: lines.length - 1, validRows: 0, fileType };
      }

      // Parse header
      const headers = this.parseCsvRow(lines[0]).map(h => h.trim().toLowerCase());
      const requiredColumns = this.REQUIRED_COLUMNS[fileType];

      // Validate headers
      this.validateHeaders(headers, requiredColumns, errors, warnings);

      // Validate data rows
      let validRowCount = 0;
      for (let i = 1; i < lines.length; i++) {
        const rowErrors = this.validateDataRow(lines[i], headers, requiredColumns, i + 1, fileType);
        errors.push(...rowErrors.filter(e => e.severity === 'error'));
        warnings.push(...rowErrors.filter(e => e.severity === 'warning'));
        
        if (rowErrors.filter(e => e.severity === 'error').length === 0) {
          validRowCount++;
        }
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
        totalRows: lines.length - 1,
        validRows: validRowCount,
        fileType
      };

    } catch (error) {
      errors.push({
        row: 0,
        column: 'file',
        error: `Failed to parse CSV file: ${error instanceof Error ? error.message : 'Unknown error'}`,
        severity: 'error',
        suggestion: 'Check file format and encoding (UTF-8 recommended)'
      });

      return { isValid: false, errors, warnings, totalRows: 0, validRows: 0, fileType };
    }
  }

  /**
   * Parse CSV row handling quoted values and commas
   */
  private static parseCsvRow(row: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < row.length; i++) {
      const char = row[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    return result;
  }

  /**
   * Validate CSV headers
   */
  private static validateHeaders(
    headers: string[], 
    requiredColumns: string[], 
    errors: CsvValidationError[], 
    warnings: CsvValidationError[]
  ): void {
    // Check for missing required columns
    const missingColumns = requiredColumns.filter(col => !headers.includes(col.toLowerCase()));
    if (missingColumns.length > 0) {
      errors.push({
        row: 1,
        column: 'headers',
        error: `Missing required columns: ${missingColumns.join(', ')}`,
        severity: 'error',
        suggestion: `Add these columns to your CSV: ${missingColumns.join(', ')}`
      });
    }

    // Check for duplicate headers
    const duplicates = headers.filter((header, index) => headers.indexOf(header) !== index);
    if (duplicates.length > 0) {
      errors.push({
        row: 1,
        column: 'headers',
        error: `Duplicate column headers found: ${[...new Set(duplicates)].join(', ')}`,
        severity: 'error',
        suggestion: 'Remove or rename duplicate column headers'
      });
    }

    // Check for empty headers
    const emptyHeaders = headers.filter(header => !header || header.trim() === '');
    if (emptyHeaders.length > 0) {
      warnings.push({
        row: 1,
        column: 'headers',
        error: 'Some column headers are empty',
        severity: 'warning',
        suggestion: 'Provide names for all columns'
      });
    }
  }

  /**
   * Validate individual data row
   */
  private static validateDataRow(
    row: string, 
    headers: string[], 
    requiredColumns: string[], 
    rowNumber: number, 
    fileType: 'mcq' | 'coding' | 'scenario'
  ): CsvValidationError[] {
    const errors: CsvValidationError[] = [];
    const cells = this.parseCsvRow(row);

    // Check column count
    if (cells.length !== headers.length) {
      errors.push({
        row: rowNumber,
        column: 'row',
        error: `Row has ${cells.length} columns but header has ${headers.length} columns`,
        severity: 'error',
        suggestion: 'Ensure all rows have the same number of columns as the header'
      });
      return errors; // Skip further validation for malformed rows
    }

    // Validate required fields
    requiredColumns.forEach(requiredCol => {
      const colIndex = headers.indexOf(requiredCol.toLowerCase());
      if (colIndex !== -1) {
        const cellValue = cells[colIndex]?.trim();
        if (!cellValue) {
          errors.push({
            row: rowNumber,
            column: requiredCol,
            error: `Required field '${requiredCol}' is empty`,
            severity: 'error',
            suggestion: `Provide a value for ${requiredCol}`
          });
        }
      }
    });

    // Validate difficulty level
    const difficultyIndex = headers.indexOf('difficulty_level');
    if (difficultyIndex !== -1) {
      const difficulty = cells[difficultyIndex]?.trim().toLowerCase();
      if (difficulty && !this.VALID_DIFFICULTY_LEVELS.includes(difficulty)) {
        errors.push({
          row: rowNumber,
          column: 'difficulty_level',
          error: `Invalid difficulty level '${difficulty}'`,
          severity: 'error',
          suggestion: `Use one of: ${this.VALID_DIFFICULTY_LEVELS.join(', ')}`
        });
      }
    }

    // File type specific validations
    if (fileType === 'mcq') {
      this.validateMcqRow(cells, headers, rowNumber, errors);
    } else if (fileType === 'coding') {
      this.validateCodingRow(cells, headers, rowNumber, errors);
    } else if (fileType === 'scenario') {
      this.validateScenarioRow(cells, headers, rowNumber, errors);
    }

    return errors;
  }

  /**
   * Validate MCQ specific fields
   */
  private static validateMcqRow(
    cells: string[], 
    headers: string[], 
    rowNumber: number, 
    errors: CsvValidationError[]
  ): void {
    // Validate correct answer
    const correctAnswerIndex = headers.indexOf('correct_answer');
    if (correctAnswerIndex !== -1) {
      const correctAnswer = cells[correctAnswerIndex]?.trim().toUpperCase();
      if (correctAnswer && !this.VALID_MCQ_ANSWERS.includes(correctAnswer)) {
        errors.push({
          row: rowNumber,
          column: 'correct_answer',
          error: `Invalid correct answer '${correctAnswer}'`,
          severity: 'error',
          suggestion: `Use one of: ${this.VALID_MCQ_ANSWERS.join(', ')}`
        });
      }
    }

    // Validate options are not empty
    ['option_a', 'option_b', 'option_c', 'option_d'].forEach(option => {
      const optionIndex = headers.indexOf(option);
      if (optionIndex !== -1) {
        const optionValue = cells[optionIndex]?.trim();
        if (!optionValue) {
          errors.push({
            row: rowNumber,
            column: option,
            error: `Option ${option.split('_')[1].toUpperCase()} is empty`,
            severity: 'error',
            suggestion: `Provide text for ${option}`
          });
        }
      }
    });
  }

  /**
   * Validate coding problem specific fields
   */
  private static validateCodingRow(
    cells: string[], 
    headers: string[], 
    rowNumber: number, 
    errors: CsvValidationError[]
  ): void {
    // Validate programming language
    const langIndex = headers.indexOf('programming_language');
    if (langIndex !== -1) {
      const language = cells[langIndex]?.trim().toLowerCase();
      const validLanguages = ['javascript', 'python', 'java', 'cpp', 'csharp', 'go', 'rust', 'typescript'];
      if (language && !validLanguages.includes(language)) {
        errors.push({
          row: rowNumber,
          column: 'programming_language',
          error: `Unsupported programming language '${language}'`,
          severity: 'warning',
          suggestion: `Consider using: ${validLanguages.join(', ')}`
        });
      }
    }

    // Validate solution is not empty
    const solutionIndex = headers.indexOf('correct_solution');
    if (solutionIndex !== -1) {
      const solution = cells[solutionIndex]?.trim();
      if (solution && solution.length < 10) {
        errors.push({
          row: rowNumber,
          column: 'correct_solution',
          error: 'Solution seems too short',
          severity: 'warning',
          suggestion: 'Provide a more complete solution'
        });
      }
    }
  }

  /**
   * Validate scenario-based question fields
   */
  private static validateScenarioRow(
    cells: string[], 
    headers: string[], 
    rowNumber: number, 
    errors: CsvValidationError[]
  ): void {
    // Validate scenario description length
    const descIndex = headers.indexOf('scenario_description');
    if (descIndex !== -1) {
      const description = cells[descIndex]?.trim();
      if (description && description.length < 50) {
        errors.push({
          row: rowNumber,
          column: 'scenario_description',
          error: 'Scenario description seems too short',
          severity: 'warning',
          suggestion: 'Provide more detailed scenario context'
        });
      }
    }

    // Validate expected approach
    const approachIndex = headers.indexOf('expected_approach');
    if (approachIndex !== -1) {
      const approach = cells[approachIndex]?.trim();
      if (approach && approach.length < 20) {
        errors.push({
          row: rowNumber,
          column: 'expected_approach',
          error: 'Expected approach seems too brief',
          severity: 'warning',
          suggestion: 'Provide more detailed expected approach'
        });
      }
    }
  }
}