import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

interface QuestionRecord {
  skill: string;
  level: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  correct_answers?: string[];
  question_type?: 'single' | 'multiple';
  explanation: string;
  topic: string;
  mdn_link?: string;
  youtube_english?: string;
  youtube_hindi?: string;
  youtube_kannada?: string;
  youtube_tamil?: string;
  youtube_telugu?: string;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim().replace(/^"|"$/g, ''));
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim().replace(/^"|"$/g, ''));
  return result;
}

function parseCSVContent(content: string): any[] {
  const lines = content.split(/\r?\n/).filter(line => line.trim());
  
  if (lines.length === 0) return [];
  
  const headers = parseCSVLine(lines[0]);
  const records: any[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    
    if (values.length === headers.length) {
      const record: any = {};
      headers.forEach((header, index) => {
        record[header] = values[index];
      });
      records.push(record);
    }
  }
  
  return records;
}

function parseCorrectAnswer(answerStr: string): { answers: string[]; type: 'single' | 'multiple' } {
  if (!answerStr) {
    return { answers: ['A'], type: 'single' };
  }
  
  const cleaned = answerStr.trim().toUpperCase();
  let answers: string[] = [];
  
  if (cleaned.includes(',')) {
    answers = cleaned.split(',').map(a => a.trim()).filter(a => a);
  } else if (cleaned.includes('|')) {
    answers = cleaned.split('|').map(a => a.trim()).filter(a => a);
  } else if (cleaned.includes(' ')) {
    answers = cleaned.split(/\s+/).map(a => a.trim()).filter(a => a);
  } else {
    answers = [cleaned];
  }
  
  const validAnswers = answers.filter(a => ['A', 'B', 'C', 'D'].includes(a));
  
  if (validAnswers.length === 0) {
    return { answers: ['A'], type: 'single' };
  }
  
  return {
    answers: validAnswers,
    type: validAnswers.length > 1 ? 'multiple' : 'single'
  };
}

async function getExistingQuestions(skill: string, level: string): Promise<Map<string, any>> {
  try {
    const { data, error } = await supabase
      .from('practice_questions')
      .select('id, question_text')
      .eq('skill', skill)
      .eq('level', level);
    
    if (error) {
      console.error('   ⚠️  Error fetching existing questions:', error.message);
      return new Map();
    }
    
    const questionMap = new Map();
    data?.forEach(q => {
      questionMap.set(q.question_text, q.id);
    });
    
    return questionMap;
  } catch (error: any) {
    console.error('   ⚠️  Error fetching existing questions:', error.message);
    return new Map();
  }
}

async function uploadFile(filePath: string, skill: string, level: string): Promise<{ inserted: number; updated: number; errors: number }> {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const records = parseCSVContent(content);
    
    if (records.length === 0) {
      console.log(`   ❌ ERROR: No records found in file`);
      return { inserted: 0, updated: 0, errors: 1 };
    }
    
    console.log(`   📊 Found ${records.length} questions in CSV`);
    
    // Get existing questions
    const existingQuestions = await getExistingQuestions(skill, level);
    console.log(`   📋 Found ${existingQuestions.size} existing questions in database`);
    
    // Transform to database format
    const questionsToInsert: QuestionRecord[] = [];
    const questionsToUpdate: Array<{ id: string; data: QuestionRecord }> = [];
    let multipleAnswerCount = 0;
    
    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      
      const { answers, type } = parseCorrectAnswer(record.correct_answer || record.AnswerType || 'A');
      
      if (type === 'multiple') {
        multipleAnswerCount++;
      }
      
      const question: QuestionRecord = {
        skill: skill,
        level: level,
        question_text: record.question_text || record.Question || '',
        option_a: record.option_a || record.Concept1 || '',
        option_b: record.option_b || record.Concept2 || '',
        option_c: record.option_c || record.Concept3 || '',
        option_d: record.option_d || record.Concept4 || '',
        correct_answer: answers[0],
        correct_answers: answers,
        question_type: type,
        explanation: record.explanation || record.Answer || '',
        topic: record.topic || record.Category || '',
        mdn_link: record.mdn_link || record.DocLink || '',
        youtube_english: record.youtube_english || record.YoutubeSearchEN || '',
        youtube_hindi: record.youtube_hindi || record.YoutubeSearchHindi || '',
        youtube_kannada: record.youtube_kannada || record.YoutubeSearchKannada || '',
        youtube_tamil: record.youtube_tamil || record.YoutubeSearchTamil || '',
        youtube_telugu: record.youtube_telugu || record.YoutubeSearchTelugu || '',
      };
      
      // Check if question exists
      const existingId = existingQuestions.get(question.question_text);
      
      if (existingId) {
        // Update existing question
        questionsToUpdate.push({ id: existingId, data: question });
      } else {
        // Insert new question
        questionsToInsert.push(question);
      }
    }
    
    console.log(`   ➕ ${questionsToInsert.length} new questions to insert`);
    console.log(`   🔄 ${questionsToUpdate.length} existing questions to update`);
    
    if (multipleAnswerCount > 0) {
      console.log(`   🎯 ${multipleAnswerCount} questions with multiple correct answers`);
    }
    
    let inserted = 0;
    let updated = 0;
    let errors = 0;
    
    // Insert new questions
    if (questionsToInsert.length > 0) {
      const batchSize = 50;
      for (let i = 0; i < questionsToInsert.length; i += batchSize) {
        const batch = questionsToInsert.slice(i, i + batchSize);
        
        const { error } = await supabase
          .from('practice_questions')
          .insert(batch);
        
        if (error) {
          console.error(`   ❌ Insert error:`, error.message);
          errors += batch.length;
        } else {
          inserted += batch.length;
        }
      }
    }
    
    // Update existing questions
    if (questionsToUpdate.length > 0) {
      for (const { id, data } of questionsToUpdate) {
        const { error } = await supabase
          .from('practice_questions')
          .update(data)
          .eq('id', id);
        
        if (error) {
          console.error(`   ❌ Update error for question ID ${id}:`, error.message);
          errors++;
        } else {
          updated++;
        }
      }
    }
    
    return { inserted, updated, errors };
  } catch (error: any) {
    console.error(`   ❌ FILE ERROR:`, error.message);
    return { inserted: 0, updated: 0, errors: 1 };
  }
}

async function main() {
  const args = process.argv.slice(2);
  
  console.log('🚀 CSV Upload Tool (UPSERT Mode)\n');
  console.log('='.repeat(70));
  console.log('✨ Features:');
  console.log('   - INSERT new questions');
  console.log('   - UPDATE existing questions (no duplicates!)');
  console.log('   - Multiple answers support: "A,B,D" or "A|B|D"');
  console.log('='.repeat(70) + '\n');
  
  let filesToProcess: string[] = [];
  
  if (args.length > 0) {
    filesToProcess = args;
    console.log(`📁 Processing ${filesToProcess.length} specified file(s)\n`);
  } else {
    const questionsDir = path.join(__dirname, '..', 'questions');
    
    if (!fs.existsSync(questionsDir)) {
      console.error('❌ Questions directory not found!');
      process.exit(1);
    }
    
    filesToProcess = fs.readdirSync(questionsDir)
      .filter(f => f.endsWith('.csv'))
      .map(f => path.join(questionsDir, f))
      .sort();
    
    console.log(`📁 Found ${filesToProcess.length} CSV files in questions directory\n`);
  }
  
  let totalInserted = 0;
  let totalUpdated = 0;
  let totalErrors = 0;
  
  for (const filePath of filesToProcess) {
    const fileName = path.basename(filePath);
    
    const match = fileName.match(/^(.+)-(beginner|intermediate|advanced)\.csv$/i);
    if (!match) {
      console.log(`\n❌ ${fileName}: Invalid filename format`);
      totalErrors++;
      continue;
    }
    
    const skill = match[1].toLowerCase();
    const levelDB = match[2].toLowerCase();
    
    console.log(`\n📄 ${fileName}`);
    console.log(`   Skill: ${skill} | Level: ${levelDB}`);
    
    const result = await uploadFile(filePath, skill, levelDB);
    
    totalInserted += result.inserted;
    totalUpdated += result.updated;
    totalErrors += result.errors;
    
    if (result.inserted > 0) {
      console.log(`   ✅ Inserted ${result.inserted} new questions`);
    }
    if (result.updated > 0) {
      console.log(`   🔄 Updated ${result.updated} existing questions`);
    }
    
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  
  console.log('\n' + '='.repeat(70));
  console.log('📊 SUMMARY');
  console.log('='.repeat(70));
  console.log(`➕ Inserted:  ${totalInserted} new questions`);
  console.log(`🔄 Updated:   ${totalUpdated} existing questions`);
  if (totalErrors > 0) {
    console.log(`❌ Errors:    ${totalErrors} failed`);
  }
  console.log('='.repeat(70));
  
  console.log('\n✨ UPSERT complete! No duplicate rows created.');
}

main().catch(console.error);
