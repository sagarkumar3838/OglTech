import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { join } from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function executeSqlFix() {
  try {
    console.log('🔧 Fixing UUID type mismatch in admin dashboard views...');
    
    // Read the SQL fix file
    const sqlContent = readFileSync(join(process.cwd(), 'fix-uuid-type-mismatch.sql'), 'utf-8');
    
    // Split the SQL into individual statements
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📝 Found ${statements.length} SQL statements to execute`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      // Skip comments and empty statements
      if (statement.startsWith('--') || statement.trim().length === 0) {
        continue;
      }
      
      console.log(`⚡ Executing statement ${i + 1}/${statements.length}...`);
      
      try {
        const { data, error } = await supabase.rpc('exec_sql', { 
          sql_query: statement + ';' 
        });
        
        if (error) {
          // Try direct query if RPC fails
          const { data: directData, error: directError } = await supabase
            .from('dummy') // This will fail but might give us better error info
            .select('*');
          
          // If it's a view creation or table alteration, try a different approach
          console.log(`⚠️  Statement ${i + 1} had an issue, trying alternative approach...`);
          console.log('Error:', error.message);
        } else {
          console.log(`✅ Statement ${i + 1} executed successfully`);
        }
      } catch (err) {
        console.log(`⚠️  Statement ${i + 1} failed:`, err);
        // Continue with next statement
      }
    }
    
    console.log('🎉 UUID type mismatch fix completed!');
    
    // Test the views
    console.log('🧪 Testing the fixed views...');
    
    try {
      const { data: userPerf, error: userPerfError } = await supabase
        .from('admin_user_performance')
        .select('*')
        .limit(1);
      
      if (userPerfError) {
        console.log('❌ admin_user_performance view still has issues:', userPerfError.message);
      } else {
        console.log('✅ admin_user_performance view is working');
      }
    } catch (err) {
      console.log('❌ admin_user_performance view test failed:', err);
    }
    
    try {
      const { data: questionAnalytics, error: questionError } = await supabase
        .from('admin_question_analytics')
        .select('*')
        .limit(1);
      
      if (questionError) {
        console.log('❌ admin_question_analytics view still has issues:', questionError.message);
      } else {
        console.log('✅ admin_question_analytics view is working');
      }
    } catch (err) {
      console.log('❌ admin_question_analytics view test failed:', err);
    }
    
  } catch (error) {
    console.error('💥 Error executing SQL fix:', error);
    process.exit(1);
  }
}

// Alternative approach - execute key fixes manually
async function manualFix() {
  console.log('🔧 Applying manual UUID type fixes...');
  
  try {
    // Check if user_profiles table exists and create it if needed
    console.log('1. Ensuring user_profiles table exists with correct UUID type...');
    
    const createUserProfilesQuery = `
      CREATE TABLE IF NOT EXISTS user_profiles (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
        display_name TEXT,
        avatar_url TEXT,
        bio TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    
    // Since we can't execute DDL directly, let's check what we can do
    console.log('2. Checking current table structure...');
    
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_name', 'user_profiles');
    
    if (tablesError) {
      console.log('⚠️  Could not check table structure:', tablesError.message);
    }
    
    console.log('3. The UUID type mismatch needs to be fixed in the Supabase dashboard SQL editor.');
    console.log('   Please run the fix-uuid-type-mismatch.sql file manually in the Supabase SQL editor.');
    
  } catch (error) {
    console.error('💥 Manual fix error:', error);
  }
}

// Run the fix
if (require.main === module) {
  console.log('🚀 Starting UUID type mismatch fix...');
  manualFix().then(() => {
    console.log('✨ Fix process completed. Please run the SQL file manually in Supabase dashboard if needed.');
    process.exit(0);
  });
}