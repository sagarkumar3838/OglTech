#!/usr/bin/env node

/**
 * AI Evaluation System Database Schema Setup
 * 
 * This script creates the complete database schema for the AI evaluation system
 * with 12 isolated tables using ai_eval_ prefix and comprehensive RLS policies.
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Database configuration
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('❌ Missing Supabase configuration');
    console.error('Please ensure VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env');
    process.exit(1);
}

// Initialize Supabase client with service role key for admin operations
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

async function executeSQL(sql, description) {
    console.log(`🔄 ${description}...`);
    
    try {
        const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
        
        if (error) {
            // Try direct execution if RPC fails
            const { data: directData, error: directError } = await supabase
                .from('_temp_exec')
                .select('*')
                .limit(0); // This will fail but allows us to execute raw SQL
            
            if (directError && directError.message.includes('does not exist')) {
                // Execute using the PostgreSQL REST API directly
                const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${supabaseServiceKey}`,
                        'apikey': supabaseServiceKey
                    },
                    body: JSON.stringify({ sql_query: sql })
                });
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${await response.text()}`);
                }
            } else {
                throw error;
            }
        }
        
        console.log(`✅ ${description} completed successfully`);
        return true;
    } catch (err) {
        console.error(`❌ Error in ${description}:`, err.message);
        return false;
    }
}

async function setupAIEvaluationDatabase() {
    console.log('🚀 Starting AI Evaluation System Database Setup');
    console.log('📊 Creating 12 isolated tables with ai_eval_ prefix');
    console.log('🔒 Implementing comprehensive Row Level Security policies');
    console.log('⚡ Setting up performance indexes and constraints');
    console.log('');
    
    try {
        // Read the SQL schema file
        const schemaPath = path.join(__dirname, 'ai-evaluation-database-schema.sql');
        
        if (!fs.existsSync(schemaPath)) {
            throw new Error('Schema file not found: ai-evaluation-database-schema.sql');
        }
        
        const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
        
        // Split the SQL into individual statements
        const statements = schemaSQL
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
        
        console.log(`📝 Found ${statements.length} SQL statements to execute`);
        console.log('');
        
        let successCount = 0;
        let errorCount = 0;
        
        // Execute each statement
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            
            // Skip comments and empty statements
            if (statement.startsWith('--') || statement.trim().length === 0) {
                continue;
            }
            
            // Determine statement type for better logging
            let description = `Statement ${i + 1}`;
            if (statement.toUpperCase().includes('CREATE TABLE')) {
                const tableName = statement.match(/CREATE TABLE\s+(\w+)/i)?.[1];
                description = `Creating table: ${tableName}`;
            } else if (statement.toUpperCase().includes('CREATE INDEX')) {
                const indexName = statement.match(/CREATE INDEX\s+(\w+)/i)?.[1];
                description = `Creating index: ${indexName}`;
            } else if (statement.toUpperCase().includes('CREATE POLICY')) {
                const policyName = statement.match(/CREATE POLICY\s+"([^"]+)"/i)?.[1];
                description = `Creating RLS policy: ${policyName}`;
            } else if (statement.toUpperCase().includes('ALTER TABLE')) {
                description = `Altering table configuration`;
            } else if (statement.toUpperCase().includes('CREATE FUNCTION')) {
                const funcName = statement.match(/CREATE.*FUNCTION\s+(\w+)/i)?.[1];
                description = `Creating function: ${funcName}`;
            }
            
            const success = await executeSQL(statement + ';', description);
            
            if (success) {
                successCount++;
            } else {
                errorCount++;
            }
            
            // Add small delay to avoid overwhelming the database
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        console.log('');
        console.log('📊 Database Setup Summary:');
        console.log(`✅ Successful operations: ${successCount}`);
        console.log(`❌ Failed operations: ${errorCount}`);
        console.log('');
        
        if (errorCount === 0) {
            console.log('🎉 AI Evaluation System database schema setup completed successfully!');
            console.log('');
            console.log('📋 Created Components:');
            console.log('   • 12 isolated tables with ai_eval_ prefix');
            console.log('   • Comprehensive Row Level Security policies');
            console.log('   • Performance-optimized indexes');
            console.log('   • Data integrity constraints');
            console.log('   • Connection pooling optimization');
            console.log('   • CRI scoring functions');
            console.log('   • Session validation functions');
            console.log('');
            console.log('🔐 Security Features:');
            console.log('   • Premium access control enforcement');
            console.log('   • User data isolation through RLS');
            console.log('   • Admin-only access to sensitive operations');
            console.log('   • Anti-cheat violation tracking');
            console.log('');
            console.log('⚡ Performance Features:');
            console.log('   • Optimized indexes for all query patterns');
            console.log('   • Vector similarity search support');
            console.log('   • Connection pooling configuration');
            console.log('   • Automatic timestamp updates');
            console.log('');
            console.log('✨ Ready for AI Evaluation System implementation!');
        } else {
            console.log('⚠️  Database setup completed with some errors.');
            console.log('   Please review the error messages above and fix any issues.');
            console.log('   You may need to run this script again after resolving errors.');
        }
        
    } catch (error) {
        console.error('💥 Fatal error during database setup:', error.message);
        process.exit(1);
    }
}

// Verify database connection first
async function verifyConnection() {
    console.log('🔍 Verifying database connection...');
    
    try {
        // Use a simple query to test connection
        const { data, error } = await supabase.rpc('version');
        
        if (error) {
            // Try alternative connection test
            const { data: testData, error: testError } = await supabase
                .from('auth.users')
                .select('id')
                .limit(1);
            
            if (testError && !testError.message.includes('permission denied')) {
                throw testError;
            }
        }
        
        console.log('✅ Database connection verified');
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        console.error('Please check your Supabase configuration in .env file');
        return false;
    }
}

// Main execution
async function main() {
    const connectionOk = await verifyConnection();
    
    if (!connectionOk) {
        process.exit(1);
    }
    
    await setupAIEvaluationDatabase();
}

// Run the setup
main().catch(error => {
    console.error('💥 Unexpected error:', error);
    process.exit(1);
});