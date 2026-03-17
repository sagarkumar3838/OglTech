import * as fs from 'fs';
import * as path from 'path';
import Papa from 'papaparse';

const csvPath = path.join(process.cwd(), 'questions', 'java-intermediate.csv');

console.log('🔧 Fixing Java Intermediate CSV...\n');

// Read the file
const rawContent = fs.readFileSync(csvPath, 'utf-8');

// Parse with papaparse (handles multiline fields and quotes)
const parsed = Papa.parse(rawContent, {
  header: true,
  skipEmptyLines: true,
  quoteChar: '"',
  escapeChar: '"',
});

console.log(`📊 Parsed ${parsed.data.length} rows`);

if (parsed.errors.length > 0) {
  console.log(`⚠️  ${parsed.errors.length} parsing errors found`);
  parsed.errors.slice(0, 5).forEach(err => {
    console.log(`   Row ${err.row}: ${err.message}`);
  });
}

// Remove duplicates
const seen = new Set<string>();
const uniqueData = parsed.data.filter((row: any) => {
  const key = `${row.skill}-${row.level}-${row.question_text}`;
  if (seen.has(key)) {
    return false;
  }
  seen.add(key);
  return true;
});

console.log(`🗑️  Removed ${parsed.data.length - uniqueData.length} duplicates`);

// Validate and clean data
const cleanData = uniqueData.map((row: any) => {
  return {
    skill: 'Java',
    level: 'Intermediate',
    question_text: (row.question_text || '').trim(),
    option_a: (row.option_a || '').trim(),
    option_b: (row.option_b || '').trim(),
    option_c: (row.option_c || '').trim(),
    option_d: (row.option_d || '').trim(),
    correct_answer: (row.correct_answer || '').trim().toUpperCase(),
    explanation: (row.explanation || '').trim(),
    topic: (row.topic || '').trim(),
    mdn_link: (row.mdn_link || '').trim(),
    youtube_english: (row.youtube_english || '').trim(),
    youtube_hindi: (row.youtube_hindi || '').trim(),
    youtube_kannada: (row.youtube_kannada || '').trim(),
    youtube_tamil: (row.youtube_tamil || '').trim(),
    youtube_telugu: (row.youtube_telugu || '').trim(),
  };
}).filter((row: any) => {
  // Only keep valid questions
  return row.question_text && 
         row.option_a && 
         row.option_b && 
         row.option_c && 
         row.option_d &&
         ['A', 'B', 'C', 'D'].includes(row.correct_answer);
});

console.log(`✅ ${cleanData.length} valid questions after cleaning`);

// Generate clean CSV
const cleanCsv = Papa.unparse(cleanData, {
  quotes: true,
  quoteChar: '"',
  escapeChar: '"',
  header: true,
});

// Write fixed file
fs.writeFileSync(csvPath, cleanCsv, 'utf-8');

console.log(`\n✨ Fixed CSV written to: ${csvPath}`);
console.log(`📝 Total questions: ${cleanData.length}`);
