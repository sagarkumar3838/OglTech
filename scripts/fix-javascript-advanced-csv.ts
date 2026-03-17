import * as fs from 'fs';
import * as path from 'path';

const csvPath = path.join(process.cwd(), 'questions', 'javascript-advanced.csv');

// Read the file
const content = fs.readFileSync(csvPath, 'utf-8');
const lines = content.split('\n').filter(line => line.trim());

console.log(`Total lines: ${lines.length}`);

// Parse header
const header = lines[0];
const expectedColumns = 16;

console.log(`Header: ${header}`);
console.log(`Expected columns: ${expectedColumns}\n`);

// Function to properly parse CSV line with quoted fields
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
      current += char;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  if (current) {
    result.push(current);
  }
  
  return result;
}

// Function to escape and clean field
function cleanField(field: string): string {
  // Remove leading/trailing quotes if present
  field = field.trim();
  if (field.startsWith('"') && field.endsWith('"')) {
    field = field.slice(1, -1);
  }
  
  // Escape internal quotes
  field = field.replace(/"/g, '""');
  
  // If field contains comma, newline, or quote, wrap in quotes
  if (field.includes(',') || field.includes('\n') || field.includes('"')) {
    return `"${field}"`;
  }
  
  return field;
}

const fixedLines: string[] = [header];
let errorCount = 0;

for (let i = 1; i < lines.length; i++) {
  const line = lines[i];
  const fields = parseCSVLine(line);
  
  if (fields.length !== expectedColumns) {
    console.log(`Line ${i + 1}: ${fields.length} columns (expected ${expectedColumns})`);
    console.log(`Content: ${line.substring(0, 100)}...`);
    errorCount++;
    
    // Try to fix common issues
    if (fields.length < expectedColumns) {
      // Missing columns - pad with empty values
      while (fields.length < expectedColumns) {
        fields.push('');
      }
      console.log(`  → Fixed by padding with empty columns`);
    } else if (fields.length > expectedColumns) {
      // Too many columns - likely unescaped commas in text
      // Try to merge fields intelligently
      console.log(`  → Skipping - needs manual review`);
      continue;
    }
  }
  
  // Clean and rebuild line
  const cleanedFields = fields.map(cleanField);
  fixedLines.push(cleanedFields.join(','));
}

console.log(`\nTotal errors found: ${errorCount}`);
console.log(`Fixed lines: ${fixedLines.length - 1}`);

// Write fixed file
const outputPath = path.join(process.cwd(), 'questions', 'javascript-advanced-fixed.csv');
fs.writeFileSync(outputPath, fixedLines.join('\n'), 'utf-8');

console.log(`\nFixed file written to: ${outputPath}`);
