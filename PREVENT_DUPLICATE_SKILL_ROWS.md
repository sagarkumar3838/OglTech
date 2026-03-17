# Prevent Duplicate Skill Rows in Dashboard

## 🎯 Problem
When uploading questions, you see duplicate skill rows in the dashboard:
- "java" (lowercase) - 0 questions
- "Java" (capitalized) - 188 questions

This happens because skill names have inconsistent capitalization.

## ✅ Solution (2 Steps)

### Step 1: Fix Existing Database (Run Once)

Run this SQL in Supabase SQL Editor:

```sql
-- Normalize all existing skills to lowercase
UPDATE practice_questions
SET skill = LOWER(skill),
    level = LOWER(level);
```

Or use the provided file:
1. Open Supabase Dashboard → SQL Editor
2. Copy contents of `FIX_ALL_SKILLS_CASE_NORMALIZE.sql`
3. Click "Run"

### Step 2: Upload Scripts Already Fixed ✅

The following upload scripts have been updated to always use lowercase:
- `scripts/upload-single-csv.ts` ✅
- `scripts/upload-csv-with-options.ts` ✅

These scripts now automatically convert skill names to lowercase before inserting:
```typescript
skill: row.skill?.toLowerCase(), // Always lowercase to prevent duplicates
level: row.level?.toLowerCase(), // Always lowercase for consistency
```

## 🚀 How to Upload Questions Now

### Method 1: Using npm script (Recommended)
```bash
npm run upload:upsert questions/java-intermediate.csv
```

### Method 2: Direct script
```bash
npx tsx scripts/upload-single-csv.ts questions/java-intermediate.csv
```

### Method 3: Fix CSV first, then upload
```bash
# Fix formatting issues
npx tsx scripts/fix-java-intermediate-complete.ts

# Upload
npm run upload:upsert questions/java-intermediate.csv
```

## ✅ Verification

After running the SQL fix, check your dashboard:

```sql
-- Should show only ONE row per skill (all lowercase)
SELECT 
    skill,
    COUNT(*) as total_questions
FROM practice_questions
GROUP BY skill
ORDER BY skill;
```

Expected result:
```
skill          | total_questions
---------------|----------------
ansible        | 300
angular        | 300
aws            | 300
azure          | 300
java           | 188  ← Only ONE row for java
javascript     | 300
...
```

## 🎨 CSV Format

Your CSV files can have ANY capitalization:
```csv
skill,level,question_text,...
"Java","Intermediate","What is polymorphism?",...
"JAVA","INTERMEDIATE","What is inheritance?",...
"java","intermediate","What is encapsulation?",...
```

All will be converted to lowercase automatically:
- "Java" → "java"
- "JAVA" → "java"
- "Intermediate" → "intermediate"

## 🔧 What Changed

### Before (❌ Creates Duplicates)
```typescript
skill: row.skill,  // Uses whatever is in CSV
level: row.level,  // Uses whatever is in CSV
```

### After (✅ Prevents Duplicates)
```typescript
skill: row.skill?.toLowerCase(),  // Always lowercase
level: row.level?.toLowerCase(),  // Always lowercase
```

## 📊 Dashboard Behavior

### Before Fix
```
Dashboard shows:
- java (0 questions)
- Java (188 questions)  ← Duplicate row!
```

### After Fix
```
Dashboard shows:
- java (188 questions)  ← Single row!
```

## 💡 Why This Works

1. **Database normalization**: All existing skills converted to lowercase
2. **Upload script enforcement**: New questions always inserted with lowercase
3. **Consistent grouping**: Dashboard groups by skill name, so all "java" questions appear together

## 🚨 Important Notes

1. **Run the SQL fix ONCE** - It updates all existing data
2. **Upload scripts are already fixed** - No need to modify them
3. **CSV files don't need changes** - Capitalization is handled automatically
4. **No more duplicate rows** - All questions for a skill appear in ONE row

## 🎯 Next Steps

1. Run `FIX_ALL_SKILLS_CASE_NORMALIZE.sql` in Supabase (if not done already)
2. Upload new questions using `npm run upload:upsert questions/your-file.csv`
3. Check dashboard - should see only ONE row per skill
4. Continue uploading - no more duplicates will be created!

## ✅ Complete Example

```bash
# Step 1: Fix database (run once)
# Copy FIX_ALL_SKILLS_CASE_NORMALIZE.sql to Supabase SQL Editor and run

# Step 2: Upload questions (works every time)
npm run upload:upsert questions/java-intermediate.csv

# Step 3: Verify
# Check dashboard - should see:
# java (188 questions) ← Single row!
```

## 🎉 Result

- ✅ No duplicate skill rows in dashboard
- ✅ All questions for a skill appear together
- ✅ Consistent data across the entire database
- ✅ Future uploads automatically use lowercase
