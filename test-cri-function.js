const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testCriFunction() {
  try {
    console.log('🧪 Testing ai_eval_calculate_cri_score function...\n');
    
    const { data, error } = await supabase.rpc('ai_eval_calculate_cri_score', {
      p_mcq_score: 80,
      p_coding_score: 90,
      p_scenario_score: 70
    });
    
    if (error) {
      console.error('❌ Function call failed:', error.message);
      if (error.message.includes('does not exist')) {
        console.log('💡 The function likely hasn\'t been created yet.');
      }
    } else {
      console.log('✅ Function call successful! Result:', data);
      // CRI = (80 * 0.33) + (90 * 0.34) + (70 * 0.33) = 26.4 + 30.6 + 23.1 = 80.1
      console.log('   Expected result: ~80.1');
    }
  } catch (err) {
    console.error('❌ Unexpected error:', err.message);
  }
}

testCriFunction();
