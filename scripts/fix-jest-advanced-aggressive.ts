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

console.log('='.repeat(60));
console.log('Jest Advanced CSV - Aggressive Fixer');
console.log('='.repeat(60));

const inputPath = path.join(questionsDir, 'jest-advanced.csv');
const outputPath = path.join(outputDir, 'jest-advanced.csv');

try {
  const content = fs.readFileSync(inputPath, 'utf-8');
  const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  console.log(`Original file has ${lines.length} lines`);
  
  const fixedLines = [EXPECTED_HEADER];
  const seenQuestions = new Set<string>();
  let duplicatesRemoved = 0;
  let linesFixed = 0;
  let linesSkipped = 0;
  
  // Process each line (skip original header)
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const lineNumber = i + 1;
    
    try {
      // Parse CSV with aggressive comma handling
      const fields = parseCSVLineAggressive(line);
      
      // Skip empty lines
      if (fields.length === 0 || (fields.length === 1 && fields[0] === '')) {
        continue;
      }
      
      // Fix column count aggressively
      const fixedFields = fixColumnCountAggressive(fields, lineNumber);
      
      if (fixedFields.length !== EXPECTED_COLUMNS) {
        console.log(`Line ${lineNumber}: Skipped - ${fixedFields.length} columns`);
        linesSkipped++;
        continue;
      }
      
      // Check for duplicates using question text
      const questionKey = fixedFields[2]?.toLowerCase().trim() || '';
      if (questionKey && seenQuestions.has(questionKey)) {
        duplicatesRemoved++;
        continue;
      }
      
      if (questionKey) {
        seenQuestions.add(questionKey);
      }
      
      // Clean and validate fields
      const cleanedFields = fixedFields.map((field, index) => {
        return cleanField(field, index);
      });
      
      fixedLines.push(cleanedFields.join(','));
      linesFixed++;
      
    } catch (error) {
      console.log(`Line ${lineNumber}: Error - ${error}`);
      linesSkipped++;
    }
  }
  
  // Write fixed file
  fs.writeFileSync(outputPath, fixedLines.join('\n'), 'utf-8');
  
  console.log(`\n✓ Processing complete:`);
  console.log(`  Original lines: ${lines.length - 1}`);
  console.log(`  Fixed lines: ${linesFixed}`);
  console.log(`  Duplicates removed: ${duplicatesRemoved}`);
  console.log(`  Lines skipped: ${linesSkipped}`);
  console.log(`  Final lines: ${fixedLines.length - 1}`);
  console.log(`  Output: ${outputPath}`);
  
} catch (error) {
  console.error('Error processing file:', error);
}

// Aggressive CSV parser
function parseCSVLineAggressive(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;
  let i = 0;
  
  while (i < line.length) {
    const char = line[i];
    const nextChar = line[i + 1];
    
    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i += 2;
        continue;
      } else {
        inQuotes = !inQuotes;
        i++;
        continue;
      }
    }
    
    if (char === ',' && !inQuotes) {
      fields.push(current);
      current = '';
      i++;
      continue;
    }
    
    current += char;
    i++;
  }
  
  fields.push(current);
  return fields.map(f => f.trim());
}

// Aggressive column fixing
function fixColumnCountAggressive(fields: string[], lineNumber: number): string[] {
  const fieldCount = fields.length;
  
  if (fieldCount === EXPECTED_COLUMNS) {
    return fields;
  }
  
  // If too few columns, pad with empty values
  if (fieldCount < EXPECTED_COLUMNS) {
    const padded = [...fields];
    while (padded.length < EXPECTED_COLUMNS) {
      padded.push('');
    }
    return padded;
  }
  
  // If too many columns, try to merge intelligently
  if (fieldCount > EXPECTED_COLUMNS) {
    const extraCount = fieldCount - EXPECTED_COLUMNS;
    
    // Strategy 1: Merge into question_text (index 2)
    if (fieldCount >= 3) {
      const result = [
        fields[0] || 'Jest',  // skill
        fields[1] || 'Advanced',  // level
      ];
      
      // Merge extra fields into question_text
      const questionStart = 2;
      const questionEnd = questionStart + extraCount;
      const mergedQuestion = fields.slice(questionStart, questionEnd + 1).join(' ');
      result.push(mergedQuestion);
      
      // Add remaining fields
      for (let i = questionEnd + 1; i < fields.length && result.length < EXPECTED_COLUMNS; i++) {
        result.push(fields[i] || '');
      }
      
      // Pad if still short
      while (result.length < EXPECTED_COLUMNS) {
        result.push('');
      }
      
      return result.slice(0, EXPECTED_COLUMNS);
    }
  }
  
  // Fallback: truncate or pad
  const result = fields.slice(0, EXPECTED_COLUMNS);
  while (result.length < EXPECTED_COLUMNS) {
    result.push('');
  }
  
  return result;
}

// Clean individual field
function cleanField(field: string, index: number): string {
  field = field.trim();
  
  // Remove wrapping quotes
  if (field.startsWith('"') && field.endsWith('"') && field.length > 1) {
    field = field.slice(1, -1);
  }
  
  // Unescape quotes
  field = field.replace(/""/g, '"');
  
  // Field-specific cleaning
  switch (index) {
    case 0: // skill
      return field || 'Jest';
    case 1: // level
      return field || 'Advanced';
    case 7: // correct_answer
      if (field && !['A', 'B', 'C', 'D'].includes(field.toUpperCase())) {
        return 'A'; // Default to A if invalid
      }
      return field.toUpperCase() || 'A';
    default:
      // Escape field if needed
      if (field.includes(',') || field.includes('\n') || field.includes('"')) {
        return `"${field.replace(/"/g, '""')}"`;
      }
      return field;
  }
}

console.log('\n' + '='.repeat(60));