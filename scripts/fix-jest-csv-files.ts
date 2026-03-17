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

interface JestFileReport {
  fileName: string;
  originalLines: number;
  duplicatesRemoved: number;
  errorLines: number;
  fixedLines: number;
  finalLines: number;
  issues: string[];
}

// Function to properly parse CSV line with quoted fields
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];
    
    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        current += '"';
        i++;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  if (current || line.endsWith(',')) {
    result.push(current.trim());
  }
  
  return result;
}

// Clean and escape field for CSV
function cleanField(field: string): string {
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

// Generate question hash for duplicate detection
function generateQuestionHash(fields: string[]): string {
  if (fields.length < 3) return '';
  
  // Use skill + level + question_text for uniqueness
  const skill = fields[0]?.toLowerCase().trim() || '';
  const level = fields[1]?.toLowerCase().trim() || '';
  const question = fields[2]?.toLowerCase().trim() || '';
  
  return `${skill}|${level}|${question}`;
}

// Fix column count issues
function fixColumnCount(fields: string[], lineNumber: number): { fixed: boolean; fields: string[]; reason: string } {
  const fieldCount = fields.length;
  
  if (fieldCount === EXPECTED_COLUMNS) {
    return { fixed: true, fields, reason: 'Already correct' };
  }
  
  if (fieldCount < EXPECTED_COLUMNS) {
    // Missing columns - pad with empty values
    const paddedFields = [...fields];
    while (paddedFields.length < EXPECTED_COLUMNS) {
      paddedFields.push('');
    }
    return {
      fixed: true,
      fields: paddedFields,
      reason: `Padded ${EXPECTED_COLUMNS - fieldCount} missing columns`
    };
  }
  
  if (fieldCount > EXPECTED_COLUMNS) {
    // Too many columns - try to merge into question_text (index 2)
    const extraCount = fieldCount - EXPECTED_COLUMNS;
    
    if (fieldCount > 3) {
      const fixedFields = [
        fields[0], // skill
        fields[1], // level
      ];
      
      // Merge extra fields into question_text
      const mergeEnd = 2 + extraCount;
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
          reason: `Merged ${extraCount} extra columns into question_text`
        };
      }
    }
  }
  
  return {
    fixed: false,
    fields,
    reason: `Cannot fix: ${fieldCount} columns (expected ${EXPECTED_COLUMNS})`
  };
}

// Process a Jest CSV file
function processJestFile(fileName: string): JestFileReport {
  const report: JestFileReport = {
    fileName,
    originalLines: 0,
    duplicatesRemoved: 0,
    errorLines: 0,
    fixedLines: 0,
    finalLines: 0,
    issues: []
  };
  
  const inputPath = path.join(questionsDir, fileName);
  const outputPath = path.join(outputDir, fileName);
  
  try {
    const content = fs.readFileSync(inputPath, 'utf-8');
    const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    report.originalLines = lines.length - 1; // Exclude header
    
    if (lines.length === 0) {
      report.issues.push('File is empty');
      return report;
    }
    
    // Validate and use header
    const header = lines[0];
    const headerFields = parseCSVLine(header);
    
    if (headerFields.length !== EXPECTED_COLUMNS) {
      report.issues.push(`Invalid header: ${headerFields.length} columns (expected ${EXPECTED_COLUMNS})`);
      // Use expected header
      const fixedLines = [EXPECTED_HEADER];
    } else {
      const fixedLines = [header];
    }
    
    const fixedLines = [EXPECTED_HEADER];
    const seenHashes = new Set<string>();
    
    // Process each data line
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = i + 1;
      
      try {
        const fields = parseCSVLine(line);
        
        // Skip empty lines
        if (fields.length === 1 && fields[0] === '') {
          continue;
        }
        
        // Fix column count if needed
        const fixResult = fixColumnCount(fields, lineNumber);
        
        if (!fixResult.fixed) {
          report.errorLines++;
          report.issues.push(`Line ${lineNumber}: ${fixResult.reason}`);
          continue;
        }
        
        if (fixResult.reason !== 'Already correct') {
          report.fixedLines++;
          report.issues.push(`Line ${lineNumber}: ${fixResult.reason}`);
        }
        
        // Check for duplicates
        const questionHash = generateQuestionHash(fixResult.fields);
        if (questionHash && seenHashes.has(questionHash)) {
          report.duplicatesRemoved++;
          report.issues.push(`Line ${lineNumber}: Duplicate question removed`);
          continue;
        }
        
        if (questionHash) {
          seenHashes.add(questionHash);
        }
        
        // Clean and add to output
        const cleanedFields = fixResult.fields.map(cleanField);
        fixedLines.push(cleanedFields.join(','));
        
      } catch (error) {
        report.errorLines++;
        report.issues.push(`Line ${lineNumber}: Parse error - ${error}`);
      }
    }
    
    report.finalLines = fixedLines.length - 1; // Exclude header
    
    // Write fixed file
    fs.writeFileSync(outputPath, fixedLines.join('\n'), 'utf-8');
    
    console.log(`\n✓ Processed: ${fileName}`);
    console.log(`  Original lines: ${report.originalLines}`);
    console.log(`  Duplicates removed: ${report.duplicatesRemoved}`);
    console.log(`  Error lines: ${report.errorLines}`);
    console.log(`  Fixed lines: ${report.fixedLines}`);
    console.log(`  Final lines: ${report.finalLines}`);
    console.log(`  Output: ${outputPath}`);
    
  } catch (error) {
    report.issues.push(`File processing error: ${error}`);
    console.error(`\n✗ Error processing ${fileName}:`, error);
  }
  
  return report;
}

// Main execution
console.log('='.repeat(60));
console.log('Jest CSV Files Fixer');
console.log('='.repeat(60));
console.log(`\nInput directory: ${questionsDir}`);
console.log(`Output directory: ${outputDir}\n`);

// Process Jest files
const jestFiles = [
  'jest-beginner.csv',
  'jest-intermediate.csv', 
  'jest-advanced.csv'
].filter(file => fs.existsSync(path.join(questionsDir, file)));

console.log(`Found ${jestFiles.length} Jest CSV files to process\n`);

const reports: JestFileReport[] = [];

for (const fileName of jestFiles) {
  const report = processJestFile(fileName);
  reports.push(report);
}

// Summary report
console.log('\n' + '='.repeat(60));
console.log('SUMMARY REPORT');
console.log('='.repeat(60));

const totalOriginal = reports.reduce((sum, r) => sum + r.originalLines, 0);
const totalDuplicates = reports.reduce((sum, r) => sum + r.duplicatesRemoved, 0);
const totalErrors = reports.reduce((sum, r) => sum + r.errorLines, 0);
const totalFixed = reports.reduce((sum, r) => sum + r.fixedLines, 0);
const totalFinal = reports.reduce((sum, r) => sum + r.finalLines, 0);

console.log(`\nTotal original lines: ${totalOriginal}`);
console.log(`Total duplicates removed: ${totalDuplicates}`);
console.log(`Total error lines: ${totalErrors}`);
console.log(`Total fixed lines: ${totalFixed}`);
console.log(`Total final lines: ${totalFinal}`);

// Detailed issues
console.log('\n' + '-'.repeat(60));
console.log('Issues by file:');
console.log('-'.repeat(60));

reports.forEach(report => {
  if (report.issues.length > 0) {
    console.log(`\n${report.fileName}:`);
    report.issues.slice(0, 10).forEach(issue => {
      console.log(`  • ${issue}`);
    });
    if (report.issues.length > 10) {
      console.log(`  ... and ${report.issues.length - 10} more issues`);
    }
  }
});

// Save detailed report
const reportPath = path.join(process.cwd(), 'JEST_CSV_FIX_REPORT.json');
fs.writeFileSync(reportPath, JSON.stringify(reports, null, 2), 'utf-8');
console.log(`\nDetailed report saved to: ${reportPath}`);

console.log('\n' + '='.repeat(60));
console.log('Jest CSV processing complete!');
console.log('='.repeat(60));