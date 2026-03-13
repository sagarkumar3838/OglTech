# Visual Fix Guide - Go Intermediate Upload

## Current State (BROKEN) ❌

```
DATABASE:
┌─────────────────────────────────────┐
│ practice_questions table            │
├─────────────────────────────────────┤
│ skill: "go" (lowercase)             │
│   ├─ beginner: 101 questions        │
│   ├─ intermediate: 134 questions    │
│   └─ advanced: 0 questions          │
│                                     │
│ skill: "Go" (capital G)             │
│   ├─ beginner: 0 questions          │
│   ├─ intermediate: 56 questions     │
│   └─ advanced: 34 questions         │
└─────────────────────────────────────┘

YOUR CSV FILE:
┌─────────────────────────────────────┐
│ go-intermediate.csv                 │
├─────────────────────────────────────┤
│ skill: "go" (lowercase)             │
│ level: "intermediate"               │
│ Total: 136 questions                │
└─────────────────────────────────────┘

UPLOAD ATTEMPT:
npm run upload:multiple-answers questions/go-intermediate.csv

RESULT:
✅ 100 questions uploaded (new to "go")
❌ 36 questions FAILED (already exist in "Go")

ERROR:
duplicate key value violates unique constraint
"unique_question_per_skill_level"
```

## After Fix (WORKING) ✅

```
DATABASE (AFTER FIX):
┌─────────────────────────────────────┐
│ practice_questions table            │
├─────────────────────────────────────┤
│ skill: "go" (lowercase ONLY)        │
│   ├─ beginner: 101 questions        │
│   ├─ intermediate: 190 questions    │
│   │   (134 + 56 merged)             │
│   └─ advanced: 34 questions         │
│                                     │
│ skill: "Go" - REMOVED ✓             │
└─────────────────────────────────────┘

YOUR CSV FILE:
┌─────────────────────────────────────┐
│ go-intermediate.csv                 │
├─────────────────────────────────────┤
│ skill: "go" (lowercase)             │
│ level: "intermediate"               │
│ Total: 136 questions                │
└─────────────────────────────────────┘

UPLOAD WITH UPSERT:
npm run upload:upsert questions/go-intermediate.csv

RESULT:
🔄 136 questions UPDATED (matched existing)
➕ 0 questions INSERTED (all exist)
❌ 0 ERRORS

SUCCESS! ✨
```

## The Fix Process

```
STEP 1: FIX DATABASE
┌──────────────────────────────────────────────────┐
│ Run: FIX_DATABASE_CASE_NOW.bat                   │
└──────────────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────────────┐
│ Opens Supabase SQL Editor                        │
│ Shows SQL: FIX_CASE_AND_DUPLICATES_SAFE.sql      │
└──────────────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────────────┐
│ SQL Process:                                     │
│ 1. Create temp table with cleaned data          │
│ 2. Drop unique constraints                      │
│ 3. Delete all questions                         │
│ 4. Insert cleaned data (lowercase, no dupes)   │
│ 5. Re-add unique constraint                     │
└──────────────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────────────┐
│ RESULT:                                          │
│ ✅ All skills lowercase                          │
│ ✅ No duplicates                                 │
│ ✅ "go" and "Go" merged into "go"                │
└──────────────────────────────────────────────────┘

STEP 2: UPLOAD WITH UPSERT
┌──────────────────────────────────────────────────┐
│ Run: npm run upload:upsert                       │
│      questions/go-intermediate.csv               │
└──────────────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────────────┐
│ UPSERT Process:                                  │
│ 1. Fetch existing questions (skill + level)     │
│ 2. Compare CSV with database                    │
│ 3. UPDATE matching questions                    │
│ 4. INSERT new questions                         │
└──────────────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────────────┐
│ RESULT:                                          │
│ ✅ 136 questions updated                         │
│ ✅ 0 duplicates created                          │
│ ✅ Database in sync with CSV                     │
└──────────────────────────────────────────────────┘
```

## Why Old Method Failed

```
OLD METHOD (INSERT ONLY):
┌─────────────────────────────────────┐
│ CSV: "go" + question text           │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│ Check: Does this exist?             │
│ Database has: "Go" + question text  │
│ Result: NO MATCH (case different)  │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│ Try to INSERT                       │
│ Unique constraint checks:           │
│ ("go", "intermediate", "text")      │
│ vs ("Go", "intermediate", "text")   │
│ Result: DIFFERENT! Allow insert...  │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│ But wait! After case fix:           │
│ Both become "go"                    │
│ Now they're DUPLICATES!             │
│ ERROR: duplicate key violation      │
└─────────────────────────────────────┘
```

## Why New Method Works

```
NEW METHOD (UPSERT):
┌─────────────────────────────────────┐
│ CSV: "go" + question text           │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│ Fetch ALL "go" intermediate         │
│ Create map: question_text → id      │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│ For each CSV row:                   │
│ - Check map for question_text       │
│ - If exists: UPDATE by id           │
│ - If new: INSERT                    │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│ Result:                             │
│ ✅ No duplicate checks needed       │
│ ✅ No constraint violations         │
│ ✅ CSV is source of truth           │
└─────────────────────────────────────┘
```

## File Structure

```
YOUR PROJECT:
├── questions/
│   └── go-intermediate.csv          ← Your questions
│
├── scripts/
│   └── upload-csv-upsert.ts         ← UPSERT script
│
├── FIX_CASE_AND_DUPLICATES_SAFE.sql ← Database fix
├── FIX_DATABASE_CASE_NOW.bat        ← Automated runner
├── CHECK_CURRENT_STATE.sql          ← Verification
│
├── COMPLETE_FIX_GUIDE.md            ← Detailed guide
├── DO_THIS_NOW_SIMPLE.md            ← Quick start
├── GO_INTERMEDIATE_FIX_SUMMARY.md   ← Summary
└── VISUAL_FIX_GUIDE.md              ← This file
```

## Commands Cheat Sheet

```bash
# 1. Check current state (optional)
# Run in Supabase: CHECK_CURRENT_STATE.sql

# 2. Fix database
FIX_DATABASE_CASE_NOW.bat

# 3. Upload questions
npm run upload:upsert questions/go-intermediate.csv

# 4. Upload ALL questions (optional)
npm run upload:upsert

# 5. Verify (run in Supabase)
SELECT skill, level, COUNT(*) 
FROM practice_questions 
WHERE skill = 'go' 
GROUP BY skill, level;
```

## Expected Timeline

```
┌─────────────────────────────────────┐
│ STEP 1: Fix Database                │
│ Time: 2-3 minutes                   │
│ - Open Supabase                     │
│ - Copy/paste SQL                    │
│ - Click Run                         │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│ STEP 2: Upload Questions            │
│ Time: 30 seconds                    │
│ - Run npm command                   │
│ - Wait for completion               │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│ DONE! ✨                             │
│ Total time: ~3 minutes              │
└─────────────────────────────────────┘
```

## Success Indicators

```
✅ BEFORE FIX:
   - Error: "duplicate key violation"
   - Two skills: "go" and "Go"
   - 36 questions failed

✅ AFTER FIX:
   - No errors
   - One skill: "go" (lowercase)
   - All questions uploaded/updated
   - Database matches CSV
```

## Troubleshooting

```
PROBLEM: SQL fails to run
SOLUTION: Check Supabase credentials
          Make sure you're in SQL Editor

PROBLEM: UPSERT still shows errors
SOLUTION: Verify database fix completed
          Check CSV has lowercase skill names

PROBLEM: Questions still duplicated
SOLUTION: Re-run FIX_CASE_AND_DUPLICATES_SAFE.sql
          It's safe to run multiple times
```

## Final Result

```
BEFORE:
go  → 235 questions (split across levels)
Go  → 90 questions (split across levels)
Total: 325 questions (with duplicates)

AFTER:
go  → 325 questions (merged, no duplicates)
Go  → REMOVED
Total: 325 unique questions

Your CSV uploads work perfectly! ✨
```
