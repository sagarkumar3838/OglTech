# CRI Assessment System Setup Guide

## Issue Resolution

The database structure issues have been identified and resolved. The main problems were:

1. **Missing Tables**: The CRI assessment tables (`user_assessments`, `user_cri_metrics`, etc.) don't exist yet
2. **Missing Columns**: The `user_profiles` table is missing `full_name`, `email`, and `career_goal` columns
3. **Column References**: The admin dashboard was trying to reference non-existent columns

## Solution

### Step 1: Run SQL Setup (Manual)

Since automated SQL execution isn't available, you need to run the SQL manually in the Supabase dashboard:

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `create-cri-system-compatible.sql`
4. Click **Run** to execute

### Step 2: Verify Setup

After running the SQL, verify the setup by checking these tables exist:
- `user_assessments`
- `user_cri_metrics` 
- `cri_calculation_history`
- `assessment_configurations`
- `admin_cri_dashboard` (view)

### Step 3: Test the CRI Dashboard

The CRI calculation dashboard is ready to use:

**File**: `client/src/components/candidate/CRICalculationDashboard.tsx`
**Route**: Add to your routing system
**Service**: `client/src/services/criCalculationService.ts`

## CRI Calculation Logic

### Assessment Types & Weights
- **MCQ Assessment**: 30% weight - Knowledge & Theory
- **Coding Assessment**: 40% weight - Practical Implementation  
- **Scenario Assessment**: 30% weight - Problem Solving & Decision Making

### CRI Skill Dimensions
- **Problem Solving**: 25% weight
- **Applied Execution**: 20% weight
- **Communication**: 20% weight
- **Learning Agility**: 15% weight
- **Attention to Detail**: 10% weight
- **AI Collaboration**: 10% weight

### Calculation Steps
1. **Raw Score**: Weighted average across all skill dimensions
2. **Balance Factor**: Penalizes extreme variations (0.5-1.0 range)
3. **Reliability Score**: Measures consistency across assessment types
4. **Final CRI**: Raw Score × Balance Factor × Reliability Score

## Dashboard Features

### Manager View
- High-level CRI metrics with trend indicators
- Assessment type breakdown charts
- Hiring decision recommendations
- Confidence and integrity scores

### Technical View  
- Detailed skill dimension analysis
- Real-time calculation process visualization
- Assessment-specific breakdowns
- Performance metrics and timing data

## Integration Steps

### 1. Add Route
```typescript
// In your main routing file
import CRICalculationDashboard from '@/components/candidate/CRICalculationDashboard';

// Add route
<Route path="/cri-calculation/:candidateId" element={
  <CRICalculationDashboard userRole="manager" candidateId={candidateId} />
} />
```

### 2. Add Navigation
```typescript
// In your admin navigation
<Link to="/cri-calculation/sample-user">
  CRI Assessment Dashboard
</Link>
```

### 3. Connect Real Data
The dashboard currently uses mock data. To connect real data:

1. Update `criCalculationService.ts` to fetch from your database
2. Replace mock data in the dashboard component
3. Add user authentication checks

## Sample Data

The SQL setup includes sample data for testing:
- Sample user assessments (MCQ, Coding, Scenario)
- Calculated CRI metrics
- Assessment configurations

## Next Steps

1. **Run the SQL setup** in Supabase dashboard
2. **Test the dashboard** with sample data
3. **Integrate with existing assessment system**
4. **Add real user data** and authentication
5. **Customize for your specific needs**

## Troubleshooting

### If tables don't create:
- Check Supabase permissions
- Ensure you're using the service role key
- Run SQL statements individually if needed

### If RLS policies fail:
- Disable RLS temporarily during setup
- Re-enable after tables are created
- Check user authentication setup

### If admin view fails:
- Verify `user_profiles` table has required columns
- Check that `auth.users` is accessible
- Ensure proper JOIN relationships

## Files Created/Updated

1. `create-cri-system-compatible.sql` - Database setup
2. `client/src/components/candidate/CRICalculationDashboard.tsx` - Dashboard component
3. `client/src/services/criCalculationService.ts` - Calculation service
4. `client/src/pages/CRICalculationPage.tsx` - Page wrapper

The CRI Assessment System is now ready for integration with your existing skill evaluation platform!