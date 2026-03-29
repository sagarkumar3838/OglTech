#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('❌ Missing Supabase configuration');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function runSchemaSetup() {
    console.log('🚀 Setting up AI Evaluation System database schema...');
    
    try {
        // Read the simplified SQL file
        const sql = fs.readFileSync('create-ai-eval-tables.sql', 'utf8');
        
        // Split into individual statements and execute them
        const statements = sql.split(';').filter(stmt => stmt.trim().length > 0);
        
        for (const statement of statements) {
            if (statement.trim().startsWith('--') || statement.trim().length === 0) {
                continue;
            }
            
            try {
                // Use raw SQL execution
                const { error } = await supabase.rpc('exec', { sql: statement.trim() });
                
                if (error && !error.message.includes('already exists')) {
                    console.warn('⚠️ Warning:', error.message);
                }
            } catch (err) {
                console.warn('⚠️ Statement warning:', err.message);
            }
        }
        
        // Verify tables were created
        const { data: tables, error } = await supabase
            .from('information_schema.tables')
            .select('table_name')
            .like('table_name', 'ai_eval_%');
        
        if (tables && tables.length > 0) {
            console.log('✅ AI Evaluation tables created successfully:');
            tables.forEach(table => console.log(`   • ${table.table_name}`));
        } else {
            console.log('⚠️ Tables may have been created but verification failed');
        }
        
        console.log('🎉 Database schema setup completed!');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.log('');
        console.log('📝 Manual Setup Instructions:');
        console.log('1. Go to your Supabase dashboard');
        console.log('2. Navigate to SQL Editor');
        console.log('3. Copy and paste the contents of create-ai-eval-tables.sql');
        console.log('4. Run the SQL script');
    }
}

runSchemaSetup();