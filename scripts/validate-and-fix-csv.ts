import * as fs from 'fs';
import * as path from 'path';

interface ValidationIssue {
  line: number;
  field: string;
  issue: string;
  severity: 'error' | 'warning';
}

interface FileReport {
  fileName: string;
  valid: boolean;
  totalLines: number;
  validLines: number;
  issues: ValidationIssue[];
  fixed: boolean;
}

const EXPECTED_COLUMNS = 16;
const COLUMN_NAMES = [
  'skill',
  'level',
  'question_text',
  'option_a',
  'option_b',
  'option_c',
  'option_d',
  'correct_answer',
  'explanation',
  'topic',
  'mdn_link',
  'youtube_english',
  'youtube_hindi',
  'youtube_kannada',
  'youtube_tamil',
  'youtube_telugu'
];

const VALID_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const VALID_ANSWERS = ['A', 'B', 'C', 'D'];

class CSVValidator {
  private issues: ValidationIssue[] = [];
  
  // Parse CSV line with proper quote handling
  parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];
      
      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current);
    return result.map(f => this.cleanField(f));
  }
  
  // Clean field value
  cleanField(field: string): string {
    field = field.trim();
    if (field.startsWith('"') && field.endsWith('"')) {
      field = field.slice(1, -1);
    }
    return field.replace(/""/g, '"');
  }
  
  // Escape field for CSV output
  escapeField(field: string): string {
    field = field.replace(/"/g, '""');
    if (field.includes(',') || field.includes('\n') || field.includes('"')) {
      return `"${field}"`;
    }
    return field;
  }
  
  // Validate field content
  validateField(lineNum: number, fieldName: string, value: string, index: number): boolean {
    let isValid = true;
    
    // Check for empty required fields
    if (!value && index < 10) {
      this.issues.push({
        line: lineNum,
        field: fieldName,
        issue: 'Required field is empty',
        severity: 'error'
      });
      isValid = false;
    }
    
    // Validate specific fields
    switch (fieldName) {
      case 'level':
        if (value && !VALID_LEVELS.includes(value)) {
          this.issues.push({
            line: lineNum,
            field: fieldName,
            issue: `Invalid level "${value}". Must be: ${VALID_LEVELS.join(', ')}`,
            severity: 'error'
          });
          isValid = false;
        }
        break;
        
      case 'correct_answer':
        if (value && !VALID_ANSWERS.includes(value.toUpperCase())) {
          this.issues.push({
            line: lineNum,
            field: fieldName,
            issue: `Invalid answer "${value}". Must be: ${VALID_ANSWERS.join(', ')}`,
            severity: 'error'
          });
          isValid = false;
        }
        break;
        
      case 'question_text':
        if (value && value.length < 10) {
          this.issues.push({
            line: lineNum,
            field: fieldName,
            issue: 'Question text is too short',
            severity: 'warning'
          });
        }
        break;
        
      case 'option_a':
      case 'option_b':
      case 'option_c':
      case 'option_d':
        if (value && value.length < 1) {
          this.issues.push({
            line: lineNum,
            field: fieldName,
            issue: 'Option is empty',
            severity: 'error'
          });
          isValid = false;
        }
        break;
    }
    
    return isValid;
  }
  
  // Validate and fix a CSV file
  validateFile(filePath: string): FileReport {
    this.issues = [];
    
    const fileName = path.basename(filePath);
    const report: FileReport = {
      fileName,
      valid: true,
      totalLines: 0,
      validLines: 0,
      issues: [],
      fixed: false
    };
    
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n').filter(line => line.trim());
      
      report.totalLines = lines.length - 1; // Exclude header
      
      if (lines.length === 0) {
        report.valid = false;
        this.issues.push({
          line: 0,
          field: 'file',
          issue: 'File is empty',
          severity: 'error'
        });
        report.issues = this.issues;
        return report;
      }
      
      // Validate header
      const header = this.parseCSVLine(lines[0]);
      if (header.length !== EXPECTED_COLUMNS) {
        report.valid = false;
        this.issues.push({
          line: 1,
          field: 'header',
          issue: `Invalid header: ${header.length} columns (expected ${EXPECTED_COLUMNS})`,
          severity: 'error'
        });
      }
      
      // Validate each data line
      const fixedLines: string[] = [lines[0]];
      
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        const lineNum = i + 1;
        const fields = this.parseCSVLine(line);
        
        // Check column count
        if (fields.length !== EXPECTED_COLUMNS) {
          report.valid = false;
          this.issues.push({
            line: lineNum,
            field: 'structure',
            issue: `Wrong column count: ${fields.length} (expected ${EXPECTED_COLUMNS})`,
            severity: 'error'
          });
          
          // Attempt to fix
          const fixedFields = this.attemptFixColumns(fields);
          if (fixedFields.length === EXPECTED_COLUMNS) {
            fixedLines.push(fixedFields.map(f => this.escapeField(f)).join(','));
            report.fixed = true;
          }
          continue;
        }
        
        // Validate each field
        let lineValid = true;
        for (let j = 0; j < fields.length; j++) {
          const fieldValid = this.validateField(lineNum, COLUMN_NAMES[j], fields[j], j);
          if (!fieldValid) {
            lineValid = false;
            report.valid = false;
          }
        }
        
        if (lineValid) {
          report.validLines++;
        }
        
        // Add to fixed lines
        fixedLines.push(fields.map(f => this.escapeField(f)).join(','));
      }
      
      report.issues = this.issues;
      
      // Save fixed file if there were issues
      if (!report.valid && report.fixed) {
        const outputDir = path.join(path.dirname(filePath), '..', 'questions-fixed');
        if (!fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }
        const outputPath = path.join(outputDir, fileName);
        fs.writeFileSync(outputPath, fixedLines.join('\n'), 'utf-8');
      }
      
    } catch (error) {
      report.valid = false;
      this.issues.push({
        line: 0,
        field: 'file',
        issue: `File read error: ${error}`,
        severity: 'error'
      });
      report.issues = this.issues;
    }
    
    return report;
  }
  
  // Attempt to fix column count issues
  attemptFixColumns(fields: string[]): string[] {
    if (fields.length < EXPECTED_COLUMNS) {
      // Pad with empty values
      return [...fields, ...Array(EXPECTED_COLUMNS - fields.length).fill('')];
    } else if (fields.length > EXPECTED_COLUMNS) {
      // Try to merge into question_text (index 2)
      const extraCount = fields.length - EXPECTED_COLUMNS;
      const fixed = [
        fields[0], // skill
        fields[1], // level
        fields.slice(2, 2 + extraCount + 1).join(','), // merged question
        ...fields.slice(2 + extraCount + 1)
      ];
      return fixed;
    }
    return fields;
  }
}

// Main execution
const questionsDir = path.join(process.cwd(), 'questions');
const validator = new CSVValidator();

console.log('='.repeat(70));
console.log('CSV Validator and Fixer');
console.log('='.repeat(70));
console.log();

// Get target file from command line or process all
const targetFile = process.argv[2];

if (targetFile) {
  // Validate single file
  const filePath = path.join(questionsDir, targetFile);
  if (!fs.existsSync(filePath)) {
    console.error(`Error: File not found: ${filePath}`);
    process.exit(1);
  }
  
  console.log(`Validating: ${targetFile}\n`);
  const report = validator.validateFile(filePath);
  
  console.log(`Status: ${report.valid ? '✓ VALID' : '✗ INVALID'}`);
  console.log(`Total lines: ${report.totalLines}`);
  console.log(`Valid lines: ${report.validLines}`);
  console.log(`Issues: ${report.issues.length}`);
  
  if (report.issues.length > 0) {
    console.log('\nIssues found:');
    report.issues.forEach(issue => {
      const icon = issue.severity === 'error' ? '✗' : '⚠';
      console.log(`  ${icon} Line ${issue.line} [${issue.field}]: ${issue.issue}`);
    });
  }
  
  if (report.fixed) {
    console.log('\n✓ Fixed file saved to: questions-fixed/' + targetFile);
  }
  
} else {
  // Validate all files
  const csvFiles = fs.readdirSync(questionsDir)
    .filter(file => file.endsWith('.csv') && !file.endsWith('.backup'));
  
  console.log(`Found ${csvFiles.length} CSV files\n`);
  
  const reports: FileReport[] = [];
  
  for (const fileName of csvFiles) {
    const filePath = path.join(questionsDir, fileName);
    const report = validator.validateFile(filePath);
    reports.push(report);
    
    const status = report.valid ? '✓' : '✗';
    const issues = report.issues.filter(i => i.severity === 'error').length;
    console.log(`${status} ${fileName}: ${report.validLines}/${report.totalLines} valid (${issues} errors)`);
  }
  
  // Summary
  console.log('\n' + '='.repeat(70));
  console.log('SUMMARY');
  console.log('='.repeat(70));
  
  const totalFiles = reports.length;
  const validFiles = reports.filter(r => r.valid).length;
  const fixedFiles = reports.filter(r => r.fixed).length;
  const totalIssues = reports.reduce((sum, r) => sum + r.issues.length, 0);
  
  console.log(`\nTotal files: ${totalFiles}`);
  console.log(`Valid files: ${validFiles}`);
  console.log(`Fixed files: ${fixedFiles}`);
  console.log(`Total issues: ${totalIssues}`);
  
  // Save report
  const reportPath = path.join(process.cwd(), 'CSV_VALIDATION_REPORT.json');
  fs.writeFileSync(reportPath, JSON.stringify(reports, null, 2), 'utf-8');
  console.log(`\nDetailed report: ${reportPath}`);
}

console.log('\n' + '='.repeat(70));
