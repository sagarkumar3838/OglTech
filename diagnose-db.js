const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runDiagnostic() {
  try {
    console.log('🔍 Diagnosing database structure...\n');
    
    // Check what tables exist
    console.log('📋 Checking existing tables:');
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name, table_type')
      .eq('table_schema', 'public')
      .order('table_name');
    
    if (tablesError) {
      console.error('Error fetching tables:', tablesError);
    } else {
      console.table(tables);
    }
    
    // Check user_profiles table structure if it exists
    console.log('\n👤 Checking user_profiles table structure:');
    const { data: userProfilesCols, error: userProfilesError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable, column_default')
      .eq('table_schema', 'public')
      .eq('table_name', 'user_profiles')
      .order('ordinal_position');
    
    if (userProfilesError) {
      console.log('❌ user_profiles table does not exist or error:', userProfilesError.message);
    } else if (userProfilesCols && userProfilesCols.length > 0) {
      console.table(userProfilesCols);
    } else {
      console.log('❌ user_profiles table does not exist');
    }
    
    // Check auth.users structure
    console.log('\n🔐 Checking auth.users table structure:');
    const { data: authUsersCols, error: authUsersError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable')
      .eq('table_schema', 'auth')
      .eq('table_name', 'users')
      .order('ordinal_position');
    
    if (authUsersError) {
      console.log('❌ auth.users table access error:', authUsersError.message);
    } else if (authUsersCols && authUsersCols.length > 0) {
      console.table(authUsersCols);
    } else {
      console.log('❌ Cannot access auth.users table');
    }
    
    // Check existing assessment-related tables
    console.log('\n📊 Checking assessment-related tables:');
    const { data: assessmentTables, error: assessmentError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .or('table_name.like.%assessment%,table_name.like.%cri%,table_name.like.%evaluation%')
      .order('table_name');
    
    if (assessmentError) {
      console.error('Error fetching assessment tables:', assessmentError);
    } else if (assessmentTables && assessmentTables.length > 0) {
      console.table(assessmentTables);
    } else {
      console.log('❌ No assessment-related tables found');
    }
    
  } catch (error) {
    console.error('❌ Diagnostic failed:', error);
  }
}

runDiagnostic();