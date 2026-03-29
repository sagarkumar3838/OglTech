const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkUserProfiles() {
  try {
    console.log('👤 Checking user_profiles table structure...\n');
    
    // Insert a test record to see the structure
    const testUser = {
      user_id: '00000000-0000-0000-0000-000000000000', // dummy UUID
      full_name: 'Test User',
      email: 'test@example.com',
      career_goal: 'Frontend Developer'
    };
    
    const { data, error } = await supabase
      .from('user_profiles')
      .insert(testUser)
      .select();
    
    if (error) {
      console.log('❌ Insert failed, checking what columns are missing:');
      console.log('Error:', error.message);
      
      // Try with minimal data
      const { data: minData, error: minError } = await supabase
        .from('user_profiles')
        .insert({ user_id: '00000000-0000-0000-0000-000000000001' })
        .select();
      
      if (minError) {
        console.log('❌ Minimal insert also failed:', minError.message);
      } else {
        console.log('✅ Minimal insert worked, columns:', Object.keys(minData[0]));
      }
    } else {
      console.log('✅ Insert successful, columns:', Object.keys(data[0]));
      
      // Clean up test data
      await supabase
        .from('user_profiles')
        .delete()
        .eq('user_id', '00000000-0000-0000-0000-000000000000');
    }
    
  } catch (error) {
    console.error('❌ Check failed:', error);
  }
}

checkUserProfiles();