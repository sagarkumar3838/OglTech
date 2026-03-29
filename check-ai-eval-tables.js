const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function listAllTables() {
  try {
    console.log('🔍 Listing all tables with ai_eval_ prefix...\n');
    
    // We can't directly list tables with standard Supabase client for security reasons
    // but we can try to query the schema if we have the service role key, 
    // or we can try a few variations of the names.
    
    const possibleNames = [
      'ai_eval_sessions',
      'ai_eval_assessment_sessions',
      'ai_eval_mcq_questions',
      'ai_eval_mcq_responses',
      'ai_eval_coding_problems',
      'ai_eval_code_submissions',
      'ai_eval_scenarios',
      'ai_eval_scenario_responses',
      'ai_eval_warnings',
      'ai_eval_access',
      'ai_eval_scoring_config',
      'ai_eval_results',
      'ai_eval_news_jobs',
      'ai_eval_resumes'
    ];
    
    for (const table of possibleNames) {
      const { data, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
          // Table doesn't exist
        } else {
          console.log(`❓ ${table}: ${error.message} (Code: ${error.code})`);
        }
      } else {
        console.log(`✅ ${table}: exists`);
      }
    }
  } catch (error) {
    console.error('❌ Check failed:', error);
  }
}

listAllTables();
