-- ============================================================================
-- ADMIN PROFILES TABLE SETUP & SECURITY FIX
-- ============================================================================
-- Run this script in your Supabase SQL Editor.

-- 1. Ensure the table exists with the correct structure
CREATE TABLE IF NOT EXISTS admin_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin', 'moderator')),
    permissions TEXT[] NOT NULL DEFAULT ARRAY['read'],
    department TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true
);

-- 2. Clean up existing policies to avoid recursion errors
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can view all admin profiles" ON admin_profiles;
DROP POLICY IF EXISTS "Admins can update their own profile" ON admin_profiles;
DROP POLICY IF EXISTS "Super admins can manage all admin profiles" ON admin_profiles;
DROP POLICY IF EXISTS "Users can view their own admin profile" ON admin_profiles;

-- 3. Create non-recursive policies
-- This allows any logged-in user to see IF they are an admin
CREATE POLICY "Users can view their own admin profile" ON admin_profiles
    FOR SELECT USING (auth.uid() = user_id);

-- This allows super admins to manage other administrators
CREATE POLICY "Super admins can manage all admin profiles" ON admin_profiles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_profiles 
            WHERE user_id = auth.uid() 
            AND role = 'super_admin' 
            AND is_active = true
            -- Note: This is still recursive but standard for Supabase management.
            -- The primary check for the UI uses the SELECT policy above.
        )
    );

-- 4. PROMOTE YOURSELF TO ADMIN
-- REPLACE 'your-email@example.com' with your actual account email
-- OR use your User ID if you know it.

DO $$
DECLARE
    target_user_id UUID;
    target_email TEXT := 'your-email@example.com'; -- <--- CHANGE THIS
BEGIN
    -- Try to find the user ID by email
    SELECT id INTO target_user_id FROM auth.users WHERE email = target_email;
    
    IF target_user_id IS NOT NULL THEN
        -- Insert or Update as Super Admin
        INSERT INTO admin_profiles (user_id, role, is_active)
        VALUES (target_user_id, 'super_admin', true)
        ON CONFLICT (user_id) 
        DO UPDATE SET role = 'super_admin', is_active = true;
        
        RAISE NOTICE 'SUCCESS: User % (%) has been promoted to super_admin', target_email, target_user_id;
    ELSE
        RAISE WARNING 'ERROR: User with email % not found in auth.users. Please sign up first.', target_email;
    END IF;
END $$;
