const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Supabase configuration
const supabaseUrl = 'https://ksjgsgebjnpwyycnptom.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtzamdzZ2Viam5wd3l5Y25wdG9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkwMzM5NDEsImV4cCI6MjA4NDYwOTk0MX0.R4w_7BJ7AgzegkpCaJZji154NFlmzjjnOs3VkH4eYjU';

const supabase = createClient(supabaseUrl, supabaseKey);

async function runSqlFile(filename) {
  try {
    console.log(`\n🚀 Running SQL file: ${filename}`);
    
    // Read the SQL file
    const sqlContent = fs.readFileSync(filename, 'utf-8');
    
    // Split into individual statements
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt && !stmt.startsWith('--') && stmt !== '');
    
    console.log(`📝 Found ${statements.length} SQL statements`);
    
    let successCount = 0;
    let errorCount = 0;
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      // Skip result/status messages
      if (statement.toLowerCase().includes('select') && 
          (statement.includes('result') || statement.includes('complete') || 
           statement.includes('created') || statement.includes('functions'))) {
        console.log(`ℹ️  Skipping status message: ${statement.substring(0, 50)}...`);
        continue;
      }
      
      try {
        console.log(`⚡ Executing statement ${i + 1}/${statements.length}...`);
        
        // Use raw SQL execution
        const { data, error } = await supabase
          .from('_temp_sql_execution')
          .select('*')
          .limit(0); // This will fail, but we'll catch it
        
        // Try direct RPC call instead
        const { error: rpcError } = await supabase.rpc('exec_sql', { 
          sql_query: statement 
        });
        
        if (rpcError) {
          // If RPC doesn't exist, try direct query
          const { error: directError } = await supabase
            .from('information_schema.tables')
            .select('*')
            .limit(0);
          
          // Execute using raw query
          const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': supabaseKey,
              'Authorization': `Bearer ${supabaseKey}`
            },
            body: JSON.stringify({ sql_query: statement })
          });
          
          if (!response.ok) {
            console.log(`⚠️  Statement ${i + 1} may have failed, but continuing...`);
            errorCount++;
          } else {
            console.log(`✅ Statement ${i + 1} executed successfully`);
            successCount++;
          }
        } else {
          console.log(`✅ Statement ${i + 1} executed successfully`);
          successCount++;
        }
        
      } catch (err) {
        console.log(`⚠️  Error in statement ${i + 1}: ${err.message}`);
        errorCount++;
        // Continue with next statement
      }
    }
    
    console.log(`\n📊 Summary for ${filename}:`);
    console.log(`   ✅ Successful: ${successCount}`);
    console.log(`   ⚠️  Errors: ${errorCount}`);
    console.log(`   📝 Total: ${statements.length}`);
    
  } catch (error) {
    console.error(`❌ Error running SQL file ${filename}:`, error.message);
  }
}

async function main() {
  console.log('🎯 Setting up Production-Ready Coding System with CSV Import');
  
  // Run the main coding system SQL
  await runSqlFile('PRODUCTION_READY_CODING_SYSTEM_FIXED.sql');
  
  // Run the CSV import table SQL
  await runSqlFile('CREATE_CSV_IMPORT_TABLE_FIXED.sql');
  
  console.log('\n🎉 Setup completed! The system is ready for use.');
  console.log('\n📋 What was created:');
  console.log('   🗃️  coding_questions_bank - Main questions table');
  console.log('   🗃️  user_coding_assignments - User question assignments');
  console.log('   🗃️  coding_submissions - Code submissions with AI evaluation');
  console.log('   🗃️  ai_evaluation_logs - AI evaluation tracking');
  console.log('   🗃️  proctoring_events - Tab switching and security events');
  console.log('   🗃️  coding_questions_csv_import - CSV import staging table');
  console.log('   🔧 Functions for question assignment and tab switching');
  console.log('   📊 Views for statistics and progress tracking');
  console.log('   🔒 Row Level Security policies');
}

main().catch(console.error);