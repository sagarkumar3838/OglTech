// Comprehensive test cases for CSV validation
import { CsvValidationService } from '../services/csvValidationService';

// Mock File class using type assertion to avoid strict interface checking
class MockFile {
  name: string;
  size: number;
  type: string;
  lastModified: number;
  webkitRelativePath: string = '';
  
  constructor(bits: BlobPart[], filename: string, options: FilePropertyBag = {}) {
    this.name = filename;
    this.size = bits.reduce((acc, bit) => {
      if (typeof bit === 'string') {
        return acc + bit.length;
      } else if (bit instanceof Blob) {
        return acc + bit.size;
      } else if (bit instanceof ArrayBuffer) {
        return acc + bit.byteLength;
      } else {
        return acc + (bit as any).length || 0;
      }
    }, 0);
    this.type = options.type || '';
    this.lastModified = options.lastModified || Date.now();
  }
  
  text(): Promise<string> {
    return Promise.resolve('mocked file content');
  }
  
  arrayBuffer(): Promise<ArrayBuffer> {
    return Promise.resolve(new ArrayBuffer(0));
  }
  
  bytes(): Promise<any> {
    return Promise.resolve(new Uint8Array(new ArrayBuffer(0)));
  }
  
  slice(): Blob {
    return new Blob();
  }
  
  stream(): any {
    return new ReadableStream<Uint8Array>({
      start(controller) {
        controller.close();
      }
    });
  }
}

// Replace global File constructor
(global as any).File = MockFile;

describe('CsvValidationService', () => {
  describe('File Validation', () => {
    test('should reject non-CSV files', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const errors = CsvValidationService.validateFile(file);
      
      expect(errors).toHaveLength(1);
      expect(errors[0].error).toContain('Invalid file format');
      expect(errors[0].severity).toBe('error');
    });

    test('should reject files larger than 10MB', () => {
      const largeContent = 'a'.repeat(11 * 1024 * 1024); // 11MB
      const file = new File([largeContent], 'large.csv', { type: 'text/csv' });
      const errors = CsvValidationService.validateFile(file);
      
      expect(errors).toHaveLength(1);
      expect(errors[0].error).toContain('exceeds maximum limit');
      expect(errors[0].severity).toBe('error');
    });

    test('should reject empty files', () => {
      const file = new File([''], 'empty.csv', { type: 'text/csv' });
      const errors = CsvValidationService.validateFile(file);
      
      expect(errors).toHaveLength(1);
      expect(errors[0].error).toContain('File is empty');
      expect(errors[0].severity).toBe('error');
    });

    test('should accept valid CSV files', () => {
      const file = new File(['header1,header2\nvalue1,value2'], 'valid.csv', { type: 'text/csv' });
      const errors = CsvValidationService.validateFile(file);
      
      expect(errors).toHaveLength(0);
    });
  });

  describe('MCQ CSV Validation', () => {
    test('should validate correct MCQ format', async () => {
      const csvContent = `question,option_a,option_b,option_c,option_d,correct_answer,skill_name,difficulty_level
What is React?,A JavaScript library,A database,A server,An OS,A,React,easy`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'mcq');
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.totalRows).toBe(1);
      expect(result.validRows).toBe(1);
    });

    test('should detect missing required columns', async () => {
      const csvContent = `question,option_a,option_b
What is React?,Library,Database`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'mcq');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toContain('Missing required columns');
    });

    test('should validate correct answer format', async () => {
      const csvContent = `question,option_a,option_b,option_c,option_d,correct_answer,skill_name,difficulty_level
What is React?,Library,Database,Server,OS,X,React,easy`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'mcq');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toContain('Invalid correct answer');
    });

    test('should validate difficulty levels', async () => {
      const csvContent = `question,option_a,option_b,option_c,option_d,correct_answer,skill_name,difficulty_level
What is React?,Library,Database,Server,OS,A,React,impossible`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'mcq');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toContain('Invalid difficulty level');
    });

    test('should detect empty required fields', async () => {
      const csvContent = `question,option_a,option_b,option_c,option_d,correct_answer,skill_name,difficulty_level
,Library,Database,Server,OS,A,React,easy`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'mcq');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toContain('Required field \'question\' is empty');
    });
  });

  describe('Coding CSV Validation', () => {
    test('should validate correct coding format', async () => {
      const csvContent = `question_title,problem_statement,programming_language,difficulty_level,correct_solution
Two Sum,Find two numbers that add up to target,javascript,easy,"function twoSum() { return [0,1]; }"`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'coding');
      
      // Debug: log the result to see what's happening
      if (!result.isValid) {
        console.log('Coding validation errors:', result.errors);
      }
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.totalRows).toBe(1);
      expect(result.validRows).toBe(1);
    });

    test('should warn about unsupported programming languages', async () => {
      const csvContent = `question_title,problem_statement,programming_language,difficulty_level,correct_solution
Two Sum,Find two numbers,cobol,easy,PROGRAM SOLUTION.`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'coding');
      
      expect(result.warnings).toHaveLength(1);
      expect(result.warnings[0].error).toContain('Unsupported programming language');
    });

    test('should warn about short solutions', async () => {
      const csvContent = `question_title,problem_statement,programming_language,difficulty_level,correct_solution
Two Sum,Find two numbers,javascript,easy,"return 1;"`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'coding');
      
      expect(result.warnings).toHaveLength(1);
      expect(result.warnings[0].error).toContain('Solution seems too short');
    });
  });

  describe('Scenario CSV Validation', () => {
    test('should validate correct scenario format', async () => {
      const csvContent = `scenario_title,scenario_description,question,expected_approach,skill_name,difficulty_level
DB Performance,Your database is slow during peak hours. Users are complaining about timeouts,How would you diagnose and fix this?,Analyze query plans check indexes consider caching,Database Optimization,medium`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'scenario');
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.totalRows).toBe(1);
      expect(result.validRows).toBe(1);
    });

    test('should warn about short scenario descriptions', async () => {
      const csvContent = `scenario_title,scenario_description,question,expected_approach,skill_name,difficulty_level
DB Issue,Slow DB,How to fix?,Check indexes,Database,medium`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'scenario');
      
      expect(result.warnings).toHaveLength(2);
      expect(result.warnings[0].error).toContain('Scenario description seems too short');
      expect(result.warnings[1].error).toContain('Expected approach seems too brief');
    });
  });

  describe('Edge Cases', () => {
    test('should handle empty CSV content', async () => {
      const result = await CsvValidationService.validateCsvContent('', 'mcq');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toContain('empty or contains no valid data');
    });

    test('should handle CSV with only headers', async () => {
      const csvContent = 'question,option_a,option_b,option_c,option_d,correct_answer,skill_name,difficulty_level';
      const result = await CsvValidationService.validateCsvContent(csvContent, 'mcq');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toContain('contains only header row');
    });

    test('should handle rows with different column counts', async () => {
      const csvContent = `question,option_a,option_b,option_c,option_d,correct_answer,skill_name,difficulty_level
What is React?,Library,Database,Server,OS,A,React
Another question,Option1,Option2,Option3,Option4,B,JavaScript,easy`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'mcq');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toContain('has 7 columns but header has 8');
    });

    test('should handle CSV with quoted values containing commas', async () => {
      const csvContent = `question,option_a,option_b,option_c,option_d,correct_answer,skill_name,difficulty_level
"What is React, exactly?","A JavaScript library, for UI","A database","A server","An OS",A,React,easy`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'mcq');
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should handle duplicate column headers', async () => {
      const csvContent = `question,question,option_b,option_c,option_d,correct_answer,skill_name,difficulty_level
What is React?,Duplicate,Database,Server,OS,A,React,easy`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'mcq');
      
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThanOrEqual(1);
      expect(result.errors.some(error => error.error.includes('Duplicate column headers'))).toBe(true);
    });

    test('should handle very large CSV files', async () => {
      const headers = 'question,option_a,option_b,option_c,option_d,correct_answer,skill_name,difficulty_level';
      const row = 'Test question,A,B,C,D,A,Test,easy';
      const rows = Array(15000).fill(row); // Exceed MAX_ROWS limit
      const csvContent = [headers, ...rows].join('\n');
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'mcq');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].error).toContain('Too many rows');
    });

    test('should provide helpful suggestions for common errors', async () => {
      const csvContent = `question,option_a,option_b,option_c,option_d,correct_answer,skill_name,difficulty_level
,Library,Database,Server,OS,X,React,impossible`;
      
      const result = await CsvValidationService.validateCsvContent(csvContent, 'mcq');
      
      expect(result.errors).toHaveLength(3);
      expect(result.errors[0].suggestion).toContain('Provide a value for');
      // The order might be different, so let's check if any error has the correct answer suggestion
      const hasCorrectAnswerSuggestion = result.errors.some(error => 
        error.suggestion && error.suggestion.includes('Use one of: A, B, C, D')
      );
      const hasDifficultySuggestion = result.errors.some(error => 
        error.suggestion && error.suggestion.includes('Use one of: easy, medium, hard')
      );
      expect(hasCorrectAnswerSuggestion).toBe(true);
      expect(hasDifficultySuggestion).toBe(true);
    });
  });
});