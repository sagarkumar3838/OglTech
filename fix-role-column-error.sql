-- QUICK FIX: Remove admin policies that reference missing 'role' column
-- This will make your schema run without errors

-- First, let's remove the problematic admin policies
DROP POLICY IF EXISTS "Admins can view all sessions" ON ai_eval_sessions;
DROP POLICY IF EXISTS "Admins can manage access control" ON ai_eval_access;
DROP POLICY IF EXISTS "Admins can manage scoring config" ON ai_eval_scoring_config;
DROP POLICY IF EXISTS "Admins can view all results" ON ai_eval_results;
DROP POLICY IF EXISTS "Admins can view all warnings" ON ai_eval_warnings;

-- Now create a simple admin check using a different approach
-- Option 1: Use email-based admin check (replace with your admin email)
CREATE POLICY "Admins can view all sessions" ON ai_eval_sessions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE id = auth.uid() 
            AND email = 'admin@yourdomain.com'  -- Replace with your admin email
        )
    );

CREATE POLICY "Admins can manage access control" ON ai_eval_access
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE id = auth.uid() 
            AND email = 'admin@yourdomain.com'  -- Replace with your admin email
        )
    );

CREATE POLICY "Admins can manage scoring config" ON ai_eval_scoring_config
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE id = auth.uid() 
            AND email = 'admin@yourdomain.com'  -- Replace with your admin email
        )
    );

CREATE POLICY "Admins can view all results" ON ai_eval_results
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE id = auth.uid() 
            AND email = 'admin@yourdomain.com'  -- Replace with your admin email
        )
    );

CREATE POLICY "Admins can view all warnings" ON ai_eval_warnings
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE id = auth.uid() 
            AND email = 'admin@yourdomain.com'  -- Replace with your admin email
        )
    );

SELECT 'Admin policies fixed - replace admin@yourdomain.com with your actual admin email' AS status;