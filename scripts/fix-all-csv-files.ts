import * as fs from 'fs';
import * as path from 'path';

const questionsDir = path.join(process.cwd(), 'questions');
const outputDir = path.join(process.cwd(), 'questions-fixed');

// Ensure output directory exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const EXPECTED_COLUMNS = 16;
const EXPECTED_HEADER = 'skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu';

interface ParseResult {
  fileName: string;
  totalLines: number;
  errorLines: number;
  fixedLines: number;
  skippedLines: number;
  errors: string[];
}

// Advanced CSV parser that handles quoted fields with commas
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  let i = 0;
  
  while (i < line.length) {
    const char = line[i];
    const nextChar = line[i + 1];
    
    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        current += '"';
        i += 2;
        continue;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
        i++;
        continue;
      }
    }
    
    if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
      i++;
      continue;
    }
    
    current += char;
    i++;
  }
  
  // Add last field
  if (current || line.endsWith(',')) {
    result.push(current.trim());
  }
  
  return result;
}

// Clean and escape field for CSV
function cleanField(field: string): string {
  // Remove leading/trailing whitespace
  field = field.trim();
  
  // Remove wrapping quotes if present
  if (field.startsWith('"') && field.endsWith('"') && field.length > 1) {
    field = field.slice(1, -1);
  }
  
  // Unescape doubled quotes
  field = field.replace(/""/g, '"');
  
  // Escape quotes by doubling them
  field = field.replace(/"/g, '""');
  
  // Wrap in quotes if contains comma, newline, or quote
  if (field.includes(',') || field.includes('\n') || field.includes('"') || field.includes('\r')) {
    return `"${field}"`;
  }
  
  return field;
}

// Attempt to fix a malformed line
function attemptFix(fields: string[], lineNumber: number, originalLine: string): { fixed: boolean; fields: string[]; reason: string } {
  const fieldCount = fields.length;
  
  // Case 1: Missing columns - pad with empty values
  if (fieldCount < EXPECTED_COLUMNS) {
    const missingCount = EXPECTED_COLUMNS - fieldCount;
    const paddedFields = [...fields];
    
    // Add empty values at the end
    for (let i = 0; i < missingCount; i++) {
      paddedFields.push('');
    }
    
    return {
      fixed: true,
      fields: paddedFields,
      reason: `Padded ${missingCount} missing column(s)`
    };
  }
  
  // Case 2: Too many columns - try to merge fields intelligently
  if (fieldCount > EXPECTED_COLUMNS) {
    const extraCount = fieldCount - EXPECTED_COLUMNS;
    
    // Strategy: Merge extra fields into the question_text (field index 2)
    // This is the most likely field to contain unescaped commas
    if (fieldCount > 3) {
      const fixedFields = [
        fields[0], // skill
        fields[1], // level
      ];
      
      // Merge fields from index 2 to (fieldCount - 14) into question_text
      const mergeEnd = fieldCount - 14;
      const mergedQuestion = fields.slice(2, mergeEnd + 1).join(',');
      fixedFields.push(mergedQuestion);
      
      // Add remaining fields
      for (let i = mergeEnd + 1; i < fields.length; i++) {
        fixedFields.push(fields[i]);
      }
      
      if (fixedFields.length === EXPECTED_COLUMNS) {
        return {
          fixed: true,
          fields: fixedFields,
          reason: `Merged ${extraCount} extra column(s) into question_text`
        };
      }
    }
    
    // Alternative strategy: Merge into explanation field (index 8)
    if (fieldCount > 9) {
      const fixedFields = fields.slice(0, 8);
      const mergeStart = 8;
      const mergeEnd = fieldCount - 8;
      const mergedExplanation = fields.slice(mergeStart, mergeEnd + 1).join(',');
      fixedFields.push(mergedExplanation);
      
      // Add remaining fields
      for (let i = mergeEnd + 1; i < fields.length; i++) {
        fixedFields.push(fields[i]);
      }
      
      if (fixedFields.length === EXPECTED_COLUMNS) {
        return {
          fixed: true,
          fields: fixedFields,
          reason: `Merged ${extraCount} extra column(s) into explanation`
        };
      }
    }
  }
  
  return {
    fixed: false,
    fields,
    reason: `Cannot auto-fix: ${fieldCount} columns (expected ${EXPECTED_COLUMNS})`
  };
}

// Process a single CSV file
function processCSVFile(fileName: string): ParseResult {
  const result: ParseResult = {
    fileName,
    totalLines: 0,
    errorLines: 0,
    fixedLines: 0,
    skippedLines: 0,
    errors: []
  };
  
  const inputPath = path.join(questionsDir, fileName);
  const outputPath = path.join(outputDir, fileName);
  
  try {
    const content = fs.readFileSync(inputPath, 'utf-8');
    const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    result.totalLines = lines.length;
    
    if (lines.length === 0) {
      result.errors.push('File is empty');
      return result;
    }
    
    // Validate header
    const header = lines[0];
    const headerFields = parseCSVLine(header);
    
    if (headerFields.length !== EXPECTED_COLUMNS) {
      result.errors.push(`Invalid header: ${headerFields.length} columns (expected ${EXPECTED_COLUMNS})`);
      return result;
    }
    
    const fixedLines: string[] = [header];
    
    // Process each data line
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = i + 1;
      
      try {
        const fields = parseCSVLine(line);
        
        if (fields.length === EXPECTED_COLUMNS) {
          // Line is valid
          const cleanedFields = fields.map(cleanField);
          fixedLines.push(cleanedFields.join(','));
        } else {
          // Line has errors - attempt to fix
          result.errorLines++;
          
          const fixResult = attemptFix(fields, lineNumber, line);
          
          if (fixResult.fixed) {
            const cleanedFields = fixResult.fields.map(cleanField);
            fixedLines.push(cleanedFields.join(','));
            result.fixedLines++;
            result.errors.push(`Line ${lineNumber}: ${fixResult.reason}`);
          } else {
            result.skippedLines++;
            result.errors.push(`Line ${lineNumber}: SKIPPED - ${fixResult.reason}`);
          }
        }
      } catch (error) {
        result.errorLines++;
        result.skippedLines++;
        result.errors.push(`Line ${lineNumber}: Parse error - ${error}`);
      }
    }
    
    // Write fixed file
    fs.writeFileSync(outputPath, fixedLines.join('\n'), 'utf-8');
    
    console.log(`\n✓ Processed: ${fileName}`);
    console.log(`  Total lines: ${result.totalLines}`);
    console.log(`  Error lines: ${result.errorLines}`);
    console.log(`  Fixed lines: ${result.fixedLines}`);
    console.log(`  Skipped lines: ${result.skippedLines}`);
    console.log(`  Output: ${outputPath}`);
    
  } catch (error) {
    result.errors.push(`File processing error: ${error}`);
    console.error(`\n✗ Error processing ${fileName}:`, error);
  }
  
  return result;
}

// Main execution
console.log('='.repeat(60));
console.log('CSV File Fixer - Universal CSV Parser and Validator');
console.log('='.repeat(60));
console.log(`\nInput directory: ${questionsDir}`);
console.log(`Output directory: ${outputDir}`);
console.log(`Expected columns: ${EXPECTED_COLUMNS}\n`);

// Get all CSV files
const csvFiles = fs.readdirSync(questionsDir)
  .filter(file => file.endsWith('.csv') && !file.endsWith('.backup'));

console.log(`Found ${csvFiles.length} CSV files to process\n`);

const results: ParseResult[] = [];

// Process each file
for (const fileName of csvFiles) {
  const result = processCSVFile(fileName);
  results.push(result);
}

// Summary report
console.log('\n' + '='.repeat(60));
console.log('SUMMARY REPORT');
console.log('='.repeat(60));

const totalFiles = results.length;
const filesWithErrors = results.filter(r => r.errorLines > 0).length;
const totalErrors = results.reduce((sum, r) => sum + r.errorLines, 0);
const totalFixed = results.reduce((sum, r) => sum + r.fixedLines, 0);
const totalSkipped = results.reduce((sum, r) => sum + r.skippedLines, 0);

console.log(`\nTotal files processed: ${totalFiles}`);
console.log(`Files with errors: ${filesWithErrors}`);
console.log(`Total error lines: ${totalErrors}`);
console.log(`Total fixed lines: ${totalFixed}`);
console.log(`Total skipped lines: ${totalSkipped}`);

// Files with most errors
console.log('\n' + '-'.repeat(60));
console.log('Files with most errors:');
console.log('-'.repeat(60));

const sortedByErrors = [...results]
  .filter(r => r.errorLines > 0)
  .sort((a, b) => b.errorLines - a.errorLines)
  .slice(0, 10);

sortedByErrors.forEach((r, index) => {
  console.log(`${index + 1}. ${r.fileName}: ${r.errorLines} errors (${r.fixedLines} fixed, ${r.skippedLines} skipped)`);
});

// Save detailed report
const reportPath = path.join(process.cwd(), 'CSV_FIX_REPORT.json');
fs.writeFileSync(reportPath, JSON.stringify(results, null, 2), 'utf-8');
console.log(`\nDetailed report saved to: ${reportPath}`);

console.log('\n' + '='.repeat(60));
console.log('Processing complete!');
console.log('='.repeat(60));
