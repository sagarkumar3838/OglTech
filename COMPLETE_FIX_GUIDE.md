# Complete Fix Guide - Case Sensitivity & Duplicates

## The Problem

You're seeing this error:
```
ERROR: duplicate key value violates unique constraint "unique_question_per_skill_level"
Key (skill, level, question_text)=(go, intermediate, What's the purpose of the net package for networking?) already exists.
```

## Root Cause

Your database has BOTH:
- `go` (lowercase) - 235 questions
- `Go` (capital G) - 90 questions

When you try to standardize to lowercase, it creates duplicates BEFORE removing them, which violates the unique constraint.

## The Solution (3 Steps)

### Step 1: Fix Database (Remove Duplicates + Standardize Case)

**Option A: Use the batch file (EASIEST)**
```bash
FIX_DATABASE_CASE_NOW.bat
```

This will:
1. Open Supabase SQL Editor
2. Open the SQL file in Notepad
3. Guide you through running it
4. Upload your questions automatically

**Option B: Manual SQL (if you prefer)**

1. Open Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql
2. Copy and paste this SQL: `FIX_CASE_AND_DUPLICATES_SAFE.sql`
3. Click "Run"

### Step 2: Upload with UPSERT

After fixing the database, upload your questions:

```bash
npm run upload:upsert questions/go-intermediate.csv
```

This will:
- Insert 36 new questions
- Update 100 existing questions
- Total: 136 questions (no duplicates!)

### Step 3: Verify

Check in Supabase:
```sql
SELECT skill, level, COUNT(*) as count
FROM practice_questions
WHERE skill = 'go'
GROUP BY skill, level;
```

Should show:
```
go | beginner     | 101
go | intermediate | 136
go | advanced     | 34
```

## Why This Solution Works

The new SQL script:
1. Creates a temporary table with cleaned data (lowercase, no duplicates)
2. Drops ALL unique constraints (no matter what they're named)
3. Deletes all questions from the main table
4. Inserts the cleaned data back
5. Re-adds the unique constraint
6. No constraint violations!

## For Other Skills

This fix works for ALL skills, not just Go. After running it, all your skills will be:
- Lowercase (go, java, python, react, etc.)
- No duplicates
- Ready for UPSERT uploads

## Future Uploads

Always use the UPSERT script:
```bash
npm run upload:upsert questions/YOUR_FILE.csv
```

This prevents duplicates by:
- Updating existing questions
- Inserting new questions
- Never creating duplicate rows

## Quick Reference

### Fix Database:
```bash
FIX_DATABASE_CASE_NOW.bat
```

### Upload Questions:
```bash
npm run upload:upsert questions/go-intermediate.csv
```

### Verify:
```sql
SELECT skill, COUNT(*) FROM practice_questions GROUP BY skill ORDER BY skill;
```

## Files You Need

1. `FIX_CASE_AND_DUPLICATES_SAFE.sql` - The database fix
2. `FIX_DATABASE_CASE_NOW.bat` - Automated batch file
3. `scripts/upload-csv-upsert.ts` - UPSERT upload script
4. `UPLOAD_UPSERT.bat` - Easy upload batch file

## What Happens Next

After running the fix:
1. All skills will be lowercase
2. All duplicates will be removed
3. You can upload any CSV file without errors
4. UPSERT will keep everything in sync

## Success Criteria

✅ No more "duplicate key" errors  
✅ All skills lowercase in database  
✅ Go intermediate has 136 questions  
✅ Can upload/update questions anytime  

## Need Help?

If you still see errors after running the fix:
1. Check the SQL output in Supabase
2. Verify the constraint was re-added
3. Make sure your CSV file has lowercase skill names

## Summary

1. Run: `FIX_DATABASE_CASE_NOW.bat`
2. Upload: `npm run upload:upsert questions/go-intermediate.csv`
3. Done! No more duplicates or case issues.
