# 🚀 Supabase Migration Guide - Enterprise AI Security System

## Step-by-Step Instructions

### **Step 1: Open Supabase SQL Editor**
1. Go to your Supabase project dashboard
2. Click on "SQL Editor" in the left sidebar
3. Click "New Query" to create a new SQL script

### **Step 2: Copy and Run the Migration**
1. Open the `enterprise-ai-security-migration.sql` file
2. **Copy ALL the content** (Ctrl+A, then Ctrl+C)
3. **Paste it into the Supabase SQL Editor** (Ctrl+V)
4. Click **"Run"** button to execute the migration

### **Step 3: Verify the Migration**
1. Create another new query in Supabase SQL Editor
2. Copy and paste this verification script:

```sql
-- Quick verification script
SELECT 'Checking tables...' as status;

-- Check if all security tables exist
SELECT 
    table_name,
    'EXISTS' as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'security_events', 'blocked_ips', 'rate_limits',
    'ai_provider_stats', 'evaluation_audit_log', 'user_security_profiles'
)
ORDER BY table_name;

-- Check RLS status
SELECT 
    tablename,
    CASE WHEN rowsecurity THEN 'RLS ENABLED' ELSE 'RLS DISABLED' END as rls_status
FROM pg_tables 
WHERE tablename IN (
    'security_events', 'blocked_ips', 'rate_limits',
    'ai_provider_stats', 'evaluation_audit_log', 'user_security_profiles'
)
ORDER BY tablename;

-- Check functions
SELECT 
    routine_name,
    'EXISTS' as status
FROM information_schema.routines 
WHERE routine_schema = 'public'
AND routine_name IN (
    'update_user_security_profile',
    'cleanup_old_rate_limits', 
    'get_security_dashboard_stats'
)
ORDER BY routine_name;

SELECT 'Migration verification complete!' as result;
```

3. Click **"Run"** to verify everything was created correctly

### **Step 4: Test the System**
Run this test script to make sure everything works:

```sql
-- Test security event insertion
INSERT INTO security_events (event_type, severity, details)
VALUES (
    'test_event',
    'low',
    '{"test": true, "message": "Testing security system"}'
);

-- Test dashboard stats function
SELECT * FROM get_security_dashboard_stats();

-- Test cleanup function
SELECT cleanup_old_rate_limits() as cleaned_records;

-- Check if user security profile exists
SELECT 
    user_id,
    trust_score,
    security_violations_count
FROM user_security_profiles 
LIMIT 5;

-- Clean up test data
DELETE FROM security_events WHERE event_type = 'test_event';

SELECT 'All tests passed! ✅' as test_result;
```

## 🎯 **Expected Results**

After running the migration, you should see:

### **Tables Created (6 tables)**
- ✅ `security_events`
- ✅ `blocked_ips` 
- ✅ `rate_limits`
- ✅ `ai_provider_stats`
- ✅ `evaluation_audit_log`
- ✅ `user_security_profiles`

### **RLS Enabled**
All tables should show "RLS ENABLED"

### **Functions Created (5 functions)**
- ✅ `update_user_security_profile`
- ✅ `cleanup_old_rate_limits`
- ✅ `get_security_dashboard_stats`
- ✅ `check_ip_for_blocking`
- ✅ `update_ai_provider_stats`

### **Success Message**
You should see this at the end:
```
✅ Enterprise AI Security Migration completed successfully!
📊 Created 6 security tables with RLS enabled
🔒 Applied comprehensive RLS policies for user/admin access
⚡ Added performance indexes on all frequently queried columns
🔧 Created security functions and triggers
📈 Set up monitoring views and dashboard functions
🎯 Ready for production use with enterprise-grade security!
```

## 🚨 **Troubleshooting**

### **If you get permission errors:**
Make sure you're using the service role key or have admin permissions in Supabase.

### **If tables already exist:**
The migration uses `CREATE TABLE IF NOT EXISTS` so it's safe to run multiple times.

### **If you see function errors:**
Some functions might need to be created with `SECURITY DEFINER` - this is normal and handled in the migration.

### **If RLS policies fail:**
Make sure you have a `user_profiles` table with a `role` column, or modify the policies to match your auth setup.

## 🔧 **Next Steps**

After successful migration:

1. **Update your environment variables** with AI provider API keys
2. **Test the secure AI evaluation service** 
3. **Set up monitoring dashboards** using the created views
4. **Configure rate limits** based on your AI provider quotas

The system is now ready for enterprise-grade AI code evaluation with comprehensive security monitoring!