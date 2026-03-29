const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTables() {
  try {
    console.log('🔍 Checking existing tables by trying to access them...\n');
    
    const tablesToCheck = [
      'user_profiles',
      'users',
      'questions',
      'practice_questions',
      'user_assessments',
      'user_cri_metrics',
      'assessment_configurations',
      'cri_calculation_history',
      'scorecards',
      'user_progress',
      'evaluation_cache'
    ];
    
    for (const table of tablesToCheck) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .limit(1);
        
        if (error) {
          console.log(`❌ ${table}: ${error.message}`);
        } else {
          console.log(`✅ ${table}: exists (${data ? data.length : 0} sample records)`);
          if (data && data.length > 0) {
            console.log(`   Sample columns: ${Object.keys(data[0]).join(', ')}`);
          }
        }
      } catch (err) {
        console.log(`❌ ${table}: ${err.message}`);
      }
    }
    
    // Try to check user_profiles structure specifically
    console.log('\n👤 Checking user_profiles table structure:');
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .limit(1);
      
      if (!error && data) {
        if (data.length > 0) {
          console.log('✅ user_profiles columns:', Object.keys(data[0]));
        } else {
          console.log('✅ user_profiles table exists but is empty');
        }
      }
    } catch (err) {
      console.log('❌ Cannot access user_profiles:', err.message);
    }
    
  } catch (error) {
    console.error('❌ Check failed:', error);
  }
}

checkTables();