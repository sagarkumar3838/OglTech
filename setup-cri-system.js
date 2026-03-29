const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env file');
  console.log('Required: VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or VITE_SUPABASE_ANON_KEY)');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupCRISystem() {
  try {
    console.log('🚀 Setting up CRI Assessment System...\n');
    
    // Read the SQL file
    const sqlContent = fs.readFileSync('create-cri-system-compatible.sql', 'utf8');
    
    // Split SQL into individual statements (basic splitting)
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📝 Found ${statements.length} SQL statements to execute\n`);
    
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      // Skip comments and empty statements
      if (statement.startsWith('--') || statement.trim().length === 0) {
        continue;
      }
      
      try {
        console.log(`⏳ Executing statement ${i + 1}/${statements.length}...`);
        
        const { data, error } = await supabase.rpc('exec_sql', { 
          sql_query: statement + ';' 
        });
        
        if (error) {
          console.log(`❌ Statement ${i + 1} failed:`, error.message);
          errorCount++;
        } else {
          console.log(`✅ Statement ${i + 1} executed successfully`);
          successCount++;
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (err) {
        console.log(`❌ Statement ${i + 1} error:`, err.message);
        errorCount++;
      }
    }
    
    console.log(`\n📊 Setup Summary:`);
    console.log(`✅ Successful: ${successCount}`);
    console.log(`❌ Failed: ${errorCount}`);
    
    if (errorCount === 0) {
      console.log('\n🎉 CRI Assessment System setup completed successfully!');
      
      // Test the setup
      console.log('\n🧪 Testing the setup...');
      await testSetup();
    } else {
      console.log('\n⚠️  Setup completed with some errors. Please check the logs above.');
    }
    
  } catch (error) {
    console.error('❌ Setup failed:', error);
  }
}

async function testSetup() {
  try {
    // Test if tables exist
    const tables = ['user_assessments', 'user_cri_metrics', 'assessment_configurations'];
    
    for (const table of tables) {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (error) {
        console.log(`❌ ${table}: ${error.message}`);
      } else {
        console.log(`✅ ${table}: accessible`);
      }
    }
    
    // Test the admin view
    const { data: adminData, error: adminError } = await supabase
      .from('admin_cri_dashboard')
      .select('*')
      .limit(1);
    
    if (adminError) {
      console.log(`❌ admin_cri_dashboard: ${adminError.message}`);
    } else {
      console.log(`✅ admin_cri_dashboard: accessible`);
    }
    
  } catch (error) {
    console.log('❌ Test failed:', error.message);
  }
}

setupCRISystem();