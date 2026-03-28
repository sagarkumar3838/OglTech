# CRI System Modification Guide

## Overview
This guide provides detailed instructions for modifying the Career Readiness Index (CRI) system. All files have been extensively commented to make modifications easy and safe.

## File Structure and Modification Points

### 1. Database Layer (`create-cri-system.sql`)

#### Changing CRI Dimensions
**Location**: Section 4 - Default CRI Dimensions Configuration
```sql
-- To add a new dimension:
INSERT INTO cri_config (dimension_name, weight, description) VALUES
('New Dimension Name', 0.05, 'Description of the new dimension');

-- To modify existing weights (ensure total = 1.0):
UPDATE cri_config SET weight = 0.30 WHERE dimension_name = 'Problem Solving';
```

#### Modifying CRI Formulas
**Location**: Section 5 - CRI Calculation Function
```sql
-- Formula 1: Raw CRI calculation
-- Change dimension scoring logic around line 180

-- Formula 2: Balance adjustment
-- Modify balance factor: v_balance_factor := 0.20; (line 160)
-- Change formula: v_balanced_cri := v_raw_cri * (0.80 + v_balance_factor);

-- Formula 3: Confidence adjustment  
-- Change confidence threshold: v_confidence_threshold := 100; (line 165)
-- Modify formula: v_final_cri := v_balanced_cri * (0.85 + 0.15 * (v_confidence / 100));
```

#### Changing Score Ranges
**Location**: Multiple sections
```sql
-- Change valid score range (currently 0-100):
ALTER TABLE cri_calculations ADD CONSTRAINT check_cri_range 
    CHECK (final_cri >= 0 AND final_cri <= 200); -- Example: 0-200 range

-- Update validation in calculation function:
v_final_cri := GREATEST(0, LEAST(200, v_final_cri));
```

### 2. Service Layer (`client/src/services/criService.ts`)

#### Adding New API Methods
**Location**: CRI Service Class section
```typescript
// Add new method after existing methods:
static async getCareerSpecificCRI(careerId: string): Promise<CRICalculation[]> {
  // Implementation here
}
```

#### Modifying Score Thresholds
**Location**: getCRIInsights method (around line 200)
```typescript
// Change level thresholds:
if (score >= 95) {        // Changed from 90
  return {
    level: 'Master',      // Changed from 'Expert'
    // ... rest of configuration
  };
}
```

#### Adding New Insights
**Location**: getCRIInsights method
```typescript
// Add new insight level:
else if (score >= 85) {
  return {
    level: 'Professional',
    color: 'text-purple-600',
    message: 'Professional-level readiness.',
    recommendations: [
      'Seek senior-level opportunities',
      'Consider specialization paths'
    ]
  };
}
```

### 3. Frontend Component (`client/src/components/CRIDashboard.tsx`)

#### Adding New Dimension Icons
**Location**: Configuration section (around line 30)
```typescript
const dimensionIcons: Record<string, React.ReactNode> = {
  // Existing icons...
  'New Dimension': <NewIcon className="w-5 h-5" />,
  'Another Dimension': <AnotherIcon className="w-5 h-5" />,
};
```

#### Customizing Visual Appearance
**Location**: Circular Progress Score Display section
```typescript
// Change circle colors:
className="text-purple-500"  // Instead of text-brand

// Modify circle size:
className="relative w-40 h-40 mx-auto mb-4"  // Larger circle

// Change animation duration:
transition={{ duration: 2, delay: 0.5 }}  // Slower animation
```

#### Adding New Tabs
**Location**: Detailed Analysis Tabs section
```typescript
<TabsList className="grid w-full grid-cols-3">  {/* Changed from grid-cols-2 */}
  <TabsTrigger value="dimensions">Dimension Breakdown</TabsTrigger>
  <TabsTrigger value="analysis">Performance Analysis</TabsTrigger>
  <TabsTrigger value="history">Historical Trends</TabsTrigger>  {/* New tab */}
</TabsList>

// Add corresponding TabsContent:
<TabsContent value="history" className="space-y-4">
  <HistoricalTrendsComponent />
</TabsContent>
```

#### Modifying Layout Structure
**Location**: Main Dashboard Render section
```typescript
// Change grid layout:
<div className="grid grid-cols-1 md:grid-cols-4 gap-6">  {/* Changed from 3 columns */}

// Add new sections:
<div className="col-span-full">
  <NewSectionComponent />
</div>
```

## Common Modification Scenarios

### Scenario 1: Adding a New Skill Dimension

1. **Database**: Add dimension to `cri_config` table
```sql
INSERT INTO cri_config (dimension_name, weight, description) VALUES
('Technical Writing', 0.08, 'Ability to create clear technical documentation');
```

2. **Adjust other weights** to maintain total = 1.0:
```sql
UPDATE cri_config SET weight = 0.22 WHERE dimension_name = 'Problem Solving';
UPDATE cri_config SET weight = 0.18 WHERE dimension_name = 'Applied Execution';
-- etc.
```

3. **Frontend**: Add icon mapping
```typescript
'Technical Writing': <FileText className="w-5 h-5" />,
```

### Scenario 2: Changing CRI Score Levels

1. **Service**: Modify `getCRIInsights` method
```typescript
// Change thresholds and add new levels
if (score >= 95) {
  return { level: 'Master', color: 'text-purple-600', ... };
} else if (score >= 85) {
  return { level: 'Expert', color: 'text-green-600', ... };
}
// etc.
```

2. **Update recommendations** for each level
3. **Test with different score ranges** to ensure proper categorization

### Scenario 3: Modifying Calculation Formulas

1. **Database Function**: Edit `calculate_user_cri` function
```sql
-- Example: Change balance formula
v_balanced_cri := v_raw_cri * (0.80 + 0.20 * balance_factor);

-- Example: Add complexity penalty
v_complexity_penalty := calculate_complexity_penalty(v_total_attempts);
v_final_cri := v_balanced_cri * (1.0 - v_complexity_penalty);
```

2. **Update comments** to reflect formula changes
3. **Test thoroughly** with various user data scenarios

### Scenario 4: Adding Historical Tracking

1. **Database**: Modify trigger to keep historical records
```sql
-- Instead of ON CONFLICT DO UPDATE, insert new records
INSERT INTO cri_calculations (user_id, career_id, ...)
SELECT NEW.user_id, NULL, calc.raw_cri, ...
FROM calculate_user_cri(NEW.user_id) calc;
-- Remove the ON CONFLICT clause
```

2. **Service**: Add history methods
```typescript
static async getCRITrend(userId: string, days: number = 30): Promise<TrendData> {
  // Implementation
}
```

3. **Frontend**: Add trend visualization component

## Testing Your Modifications

### Database Changes
```sql
-- Test dimension configuration
SELECT * FROM cri_config ORDER BY weight DESC;

-- Test calculation function
SELECT * FROM calculate_user_cri('test-user-id');

-- Verify constraints
INSERT INTO cri_calculations (final_cri) VALUES (150); -- Should fail if range is 0-100
```

### Frontend Changes
```typescript
// Test with different CRI scores
const testCRI = { final_cri: 95, ... };
const insights = CRIService.getCRIInsights(testCRI);
console.log(insights.level); // Should show expected level
```

### Service Layer Changes
```typescript
// Test API calls
const cri = await CRIService.calculateUserCRI();
console.log('CRI calculated:', cri);

// Test validation
const isValid = CRIService.validateCRIData(cri);
console.log('Data valid:', isValid);
```

## Best Practices for Modifications

### 1. Always Backup First
```bash
# Backup database
pg_dump your_database > backup_before_cri_changes.sql

# Backup code
git commit -am "Backup before CRI modifications"
```

### 2. Test in Development
- Use a separate development database
- Test with various user scenarios
- Verify all edge cases

### 3. Maintain Documentation
- Update comments when changing logic
- Document new features in this guide
- Keep modification history

### 4. Gradual Rollout
- Deploy database changes first
- Test backend functionality
- Deploy frontend changes last
- Monitor for issues

## Troubleshooting Common Issues

### Issue: CRI Not Calculating
**Check**: 
- User has completed practice questions
- Dimension configuration exists
- Database function permissions

### Issue: Frontend Not Updating
**Check**:
- API calls returning data
- State management working
- Component re-rendering properly

### Issue: Score Ranges Invalid
**Check**:
- Database constraints
- Validation logic in service
- Formula calculations

## Advanced Customizations

### Custom Dimension Scoring
```sql
-- Example: Weight dimensions by user's career level
CASE 
  WHEN user_career_level = 'senior' THEN dimension_weight * 1.2
  WHEN user_career_level = 'junior' THEN dimension_weight * 0.8
  ELSE dimension_weight
END
```

### Dynamic Recommendations
```typescript
// Generate recommendations based on specific weaknesses
static generatePersonalizedRecommendations(cri: CRICalculation): string[] {
  const weakDimensions = this.getWeakestDimensions(cri.dimension_scores);
  return weakDimensions.map(dim => this.getRecommendationFor(dim));
}
```

### Integration with Learning Paths
```typescript
// Connect CRI results to learning recommendations
static async getRecommendedLearningPath(cri: CRICalculation): Promise<LearningPath> {
  const weakAreas = this.analyzeDimensionPerformance(cri.dimension_scores).weakest;
  return await LearningPathService.getPathForWeaknesses(weakAreas);
}
```

This guide should help you safely modify any aspect of the CRI system while maintaining its functionality and reliability.