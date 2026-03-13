import * as fs from 'fs';
import * as path from 'path';

const inputFile = path.join(__dirname, '..', 'questions', 'go-beginner.csv');
const outputFile = path.join(__dirname, '..', 'questions', 'go-beginner-fixed.csv');

// Read the file
const content = fs.readFileSync(inputFile, 'utf-8');
const lines = content.split(/\r?\n/).filter(line => line.trim());

console.log(`📄 Processing ${lines.length} lines from go-beginner.csv\n`);

// Add proper header
const header = 'skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu';

const outputLines = [header];

// Process each line
for (const line of lines) {
  // Parse CSV line (handle quoted fields)
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"' && (i === 0 || line[i-1] === ',')) {
      inQuotes = true;
    } else if (char === '"' && inQuotes && (i === line.length - 1 || line[i+1] === ',')) {
      inQuotes = false;
      fields.push(current);
      current = '';
    } else if (char === ',' && !inQuotes) {
      if (current || !inQuotes) {
        // Skip this comma
      }
    } else if (!(char === ',' && line[i-1] === '"' && !inQuotes)) {
      current += char;
    }
  }
  
  if (current) fields.push(current);
  
  // Expected format from the file:
  // 0: skill (Go)
  // 1: level (Basic)
  // 2: question_text
  // 3: concept1 (option_a)
  // 4: concept2 (option_b)
  // 5: concept3 (option_c)
  // 6: correct_answer
  // 7: explanation
  // 8: topic
  // 9: mdn_link
  // 10: youtube_english
  // 11: youtube_hindi
  // 12: youtube_kannada
  // 13: youtube_tamil
  // 14: youtube_telugu
  
  if (fields.length >= 15) {
    // Map to correct format
    const skill = 'Go';
    const level = 'Basic';
    const question_text = fields[2];
    const option_a = fields[3];
    const option_b = fields[4];
    const option_c = fields[5];
    const option_d = fields[6]; // This might be the correct answer letter
    const correct_answer = fields[6]; // Letter A, B, C, or D
    const explanation = fields[7];
    const topic = fields[8];
    const mdn_link = fields[9];
    const youtube_english = fields[10];
    const youtube_hindi = fields[11];
    const youtube_kannada = fields[12];
    const youtube_tamil = fields[13];
    const youtube_telugu = fields[14];
    
    // Build CSV line with proper escaping
    const escapeCsv = (str: string) => {
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    
    const outputLine = [
      skill,
      level,
      escapeCsv(question_text),
      escapeCsv(option_a),
      escapeCsv(option_b),
      escapeCsv(option_c),
      escapeCsv(option_d),
      correct_answer,
      escapeCsv(explanation),
      escapeCsv(topic),
      mdn_link,
      youtube_english,
      youtube_hindi,
      youtube_kannada,
      youtube_tamil,
      youtube_telugu
    ].join(',');
    
    outputLines.push(outputLine);
  }
}

// Write output
fs.writeFileSync(outputFile, outputLines.join('\n'), 'utf-8');

console.log(`✅ Fixed CSV written to: go-beginner-fixed.csv`);
console.log(`📊 Total questions: ${outputLines.length - 1}`);
console.log(`\n🚀 Now you can upload using: npm run upload-csv`);
