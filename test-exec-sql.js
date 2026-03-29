const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testExecSql() {
  try {
    console.log('🧪 Testing exec_sql RPC...\n');
    
    const { data, error } = await supabase.rpc('exec_sql', {
      sql_query: 'SELECT 1 as test'
    });
    
    if (error) {
      console.error('❌ RPC call failed:', error.message);
    } else {
      console.log('✅ RPC call successful! Result:', data);
    }
  } catch (err) {
    console.error('❌ Unexpected error:', err.message);
  }
}

testExecSql();
