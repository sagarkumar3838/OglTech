# Fix: "practice_questions_level_check" Constraint Error

## 🚨 The Error
```
❌ Error: new row for relation "practice_questions" violates check constraint "practice_questions_level_check"
```

## 🔍 What's Happening

Your database has a CHECK constraint that only allows specific values for the `level` column:

**Old Constraint (Capitalized)**:
```sql
CHECK (level IN ('Beginner', 'Intermediate', 'Advanced'))
```

**Your Upload Script (Lowercase)**:
```typescript
level: row.level?.toLowerCase()  // Converts to 'beginner', 'intermediate', 'advanced'
```

**Result**: Constraint rejects lowercase values! ❌

## ✅ The Solution

Update the constraint to accept lowercase values:

### Quick Fix (Copy-Paste This)

```sql
-- Fix the constraint
ALTER TABLE practice_questions 
DROP CONSTRAINT IF EXISTS practice_questions_level_check;

ALTER TABLE practice_questions
ADD CONSTRAINT practice_questions_level_check 
CHECK (level IN ('beginner', 'intermediate', 'advanced'));

-- Normalize existing data
UPDATE practice_questions 
SET skill = LOWER(skill), 
    level = LOWER(level);
```

## 🎯 Step-by-Step

### Step 1: Open Supabase SQL Editor
1. Go to Supabase Dashboard
2. Click "SQL Editor" in left sidebar

### Step 2: Run the Fix
Copy and paste the SQL above, then click "Run"

### Step 3: Upload Questions
Now your upload will work:
```bash
npm run upload:upsert questions/java-intermediate.csv
```

## 📁 Files to Use

### Easiest: One-Liner
`RUN_THIS_SQL_NOW.sql` - Copy-paste ready

### Simple: With Verification
`FIX_SKILLS_SIMPLE.sql` - Shows before/after

### Complete: Full Fix
`FIX_LEVEL_CONSTRAINT_COMPLETE.sql` - Detailed with comments

## 🔧 What This Does

### Before Fix
```
Database Constraint:
✅ 'Beginner', 'Intermediate', 'Advanced' (capitalized)
❌ 'beginner', 'intermediate', 'advanced' (lowercase)

Upload Script:
Sends: 'beginner' (lowercase)

Result: REJECTED! ❌
```

### After Fix
```
Database Constraint:
✅ 'beginner', 'intermediate', 'advanced' (lowercase)

Upload Script:
Sends: 'beginner' (lowercase)

Result: ACCEPTED! ✅
```

## 🎨 Why This Happened

1. **Original database** used capitalized levels: "Beginner", "Intermediate", "Advanced"
2. **We updated upload scripts** to use lowercase for consistency
3. **Database constraint** still expected capitalized values
4. **Uploads failed** because lowercase didn't match constraint

## ✅ What Gets Fixed

1. **Constraint updated** - Now accepts lowercase values
2. **Existing data normalized** - All levels converted to lowercase
3. **Upload scripts work** - No more constraint violations
4. **Duplicate skills fixed** - All skills grouped correctly

## 🚀 After Running the Fix

### You Can Upload Normally
```bash
npm run upload:upsert questions/java-intermediate.csv
```

### No More Errors
```
✅ Uploaded: 188
⏭️  Skipped: 0
❌ Errors: 0
```

### Dashboard Shows Correctly
```
java (188 questions) ← Single row, all lowercase!
```

## 🔍 Verify It Worked

Check the constraint:
```sql
SELECT 
    conname as constraint_name,
    pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint
WHERE conrelid = 'practice_questions'::regclass
  AND conname LIKE '%level%';
```

Expected result:
```
constraint_name: practice_questions_level_check
constraint_definition: CHECK (level IN ('beginner', 'intermediate', 'advanced'))
```

Check the data:
```sql
SELECT DISTINCT level, COUNT(*) 
FROM practice_questions 
GROUP BY level 
ORDER BY level;
```

Expected result:
```
level        | count
-------------|------
advanced     | 300
beginner     | 300
intermediate | 300
```

All lowercase! ✅

## 🚨 Important Notes

1. **Run this ONCE** - It updates the constraint and data
2. **Safe to run multiple times** - Uses `IF EXISTS` to prevent errors
3. **No data loss** - Only changes capitalization
4. **Upload scripts already fixed** - They use lowercase automatically

## 💡 Why Lowercase?

- **Consistency**: One standard format
- **Simplicity**: No capitalization confusion
- **Database best practice**: Lowercase for enum-like values
- **Prevents duplicates**: "java" and "Java" are now the same

## 🎉 Summary

**Problem**: Constraint expected capitalized levels, upload sent lowercase

**Solution**: Update constraint to accept lowercase, normalize existing data

**Result**: Uploads work, no duplicates, consistent data

## 📞 Still Getting Errors?

If you still see the constraint error after running the fix:

1. **Verify the SQL ran successfully** - Check for error messages
2. **Check the constraint** - Run `CHECK_LEVEL_CONSTRAINT.sql`
3. **Clear any cached connections** - Restart your terminal
4. **Try uploading again** - The error should be gone

## ✅ Complete Fix Command

Just copy-paste this into Supabase SQL Editor:

```sql
ALTER TABLE practice_questions DROP CONSTRAINT IF EXISTS practice_questions_level_check;
ALTER TABLE practice_questions ADD CONSTRAINT practice_questions_level_check CHECK (level IN ('beginner', 'intermediate', 'advanced'));
UPDATE practice_questions SET skill = LOWER(skill), level = LOWER(level);
```

Done! ✅
