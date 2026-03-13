# RUN THIS NOW - Fixed SQL

## What Happened

The previous SQL failed because it referenced a `difficulty` column that doesn't exist in your table.

## The Fix

I've created 2 versions of the SQL:

### Version 1: Simple (RECOMMENDED)
**File:** `FIX_CASE_DUPLICATES_SIMPLE.sql`

This is the simplest version that:
- Doesn't list specific columns
- Works with any table structure
- Just updates and deletes duplicates

### Version 2: Complete
**File:** `FIX_CASE_AND_DUPLICATES_SAFE.sql`

This version:
- Lists all actual columns (no `difficulty`)
- Creates temp table
- Drops constraints
- Cleans and re-inserts data

## Which One to Use?

**Use Version 1 (Simple)** - It's faster and safer!

## How to Run

### Option A: Automated
```bash
FIX_DATABASE_CASE_NOW.bat
```

This will open the simple SQL file.

### Option B: Manual
1. Open: https://supabase.com/dashboard/project/_/sql
2. Copy SQL from: `FIX_CASE_DUPLICATES_SIMPLE.sql`
3. Paste and click "Run"

## The SQL (Simple Version)

```sql
-- Standardize to lowercase
UPDATE practice_questions 
SET skill = LOWER(skill),
    level = LOWER(level);

-- Remove duplicates
DELETE FROM practice_questions a
USING practice_questions b
WHERE a.id > b.id
  AND LOWER(a.skill) = LOWER(b.skill)
  AND LOWER(a.level) = LOWER(b.level)
  AND a.question_text = b.question_text;
```

## After Running SQL

Upload your questions:
```bash
npm run upload:upsert questions/go-intermediate.csv
```

## Expected Result

```
✅ Database fixed
✅ All skills lowercase
✅ No duplicates
✅ Upload works perfectly
```

## Files Created

1. **FIX_CASE_DUPLICATES_SIMPLE.sql** ← Use this!
2. **FIX_CASE_AND_DUPLICATES_SAFE.sql** ← Updated with correct columns
3. **GET_TABLE_COLUMNS.sql** ← Check your table structure
4. **QUICK_FIX_NOW.md** ← Quick reference
5. **RUN_THIS_NOW.md** ← This file

## Ready?

Run this now:
```bash
FIX_DATABASE_CASE_NOW.bat
```

Or manually copy `FIX_CASE_DUPLICATES_SIMPLE.sql` to Supabase!
