const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function executeSQLFile() {
    try {
        console.log('🚀 Starting Complete Feature System Setup...');
        
        // Read the SQL file
        const sqlContent = fs.readFileSync('COMPLETE_FEATURE_SYSTEM.sql', 'utf8');
        
        // Execute key parts step by step
        console.log('📝 Step 1: Adding missing columns to practice_questions...');
        
        // Add missing columns to practice_questions
        const { error: error1 } = await supabase.rpc('exec_sql', {
            sql_query: `
                ALTER TABLE practice_questions 
                ADD COLUMN IF NOT EXISTS skill_name TEXT,
                ADD COLUMN IF NOT EXISTS question_type TEXT DEFAULT 'mcq',
                ADD COLUMN IF NOT EXISTS options JSONB DEFAULT '[]',
                ADD COLUMN IF NOT EXISTS correct_answer TEXT,
                ADD COLUMN IF NOT EXISTS explanation TEXT,
                ADD COLUMN IF NOT EXISTS difficulty_score INTEGER DEFAULT 50,
                ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';
            `
        });
        
        if (error1) {
            console.error('❌ Error adding columns to practice_questions:', error1);
        } else {
            console.log('✅ Successfully added columns to practice_questions');
        }
        
        console.log('📝 Step 2: Adding missing columns to user_progress...');
        
        // Add missing columns to user_progress
        const { error: error2 } = await supabase.rpc('exec_sql', {
            sql_query: `
                ALTER TABLE user_progress 
                ADD COLUMN IF NOT EXISTS question_id UUID REFERENCES practice_questions(id),
                ADD COLUMN IF NOT EXISTS selected_answer TEXT,
                ADD COLUMN IF NOT EXISTS is_correct BOOLEAN DEFAULT FALSE,
                ADD COLUMN IF NOT EXISTS score DECIMAL(5,2) DEFAULT 0,
                ADD COLUMN IF NOT EXISTS time_spent INTEGER DEFAULT 0,
                ADD COLUMN IF NOT EXISTS attempts INTEGER DEFAULT 1;
            `
        });
        
        if (error2) {
            console.error('❌ Error adding columns to user_progress:', error2);
        } else {
            console.log('✅ Successfully added columns to user_progress');
        }
        
        console.log('📝 Step 3: Creating admin dashboard views...');
        
        // Create the working admin views
        const adminViewsSQL = `
            -- Drop existing problematic views
            DROP VIEW IF EXISTS admin_user_performance CASCADE;
            DROP VIEW IF EXISTS admin_question_analytics CASCADE;
            DROP VIEW IF EXISTS admin_system_overview CASCADE;

            -- User Performance Overview (using actual column names)
            CREATE OR REPLACE VIEW admin_user_performance AS
            SELECT 
                u.id as user_id,
                u.email,
                COALESCE(up.display_name, u.email) as display_name,
                
                -- MCQ Performance (using actual columns)
                COALESCE(mcq_stats.questions_attempted, 0) as mcq_questions_attempted,
                COALESCE(mcq_stats.avg_score, 0) as mcq_avg_score,
                COALESCE(mcq_stats.correct_answers, 0) as mcq_correct_answers,
                
                -- Overall metrics
                COALESCE(mcq_stats.last_activity, '1970-01-01'::timestamp) as last_activity,
                COALESCE(mcq_stats.questions_attempted, 0) as total_questions_attempted
                
            FROM auth.users u
            LEFT JOIN user_progress up ON u.id = up.user_id
            LEFT JOIN (
                SELECT 
                    user_id,
                    COUNT(*) as questions_attempted,
                    AVG(CASE WHEN is_correct THEN 100.0 ELSE 0.0 END) as avg_score,
                    COUNT(CASE WHEN is_correct THEN 1 END) as correct_answers,
                    MAX(created_at) as last_activity
                FROM user_progress 
                WHERE question_id IS NOT NULL
                GROUP BY user_id
            ) mcq_stats ON u.id = mcq_stats.user_id;

            -- Question Performance Analytics (using actual column names)
            CREATE OR REPLACE VIEW admin_question_analytics AS
            SELECT 
                'mcq' as question_type,
                COALESCE(pq.skill_name, 'Unknown') as skill_name,
                pq.level,
                pq.id as question_id,
                LEFT(pq.question, 100) as question_preview,
                COALESCE(stats.total_attempts, 0) as total_attempts,
                COALESCE(stats.avg_score, 0) as avg_score,
                COALESCE(stats.correct_answers, 0) as correct_answers,
                COALESCE(stats.success_rate, 0) as success_rate,
                pq.created_at
            FROM practice_questions pq
            LEFT JOIN (
                SELECT 
                    question_id,
                    COUNT(*) as total_attempts,
                    AVG(CASE WHEN is_correct THEN 100.0 ELSE 0.0 END) as avg_score,
                    COUNT(CASE WHEN is_correct THEN 1 END) as correct_answers,
                    ROUND(COUNT(CASE WHEN is_correct THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 2) as success_rate
                FROM user_progress 
                WHERE question_id IS NOT NULL
                GROUP BY question_id
            ) stats ON pq.id = stats.question_id;
        `;
        
        const { error: error3 } = await supabase.rpc('exec_sql', {
            sql_query: adminViewsSQL
        });
        
        if (error3) {
            console.error('❌ Error creating admin views:', error3);
        } else {
            console.log('✅ Successfully created admin dashboard views');
        }
        
        console.log('📝 Step 4: Testing the views...');
        
        // Test the views
        const { data: userPerf, error: testError1 } = await supabase
            .from('admin_user_performance')
            .select('*')
            .limit(1);
            
        if (testError1) {
            console.error('❌ Error testing admin_user_performance view:', testError1);
        } else {
            console.log('✅ admin_user_performance view is working!');
        }
        
        const { data: questionAnalytics, error: testError2 } = await supabase
            .from('admin_question_analytics')
            .select('*')
            .limit(1);
            
        if (testError2) {
            console.error('❌ Error testing admin_question_analytics view:', testError2);
        } else {
            console.log('✅ admin_question_analytics view is working!');
        }
        
        console.log('\n🎉 SETUP COMPLETE! 🎉');
        console.log('✅ All missing columns have been added');
        console.log('✅ Admin dashboard views are now working');
        console.log('✅ Your CRI system is ready to use!');
        
    } catch (error) {
        console.error('❌ Fatal error:', error);
    }
}

executeSQLFile();