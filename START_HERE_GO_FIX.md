# START HERE - Fix Go Intermediate Upload

## Your Problem

You tried to upload `go-intermediate.csv` and got:
- ✅ 100 questions uploaded
- ❌ 36 questions failed with "duplicate key" error

## The Cause

Your database has BOTH:
- `go` (lowercase) - 134 intermediate questions
- `Go` (capital G) - 56 intermediate questions

The 36 failed questions already exist under "Go" but you're uploading to "go".

## The Fix (2 Simple Steps)

### Step 1: Fix Database (3 minutes)

**Option A: Automated (EASIEST)**
```bash
FIX_DATABASE_CASE_NOW.bat
```

**Option B: Manual**
1. Open: https://supabase.com/dashboard/project/_/sql
2. Copy SQL from: `FIX_CASE_AND_DUPLICATES_SAFE.sql`
3. Paste and click "Run"

This merges "Go" → "go" and removes duplicates.

### Step 2: Upload Questions (30 seconds)

```bash
npm run upload:upsert questions/go-intermediate.csv
```

This will:
- Update existing questions
- Insert new questions
- No duplicates!

## That's It!

After these 2 steps:
- ✅ All questions under "go" (lowercase)
- ✅ No duplicates
- ✅ 136 questions total (or 190 if merged)
- ✅ Future uploads work perfectly

## Files to Read (Optional)

1. **DO_THIS_NOW_SIMPLE.md** - Quick 3-step guide
2. **VISUAL_FIX_GUIDE.md** - Visual diagrams
3. **GO_INTERMEDIATE_FIX_SUMMARY.md** - Complete explanation
4. **COMPLETE_FIX_GUIDE.md** - Detailed technical guide

## Quick Commands

```bash
# Fix database
FIX_DATABASE_CASE_NOW.bat

# Upload questions
npm run upload:upsert questions/go-intermediate.csv

# Verify (in Supabase)
SELECT skill, level, COUNT(*) 
FROM practice_questions 
WHERE skill = 'go' 
GROUP BY skill, level;
```

## Need Help?

If you see errors:
1. Check the SQL output in Supabase
2. Make sure CSV has lowercase skill names
3. Verify UPSERT script ran successfully

## Files Created

- `FIX_CASE_AND_DUPLICATES_SAFE.sql` - Database fix
- `FIX_DATABASE_CASE_NOW.bat` - Automated runner
- `scripts/upload-csv-upsert.ts` - UPSERT script
- Multiple guide files (this one, visual guide, etc.)

## Success!

After running these 2 steps, you'll never have case sensitivity or duplicate issues again!

---

**Ready? Run this now:**
```bash
FIX_DATABASE_CASE_NOW.bat
```
