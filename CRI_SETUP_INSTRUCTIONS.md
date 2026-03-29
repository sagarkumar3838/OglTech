# CRI Assessment System - Step-by-Step Setup Instructions

## 🚨 IMPORTANT: Run These Files in Order

The previous SQL file failed because it tried to delete from tables that didn't exist yet. These new files create everything step-by-step to avoid any errors.

## Step-by-Step Setup

### Step 1: Create Tables
**File**: `STEP1_CREATE_CRI_TABLES_ONLY.sql`
- Creates all 4 CRI tables
- Adds missing columns to user_profiles
- Creates indexes for performance
- **No data operations** - just table structure

### Step 2: Create Functions
**File**: `STEP2_CREATE_CRI_FUNCTIONS.sql`
- Creates update triggers
- Creates CRI history tracking
- Creates helper function for adding sample data
- **No data operations** - just functions

### Step 3: Create Security Policies
**File**: `STEP3_CREATE_CRI_POLICIES.sql`
- Enables Row Level Security (RLS)
- Creates access policies for users and admins
- **No data operations** - just security

### Step 4: Insert Configurations
**File**: `STEP4_INSERT_CRI_CONFIGURATIONS.sql`
- Inserts assessment configurations for different skills
- **Safe data operations** - no user dependencies

### Step 5: Create Views
**File**: `STEP5_CREATE_CRI_VIEWS.sql`
- Creates admin dashboard view
- Grants necessary permissions
- **No data operations** - just views

### Step 6: Test Everything
**File**: `STEP6_TEST_CRI_SYSTEM.sql`
- Verifies all tables exist
- Checks configurations were inserted
- Tests admin view access
- Shows next steps

## 🔧 How to Run

### Option 1: Supabase Dashboard (Recommended)
1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste **STEP1_CREATE_CRI_TABLES_ONLY.sql**
4. Click **Run**
5. Wait for success message
6. Repeat for STEP2, STEP3, STEP4, STEP5, STEP6

### Option 2: Command Line (If available)
```bash
# Run each step in order
psql -h your-host -d your-db -f STEP1_CREATE_CRI_TABLES_ONLY.sql
psql -h your-host -d your-db -f STEP2_CREATE_CRI_FUNCTIONS.sql
psql -h your-host -d your-db -f STEP3_CREATE_CRI_POLICIES.sql
psql -h your-host -d your-db -f STEP4_INSERT_CRI_CONFIGURATIONS.sql
psql -h your-host -d your-db -f STEP5_CREATE_CRI_VIEWS.sql
psql -h your-host -d your-db -f STEP6_TEST_CRI_SYSTEM.sql
```

## 🧪 After Setup: Add Sample Data

### Find Real User ID
```sql
SELECT id, email FROM auth.users LIMIT 5;
```

### Add Sample CRI Data
```sql
-- Replace 'your-real-user-id' with actual UUID from above query
SELECT add_sample_cri_data_for_user('your-real-user-id');
```

### Verify Sample Data
```sql
SELECT * FROM admin_cri_dashboard;
```

## ✅ Success Indicators

After running all steps, you should see:
- ✅ "Step X Complete" messages from each file
- ✅ 4 CRI tables created
- ✅ 24+ assessment configurations inserted
- ✅ Admin dashboard view accessible
- ✅ Helper function available

## 🚀 Next Steps

1. **Complete the 6-step setup** above
2. **Add sample data** using a real user ID
3. **Add CRI route** to your React app:
   ```typescript
   <Route path="/cri-calculation/:candidateId?" element={<CRICalculationPage />} />
   ```
4. **Test the dashboard** by navigating to `/cri-calculation`

## 🔍 Troubleshooting

### If Step 1 fails:
- Check Supabase permissions
- Ensure you're using the correct database
- Try running smaller sections individually

### If foreign key errors occur:
- Make sure auth.users table exists
- Use real user IDs from auth.users table
- Don't use fake/dummy UUIDs

### If RLS policies fail:
- Check if you have admin permissions
- Try disabling RLS temporarily during setup
- Re-enable after all tables are created

## 📁 Files Summary

| File | Purpose | Safe to Re-run |
|------|---------|----------------|
| STEP1_CREATE_CRI_TABLES_ONLY.sql | Create table structure | ✅ Yes |
| STEP2_CREATE_CRI_FUNCTIONS.sql | Create functions/triggers | ✅ Yes |
| STEP3_CREATE_CRI_POLICIES.sql | Create security policies | ✅ Yes |
| STEP4_INSERT_CRI_CONFIGURATIONS.sql | Insert configurations | ✅ Yes |
| STEP5_CREATE_CRI_VIEWS.sql | Create admin views | ✅ Yes |
| STEP6_TEST_CRI_SYSTEM.sql | Test and verify setup | ✅ Yes |

All files use `IF NOT EXISTS` and `ON CONFLICT DO NOTHING` to prevent errors when re-running.

The CRI Assessment System will be fully functional after completing these 6 steps!