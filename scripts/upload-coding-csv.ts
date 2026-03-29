import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials!');
  console.error('   Make sure .env has VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Custom CSV parser handling Multi-line strings and Escaped Quotes natively
function parseCSVContent(content: string): any[] {
  const records: string[][] = [];
  let currentRecord: string[] = [];
  let currentValue = '';
  let inQuotes = false;
  
  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    const nextChar = content[i+1];

    if (char === '\\' && nextChar === '"') {
      currentValue += '"'; // Handle JSON stringified backslash escaping `\"`
      i++; // Skip the quote
    } else if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentValue += '"'; // Handle CSV standard escaping `""`
        i++; // Skip the next quote
      } else {
        inQuotes = !inQuotes; // Toggle quote state
      }
    } else if (char === ',' && !inQuotes) {
      currentRecord.push(currentValue.trim());
      currentValue = '';
    } else if ((char === '\n' || (char === '\r' && nextChar === '\n')) && !inQuotes) {
      currentRecord.push(currentValue.trim());
      if (currentRecord.some(v => v !== '')) records.push(currentRecord);
      currentRecord = [];
      currentValue = '';
      if (char === '\r') i++;
    } else {
      currentValue += char;
    }
  }
  
  // Push trailing record
  if (currentValue || currentRecord.length > 0) {
    currentRecord.push(currentValue.trim());
    if (currentRecord.some(v => v !== '')) records.push(currentRecord);
  }
  
  if (records.length === 0) return [];
  
  const headers = records[0].map(h => h.trim().replace(/^\uFEFF/, ''));
  const mapped: any[] = [];
  
  for (let i = 1; i < records.length; i++) {
    const row = records[i];
    if (row.length === headers.length) {
      const obj: any = {};
      headers.forEach((h, idx) => {
        obj[h] = row[idx];
      });
      mapped.push(obj);
    } else {
      console.log(`Row ${i+1} has length ${row.length}, expected ${headers.length}. Content: ${row[0].substring(0, 30)}...`);
    }
  }
  return mapped;
}

async function uploadFile(filePath: string): Promise<{ uploaded: number; skipped: number; errors: number }> {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const records = parseCSVContent(content);
    
    if (records.length === 0) {
      console.log(`   ❌ ERROR: No records found in file`);
      return { uploaded: 0, skipped: 0, errors: 1 };
    }
    
    console.log(`   📊 Found ${records.length} valid row(s) in CSV`);
    
    // Validate JSON formatting natively before uploading
    const sanitizedRecords = records.map((record, index) => {
      const rowNum = index + 2;
      try {
        if (record.test_cases) JSON.parse(record.test_cases);
      } catch (e) {
        console.warn(`   ⚠️  Row ${rowNum}: test_cases is invalid JSON. Uploading as empty array.`);
        record.test_cases = '[]';
      }
      try {
        if (record.evaluation_criteria) JSON.parse(record.evaluation_criteria);
      } catch (e) {
        console.warn(`   ⚠️  Row ${rowNum}: evaluation_criteria is invalid JSON. Uploading as empty object.`);
        record.evaluation_criteria = '{}';
      }
      return record;
    });

    // Extract skill to check duplicates efficiently
    const skillName = sanitizedRecords[0]?.skill_name;
    
    // Fetch existing titles to prevent duplication
    const { data: existingData, error: fetchError } = await supabase
      .from('coding_problems')
      .select('title')
      .eq('skill_name', skillName);
      
    if (fetchError) {
       console.error(`   ❌ Failed to check for duplicates:`, fetchError.message);
    }

    const existingTitles = new Set(existingData?.map(q => q.title) || []);
    
    // Filter out records that are already in the database
    const newRecords = sanitizedRecords.filter(r => !existingTitles.has(r.title));
    const skippedCount = sanitizedRecords.length - newRecords.length;
    
    if (skippedCount > 0) {
      console.log(`   ⏭️  Skipping ${skippedCount} duplicate questions (Already in database)`);
    }

    if (newRecords.length === 0) {
      console.log(`   ℹ️  All questions in this CSV already exist in the database!`);
      return { uploaded: 0, skipped: skippedCount, errors: 0 };
    }

    console.log(`   ⬆️  Uploading ${newRecords.length} NEW coding questions...`);
    
    // Batch Uploading
    const batchSize = 10;
    let uploaded = 0;
    let errors = 0;
    
    for (let i = 0; i < newRecords.length; i += batchSize) {
      const batch = newRecords.slice(i, i + batchSize);
      
      const { error } = await supabase
        .from('coding_problems')
        .insert(batch);
      
      if (error) {
        console.error(`   ❌ Supabase batch insertion error:`, error.message);
        errors += batch.length;
      } else {
        uploaded += batch.length;
      }
    }
    
    return { uploaded, skipped: skippedCount, errors };

  } catch (error: any) {
    console.error(`   ❌ FILE ERROR:`, error.message);
    return { uploaded: 0, skipped: 0, errors: 1 };
  }
}

async function main() {
  console.log('🚀 CODING QUESTIONS CSV Upload Tool\n');
  console.log('='.repeat(70));
  
  const codingDir = path.join(__dirname, '..', 'coding-questions');
  
  if (!fs.existsSync(codingDir)) {
    console.error('❌ "coding-questions" directory not found! Creating it...');
    fs.mkdirSync(codingDir);
    console.log('   Directory created. Please add CSV files and run again.');
    process.exit(1);
  }
  
  const filesToProcess = fs.readdirSync(codingDir)
    .filter(f => f.endsWith('.csv'))
    .map(f => path.join(codingDir, f))
    .sort();
  
  if (filesToProcess.length === 0) {
    console.error('❌ No .csv files found in "coding-questions" folder.');
    process.exit(1);
  }

  console.log(`📁 Found ${filesToProcess.length} CSV files in coding-questions directory\n`);
  
  let totalUploaded = 0;
  let totalSkipped = 0;
  let totalErrors = 0;
  
  for (const filePath of filesToProcess) {
    const fileName = path.basename(filePath);
    console.log(`\n📄 Processing: ${fileName}`);
    
    const result = await uploadFile(filePath);
    totalUploaded += result.uploaded;
    totalSkipped += result.skipped;
    totalErrors += result.errors;
    
    if (result.uploaded > 0) {
      console.log(`   ✅ Successfully uploaded ${result.uploaded} new coding questions`);
    }
  }
  
  console.log('\n' + '='.repeat(70));
  console.log('📊 UPLOAD SUMMARY');
  console.log('='.repeat(70));
  console.log(`✅ Uploaded:  ${totalUploaded} new coding questions`);
  console.log(`⏭️  Skipped:   ${totalSkipped} duplicates`);
  if (totalErrors > 0) {
    console.log(`❌ Errors:    ${totalErrors} failed inserts`);
  }
  console.log('='.repeat(70) + '\n');
}

main().catch(console.error);
