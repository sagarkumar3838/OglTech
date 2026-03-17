import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import Papa from 'papaparse';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function uploadCSV(csvFilePath: string) {
  console.log(`\n📂 Processing: ${csvFilePath}`);
  
  if (!fs.existsSync(csvFilePath)) {
    console.error(`❌ File not found: ${csvFilePath}`);
    return;
  }

  const content = fs.readFileSync(csvFilePath, 'utf-8');
  
  const parsed = Papa.parse(content, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim().toLowerCase(),
  });

  if (parsed.errors.length > 0) {
    console.log(`⚠️  ${parsed.errors.length} parsing errors`);
  }

  console.log(`📊 Found ${parsed.data.length} questions`);

  let uploaded = 0;
  let skipped = 0;
  let errors = 0;

  for (const row of parsed.data as any[]) {
    try {
      // Validate required fields
      if (!row.question_text || !row.correct_answer) {
        skipped++;
        continue;
      }

      // Check if question already exists (use lowercase for comparison)
      const { data: existing } = await supabase
        .from('practice_questions')
        .select('id')
        .eq('question_text', row.question_text)
        .eq('skill', row.skill?.toLowerCase())
        .single();

      if (existing) {
        skipped++;
        continue;
      }

      // Insert question
      const { error } = await supabase
        .from('practice_questions')
        .insert({
          skill: row.skill?.toLowerCase(), // Always lowercase to prevent duplicates
          level: row.level?.toLowerCase(), // Always lowercase for consistency
          question_type: 'single', // Use 'single' for MCQ with one correct answer
          question_text: row.question_text,
          option_a: row.option_a,
          option_b: row.option_b,
          option_c: row.option_c,
          option_d: row.option_d,
          correct_answer: row.correct_answer?.toUpperCase(),
          explanation: row.explanation || '',
          topic: row.topic || '',
          mdn_link: row.mdn_link || null,
          youtube_english: row.youtube_english || null,
          youtube_hindi: row.youtube_hindi || null,
          youtube_kannada: row.youtube_kannada || null,
          youtube_tamil: row.youtube_tamil || null,
          youtube_telugu: row.youtube_telugu || null,
        });

      if (error) {
        console.error(`❌ Error: ${error.message}`);
        errors++;
      } else {
        uploaded++;
      }
    } catch (err: any) {
      console.error(`❌ Exception: ${err.message}`);
      errors++;
    }
  }

  console.log(`\n✅ Uploaded: ${uploaded}`);
  console.log(`⏭️  Skipped (duplicates): ${skipped}`);
  console.log(`❌ Errors: ${errors}`);
}

// Get CSV file path from command line argument
const csvPath = process.argv[2];

if (!csvPath) {
  console.error('❌ Usage: npx tsx scripts/upload-single-csv.ts <path-to-csv>');
  process.exit(1);
}

uploadCSV(csvPath)
  .then(() => {
    console.log('\n🎉 Upload complete!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('\n❌ Upload failed:', err);
    process.exit(1);
  });
