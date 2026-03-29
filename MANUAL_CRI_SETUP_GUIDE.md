# Manual CRI Assessment System Setup Guide

## Issue Resolution

The foreign key constraint error occurs because the sample data references a user ID that doesn't exist in the `auth.users` table. Here's how to fix it:

## Step 1: Run the Fixed SQL Setup

1. Go to your **Supabase Dashboard**
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `fix-cri-foreign-key-issue.sql`
4. Click **Run**

This will:
- ✅ Create all CRI tables without problematic sample data
- ✅ Add missing columns to user_profiles
- ✅ Set up proper RLS policies
- ✅ Create assessment configurations (no user dependencies)

## Step 2: Add Sample Data for Testing

### Option A: Use Existing User (Recommended)

If you have existing users in your system:

```sql
-- First, find a real user ID
SELECT id, email FROM auth.users LIMIT 5;

-- Then use that ID to add sample data
SELECT add_sample_cri_data_for_user('YOUR_REAL_USER_ID_HERE');
```

### Option B: Create Test User

If you need a test user:

```sql
-- Insert a test user profile (use a real auth.users ID)
INSERT INTO user_profiles (user_id, full_name, email, career_goal) 
VALUES ('YOUR_REAL_USER_ID', 'Test User', 'test@example.com', 'Frontend Developer');

-- Add sample CRI data
SELECT add_sample_cri_data_for_user('YOUR_REAL_USER_ID');
```

## Step 3: Verify Setup

Run this query to check everything is working:

```sql
-- Check tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('user_assessments', 'user_cri_metrics', 'assessment_configurations');

-- Check sample data
SELECT * FROM admin_cri_dashboard LIMIT 3;

-- Check assessment configurations
SELECT assessment_type, skill, level FROM assessment_configurations LIMIT 5;
```

## Step 4: Test the Dashboard

The CRI dashboard component is ready to use:

### Add to Your Routes

```typescript
// In your main routing file (App.tsx or similar)
import CRICalculationDashboard from '@/components/candidate/CRICalculationDashboard';

// Add this route
<Route 
  path="/cri-dashboard" 
  element={<CRICalculationDashboard userRole="manager" candidateId="sample" />} 
/>
```

### Add Navigation Link

```typescript
// In your navigation component
<Link to="/cri-dashboard" className="nav-link">
  CRI Assessment Dashboard
</Link>
```

## Step 5: Integration with Real Data

### Update the Service

Modify `client/src/services/criCalculationService.ts` to use real data:

```typescript
// Replace mock data with real database calls
static async calculateUserCRI(userId: string): Promise<CRIMetrics> {
  // Fetch real assessments from database
  const { data: assessments, error } = await supabase
    .from('user_assessments')
    .select('*')
    .eq('user_id', userId);
  
  // Continue with calculation logic...
}
```

### Update the Dashboard Component

In `CRICalculationDashboard.tsx`, replace the mock data:

```typescript
// Replace mockCandidateData with real API call
useEffect(() => {
  const fetchCandidateData = async () => {
    const { data, error } = await supabase
      .from('admin_cri_dashboard')
      .select('*')
      .eq('user_id', candidateId)
      .single();
    
    if (data) {
      setCandidateData(data);
    }
  };
  
  fetchCandidateData();
}, [candidateId]);
```

## Troubleshooting

### If SQL fails to run:
- Check you have proper permissions
- Run statements individually if needed
- Ensure no conflicting table names

### If foreign key errors persist:
- Verify the user ID exists in `auth.users`
- Use the `add_sample_cri_data_for_user()` function
- Check RLS policies aren't blocking access

### If dashboard doesn't load:
- Verify the route is properly configured
- Check browser console for errors
- Ensure Supabase client is properly initialized

## Files Structure

```
├── fix-cri-foreign-key-issue.sql          # Fixed database setup
├── client/src/components/candidate/
│   └── CRICalculationDashboard.tsx         # Main dashboard component
├── client/src/services/
│   └── criCalculationService.ts            # CRI calculation logic
└── client/src/pages/
    └── CRICalculationPage.tsx              # Page wrapper
```

## Success Indicators

✅ All CRI tables created without errors  
✅ Sample assessment configurations inserted  
✅ Admin dashboard view accessible  
✅ Sample user data added successfully  
✅ Dashboard component renders without errors  

## Next Steps

1. **Complete the manual setup** using this guide
2. **Test with sample data** to verify functionality
3. **Integrate with existing assessments** by connecting real user data
4. **Customize the dashboard** for your specific needs
5. **Add authentication checks** for proper user access

The CRI Assessment System will be fully functional once you complete these manual setup steps!