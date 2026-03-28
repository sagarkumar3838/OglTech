const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function runCompleteSystem() {
    try {
        console.log('🚀 Running Complete Feature System...');
        
        // Read the SQL file
        const sql = fs.readFileSync('COMPLETE_FEATURE_SYSTEM.sql', 'utf8');
        
        // Split into individual statements (rough split by semicolon + newline)
        const statements = sql.split(';\n').filter(stmt => stmt.trim().length > 0);
        
        console.log(`📝 Found ${statements.length} SQL statements to execute`);
        
        let successCount = 0;
        let errorCount = 0;
        
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i].trim();
            if (!statement || statement.startsWith('--') || statement.startsWith('SELECT \'')) {
                continue; // Skip comments and test statements
            }
            
            try {
                console.log(`⚡ Executing statement ${i + 1}...`);
                const { error } = await supabase.rpc('exec_sql', { sql_query: statement + ';' });
                
                if (error) {
                    console.error(`❌ Error in statement ${i + 1}:`, error.message);
                    errorCount++;
                } else {
                    successCount++;
                }
            } catch (err) {
                console.error(`❌ Exception in statement ${i + 1}:`, err.message);
                errorCount++;
            }
        }
        
        console.log(`\n✅ Execution complete!`);
        console.log(`✅ Successful statements: ${successCount}`);
        console.log(`❌ Failed statements: ${errorCount}`);
        
        if (errorCount === 0) {
            console.log('\n🎉 COMPLETE FEATURE SYSTEM SUCCESSFULLY CREATED! 🎉');
            console.log('All missing columns and features have been added to your database.');
        }
        
    } catch (error) {
        console.error('❌ Fatal error:', error);
    }
}

runCompleteSystem();