-- =====================================================
-- Security Migration Verification Script
-- =====================================================
-- Run this after the main migration to verify everything works correctly
-- Copy and paste this entire file into Supabase SQL Editor

-- Test 1: Verify all tables exist and have correct structure
SELECT 'Testing table creation...' as test_step;

SELECT 
    table_name,
    CASE 
        WHEN table_name IN (
            'security_events', 'blocked_ips', 'rate_limits',
            'ai_provider_stats', 'evaluation_audit_log', 'user_security_profiles'
        ) THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'security_events', 'blocked_ips', 'rate_limits',
    'ai_provider_stats', 'evaluation_audit_log', 'user_security_profiles'
)
ORDER BY table_name;

-- Test 2: Verify RLS is enabled
SELECT 'Testing RLS configuration...' as test_step;

SELECT 
    tablename,
    CASE 
        WHEN rowsecurity THEN '✅ RLS ENABLED'
        ELSE '❌ RLS DISABLED'
    END as rls_status
FROM pg_tables 
WHERE tablename IN (
    'security_events', 'blocked_ips', 'rate_limits',
    'ai_provider_stats', 'evaluation_audit_log', 'user_security_profiles'
)
ORDER BY tablename;

-- Test 3: Count RLS policies
SELECT 'Testing RLS policies...' as test_step;

SELECT 
    schemaname,
    tablename,
    COUNT(*) as policy_count
FROM pg_policies 
WHERE tablename IN (
    'security_events', 'blocked_ips', 'rate_limits',
    'ai_provider_stats', 'evaluation_audit_log', 'user_security_profiles'
)
GROUP BY schemaname, tablename
ORDER BY tablename;

-- Test 4: Verify indexes
SELECT 'Testing indexes...' as test_step;

SELECT 
    tablename,
    COUNT(*) as index_count
FROM pg_indexes 
WHERE tablename IN (
    'security_events', 'blocked_ips', 'rate_limits',
    'ai_provider_stats', 'evaluation_audit_log', 'user_security_profiles'
)
GROUP BY tablename
ORDER BY tablename;

-- Test 5: Verify functions exist
SELECT 'Testing functions...' as test_step;

SELECT 
    routine_name,
    routine_type,
    CASE 
        WHEN routine_name IN (
            'update_user_security_profile',
            'cleanup_old_rate_limits',
            'get_security_dashboard_stats',
            'check_ip_for_blocking',
            'update_ai_provider_stats'
        ) THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM information_schema.routines 
WHERE routine_schema = 'public'
AND routine_name IN (
    'update_user_security_profile',
    'cleanup_old_rate_limits', 
    'get_security_dashboard_stats',
    'check_ip_for_blocking',
    'update_ai_provider_stats'
)
ORDER BY routine_name;

-- Test 6: Verify triggers
SELECT 'Testing triggers...' as test_step;

SELECT 
    trigger_name,
    event_object_table,
    action_timing,
    event_manipulation
FROM information_schema.triggers 
WHERE event_object_table IN (
    'security_events', 'blocked_ips', 'rate_limits',
    'ai_provider_stats', 'user_security_profiles'
)
ORDER BY event_object_table, trigger_name;

-- Test 7: Test security event insertion and trigger
SELECT 'Testing security event trigger...' as test_step;

-- Insert a test security event (this should trigger the security profile update)
INSERT INTO security_events (event_type, severity, details, user_id)
VALUES (
    'test_security_violation',
    'medium',
    '{"test": true, "description": "Migration verification test"}',
    auth.uid()
);

-- Check if security profile was created/updated
SELECT 
    user_id,
    trust_score,
    security_violations_count,
    CASE 
        WHEN security_violations_count > 0 THEN '✅ TRIGGER WORKING'
        ELSE '❌ TRIGGER NOT WORKING'
    END as trigger_status
FROM user_security_profiles 
WHERE user_id = auth.uid();

-- Test 8: Test cleanup function
SELECT 'Testing cleanup function...' as test_step;

SELECT cleanup_old_rate_limits() as deleted_records;

-- Test 9: Test dashboard stats function
SELECT 'Testing dashboard stats function...' as test_step;

SELECT * FROM get_security_dashboard_stats();

-- Test 10: Verify views
SELECT 'Testing monitoring views...' as test_step;

SELECT 
    table_name,
    CASE 
        WHEN table_name IN (
            'security_events_summary',
            'ai_provider_performance', 
            'user_security_overview'
        ) THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM information_schema.views 
WHERE table_schema = 'public'
AND table_name IN (
    'security_events_summary',
    'ai_provider_performance',
    'user_security_overview'
)
ORDER BY table_name;

-- Cleanup test data
DELETE FROM security_events WHERE event_type = 'test_security_violation';

-- Final verification summary
SELECT 'Migration verification completed!' as result;

-- Show sample data counts
SELECT 
    'security_events' as table_name,
    COUNT(*) as record_count
FROM security_events
UNION ALL
SELECT 
    'user_security_profiles' as table_name,
    COUNT(*) as record_count
FROM user_security_profiles
UNION ALL
SELECT 
    'ai_provider_stats' as table_name,
    COUNT(*) as record_count
FROM ai_provider_stats
ORDER BY table_name;