import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  console.log('\n📊 DATABASE REPORT: "coding_problems"');
  console.log('-'.repeat(50));

  const { data, error } = await supabase
    .from('coding_problems')
    .select('skill_name, difficulty');

  if (error) {
    console.error('❌ Error fetching data:', error.message);
    return;
  }

  if (!data || data.length === 0) {
    console.log('📉 The coding_problems table is completely empty!');
    return;
  }

  const counts: Record<string, Record<string, number>> = {};
  let totalCount = 0;

  data.forEach((row) => {
    const skill = row.skill_name || 'unknown';
    const level = row.difficulty || 'unrated';
    
    if (!counts[skill]) counts[skill] = { beginner: 0, intermediate: 0, advanced: 0, unrated: 0, easy: 0, medium: 0, hard: 0 };
    counts[skill][level] = (counts[skill][level] || 0) + 1;
    totalCount++;
  });

  console.log(`TOTAL CODING QUESTIONS: ${totalCount}\n`);

  for (const [skill, levels] of Object.entries(counts)) {
    let totalForSkill = 0;
    for (const count of Object.values(levels)) totalForSkill += count as number;
    
    console.log(`🔹 ${skill.toUpperCase()} : ${totalForSkill} questions`);
    
    // Only print levels that have questions
    for (const [lvl, count] of Object.entries(levels)) {
      if (count > 0) {
        console.log(`     └─ ${lvl}: ${count}`);
      }
    }
    console.log('');
  }
}

main().catch(console.error);
