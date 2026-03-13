# DO THIS NOW - Simple 3-Step Fix

## Your Problem
- 36 questions failed to upload
- Database has both "go" and "Go" (case sensitivity)
- Getting duplicate key errors

## The Fix (3 Steps)

### Step 1: Check Current State (Optional)
```bash
# Open Supabase SQL Editor and run:
CHECK_CURRENT_STATE.sql
```

This shows you what's wrong before fixing.

### Step 2: Fix Database
```bash
# Run this batch file:
FIX_DATABASE_CASE_NOW.bat
```

OR manually:
1. Open: https://supabase.com/dashboard/project/_/sql
2. Copy SQL from: `FIX_CASE_AND_DUPLICATES_SAFE.sql`
3. Paste and click "Run"

### Step 3: Upload Questions
```bash
npm run upload:upsert questions/go-intermediate.csv
```

## Expected Result

Before:
```
go  (lowercase) - 101 beginner, 134 intermediate, 0 advanced
Go  (capital)   - 0 beginner, 56 intermediate, 34 advanced
```

After:
```
go (lowercase only) - 101 beginner, 136 intermediate, 34 advanced
```

## That's It!

The UPSERT script will:
- Insert 36 new questions
- Update 100 existing questions
- No duplicates, no errors

## For Future Uploads

Always use:
```bash
npm run upload:upsert questions/YOUR_FILE.csv
```

This prevents all duplicate issues.

## Files Created

1. `FIX_CASE_AND_DUPLICATES_SAFE.sql` - Database fix
2. `FIX_DATABASE_CASE_NOW.bat` - Automated runner
3. `CHECK_CURRENT_STATE.sql` - Verification
4. `COMPLETE_FIX_GUIDE.md` - Detailed explanation

## Quick Commands

```bash
# Fix database
FIX_DATABASE_CASE_NOW.bat

# Upload Go Intermediate
npm run upload:upsert questions/go-intermediate.csv

# Upload ALL questions
npm run upload:upsert
```

Done!
