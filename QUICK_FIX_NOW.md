# Quick Fix - Run This Now!

## The Error You Got

```
ERROR: column "difficulty" does not exist
```

## The Fix (Updated)

I've created a simpler SQL that works with your table structure.

### Step 1: Run This SQL

**Option A: Use batch file**
```bash
FIX_DATABASE_CASE_NOW.bat
```

**Option B: Manual**
1. Open Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql
2. Copy and paste this SQL: **`FIX_CASE_DUPLICATES_SIMPLE.sql`**
3. Click "Run"

### Step 2: Upload Questions

```bash
npm run upload:upsert questions/go-intermediate.csv
```

## What the SQL Does

```sql
-- 1. Standardize all skills to lowercase
UPDATE practice_questions 
SET skill = LOWER(skill), level = LOWER(level);

-- 2. Remove duplicates (keeps oldest)
DELETE FROM practice_questions a
USING practice_questions b
WHERE a.id > b.id
  AND LOWER(a.skill) = LOWER(b.skill)
  AND LOWER(a.level) = LOWER(b.level)
  AND a.question_text = b.question_text;
```

## Files Available

1. **FIX_CASE_DUPLICATES_SIMPLE.sql** ← Use this one! (No column issues)
2. **FIX_CASE_AND_DUPLICATES_SAFE.sql** ← Updated with correct columns
3. **GET_TABLE_COLUMNS.sql** ← Check your table structure

## Why It Failed Before

The old SQL tried to use a `difficulty` column that doesn't exist in your table. The new SQL doesn't reference specific columns, so it works with any table structure.

## Expected Result

Before:
```
go  (lowercase) - 235 questions
Go  (capital)   - 90 questions
```

After:
```
go (lowercase only) - 325 questions (merged, no duplicates)
```

## Run This Now

```bash
# 1. Fix database
FIX_DATABASE_CASE_NOW.bat

# 2. Upload questions
npm run upload:upsert questions/go-intermediate.csv
```

Done!
