#!/usr/bin/env node

/**
 * Direct SQL execution for AI Evaluation System Database Schema
 * Uses pg library for direct PostgreSQL connection
 */

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Extract database connection details from Supabase URL
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('❌ Missing Supabase configuration');
    console.error('Please ensure VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env');
    process.exit(1);
}

// Parse Supabase URL to get connection details
const url = new URL(supabaseUrl);
const projectRef = url.hostname.split('.')[0];

const client = new Client({
    host: `db.${projectRef}.supabase.co`,
    port: 5432,
    database: 'postgres',
    user: 'postgres',
    password: process.env.SUPABASE_DB_PASSWORD || 'your-db-password', // You'll need to set this
    ssl: { rejectUnauthorized: false }
});

async function executeSchemaSetup() {
    console.log('🚀 Starting AI Evaluation System Database Setup');
    console.log('📊 Creating 12 isolated tables with ai_eval_ prefix');
    console.log('🔒 Implementing comprehensive Row Level Security policies');
    console.log('');
    
    try {
        // Connect to database
        await client.connect();
        console.log('✅ Connected to Supabase PostgreSQL database');
        
        // Read the SQL schema file
        const schemaPath = path.join(__dirname, 'ai-evaluation-database-schema.sql');
        
        if (!fs.existsSync(schemaPath)) {
            throw new Error('Schema file not found: ai-evaluation-database-schema.sql');
        }
        
        const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
        
        console.log('📝 Executing complete schema setup...');
        
        // Execute the entire schema as one transaction
        await client.query('BEGIN');
        
        try {
            await client.query(schemaSQL);
            await client.query('COMMIT');
            
            console.log('✅ Schema setup completed successfully!');
            
            // Verify tables were created
            const result = await client.query(`
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name LIKE 'ai_eval_%'
                ORDER BY table_name
            `);
            
            console.log('');
            console.log('📋 Created AI Evaluation Tables:');
            result.rows.forEach(row => {
                console.log(`   ✓ ${row.table_name}`);
            });
            
            console.log('');
            console.log('🎉 AI Evaluation System database schema setup completed successfully!');
            
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        
    } catch (error) {
        console.error('💥 Error during database setup:', error.message);
        
        if (error.message.includes('password authentication failed')) {
            console.error('');
            console.error('🔑 Database password authentication failed.');
            console.error('Please set SUPABASE_DB_PASSWORD in your .env file.');
            console.error('You can find this in your Supabase dashboard under Settings > Database.');
        }
        
        process.exit(1);
    } finally {
        await client.end();
    }
}

// Run the setup
executeSchemaSetup();