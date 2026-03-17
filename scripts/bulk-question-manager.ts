import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
import * as readline from 'readline';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query: string): Promise<string> {
  return new Promise(resolve => rl.question(query, resolve));
}

async function listSkills(): Promise<void> {
  console.log('\n📊 Current Skills in Database:\n');
  
  const { data, error } = await supabase
    .from('practice_questions')
    .select('skill, level')
    .order('skill');

  if (error) {
    console.error('❌ Error:', error.message);
    return;
  }

  const skillMap = new Map<string, Set<string>>();
  
  data?.forEach(row => {
    if (!skillMap.has(row.skill)) {
      skillMap.set(row.skill, new Set());
    }
    skillMap.get(row.skill)?.add(row.level);
  });

  skillMap.forEach((levels, skill) => {
    const levelList = Array.from(levels).sort().join(', ');
    console.log(`  ${skill}: ${levelList}`);
  });
}

async function countQuestions(skill?: string, level?: string): Promise<void> {
  let query = supabase.from('practice_questions').select('*', { count: 'exact', head: true });
  
  if (skill) query = query.eq('skill', skill.toLowerCase());
  if (level) query = query.eq('level', level.toLowerCase());
  
  const { count, error } = await query;
  
  if (error) {
    console.error('❌ Error:', error.message);
    return;
  }

  const filter = skill && level ? `${skill} (${level})` : skill || 'all skills';
  console.log(`\n📊 Total questions for ${filter}: ${count}`);
}

async function addQuestionInteractive(): Promise<void> {
  console.log('\n➕ Add New Question\n');
  
  const skill = await question('Skill (e.g., javascript): ');
  const level = await question('Level (beginner/intermediate/advanced): ');
  const questionText = await question('Question: ');
  const optionA = await question('Option A: ');
  const optionB = await question('Option B: ');
  const optionC = await question('Option C (optional): ');
  const optionD = await question('Option D (optional): ');
  const correctAnswer = await question('Correct Answer (A/B/C/D): ');
  const explanation = await question('Explanation: ');
  const topic = await question('Topic (optional): ');

  const record = {
    skill: skill.toLowerCase(),
    level: level.toLowerCase(),
    question_text: questionText,
    option_a: optionA,
    option_b: optionB,
    option_c: optionC || null,
    option_d: optionD || null,
    correct_answer: correctAnswer.toUpperCase(),
    explanation,
    topic: topic || null
  };

  const { error } = await supabase
    .from('practice_questions')
    .insert([record]);

  if (error) {
    console.error('❌ Error:', error.message);
  } else {
    console.log('✅ Question added successfully!');
  }
}

async function deleteQuestions(skill: string, level?: string): Promise<void> {
  const confirm = await question(`⚠️  Delete all ${level || 'all'} questions for ${skill}? (yes/no): `);
  
  if (confirm.toLowerCase() !== 'yes') {
    console.log('❌ Cancelled');
    return;
  }

  let query = supabase.from('practice_questions').delete().eq('skill', skill.toLowerCase());
  
  if (level) {
    query = query.eq('level', level.toLowerCase());
  }

  const { error } = await query;

  if (error) {
    console.error('❌ Error:', error.message);
  } else {
    console.log('✅ Questions deleted successfully!');
  }
}

async function exportToCSV(skill: string, level?: string): Promise<void> {
  let query = supabase
    .from('practice_questions')
    .select('*')
    .eq('skill', skill.toLowerCase());
  
  if (level) {
    query = query.eq('level', level.toLowerCase());
  }

  const { data, error } = await query;

  if (error) {
    console.error('❌ Error:', error.message);
    return;
  }

  if (!data || data.length === 0) {
    console.log('❌ No questions found');
    return;
  }

  const questionsDir = path.join(__dirname, '..', 'questions');
  if (!fs.existsSync(questionsDir)) {
    fs.mkdirSync(questionsDir, { recursive: true });
  }

  const filename = level 
    ? `${skill}-${level}.csv`
    : `${skill}-all.csv`;
  const filepath = path.join(questionsDir, filename);

  const header = 'skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu\n';
  
  const rows = data.map(q => {
    const fields = [
      q.skill,
      q.level,
      q.question_text,
      q.option_a,
      q.option_b,
      q.option_c || '',
      q.option_d || '',
      q.correct_answer,
      q.explanation,
      q.topic || '',
      q.mdn_link || '',
      q.youtube_english || '',
      q.youtube_hindi || '',
      q.youtube_kannada || '',
      q.youtube_tamil || '',
      q.youtube_telugu || ''
    ];

    return fields.map(field => {
      const str = String(field).replace(/"/g, '""');
      return `"${str}"`;
    }).join(',');
  }).join('\n');

  fs.writeFileSync(filepath, header + rows + '\n');
  console.log(`✅ Exported ${data.length} questions to ${filepath}`);
}

async function showMenu(): Promise<void> {
  console.log('\n' + '='.repeat(70));
  console.log('📝 BULK QUESTION MANAGER');
  console.log('='.repeat(70));
  console.log('1. List all skills');
  console.log('2. Count questions');
  console.log('3. Add question (interactive)');
  console.log('4. Delete questions');
  console.log('5. Export to CSV');
  console.log('6. Exit');
  console.log('='.repeat(70));

  const choice = await question('\nChoose an option (1-6): ');

  switch (choice) {
    case '1':
      await listSkills();
      break;
    case '2':
      const skill2 = await question('Skill (leave empty for all): ');
      const level2 = await question('Level (leave empty for all): ');
      await countQuestions(skill2 || undefined, level2 || undefined);
      break;
    case '3':
      await addQuestionInteractive();
      break;
    case '4':
      const skill4 = await question('Skill: ');
      const level4 = await question('Level (leave empty for all levels): ');
      await deleteQuestions(skill4, level4 || undefined);
      break;
    case '5':
      const skill5 = await question('Skill: ');
      const level5 = await question('Level (leave empty for all levels): ');
      await exportToCSV(skill5, level5 || undefined);
      break;
    case '6':
      console.log('👋 Goodbye!');
      rl.close();
      process.exit(0);
      return;
    default:
      console.log('❌ Invalid option');
  }

  // Show menu again
  await showMenu();
}

async function main() {
  console.log('🚀 Starting Bulk Question Manager...\n');
  await showMenu();
}

main().catch(console.error);
