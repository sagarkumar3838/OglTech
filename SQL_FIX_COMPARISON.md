# SQL Fix Comparison

## The Error

```
ERROR: 42703: column "difficulty" does not exist
LINE 14: difficulty,
```

## Why It Failed

The old SQL tried to SELECT columns that don't exist in your table:
```sql
SELECT 
  ...
  difficulty,  ← This column doesn't exist!
  ...
```

## The Solution

I created 2 fixed versions:

### Version 1: Simple (RECOMMENDED) ⭐

**File:** `FIX_CASE_DUPLICATES_SIMPLE.sql`

```sql
-- Just update and delete, no column listing needed
UPDATE practice_questions 
SET skill = LOWER(skill), level = LOWER(level);

DELETE FROM practice_questions a
USING practice_questions b
WHERE a.id > b.id
  AND LOWER(a.skill) = LOWER(b.skill)
  AND LOWER(a.level) = LOWER(b.level)
  AND a.question_text = b.question_text;
```

**Pros:**
- ✅ Simple and fast
- ✅ No column listing needed
- ✅ Works with any table structure
- ✅ Safe to run multiple times

**Cons:**
- ⚠️ Doesn't drop/re-add constraints (but UPDATE works anyway)

### Version 2: Complete

**File:** `FIX_CASE_AND_DUPLICATES_SAFE.sql`

```sql
-- Lists all actual columns (no difficulty)
CREATE TEMP TABLE cleaned_questions AS
SELECT DISTINCT ON (...)
  id,
  skill,
  level,
  question_text,
  option_a,
  option_b,
  option_c,
  option_d,
  correct_answer,
  correct_answers,  ← Added
  question_type,
  explanation,
  topic,
  subtopic,
  mdn_link,          ← Added
  youtube_english,   ← Added
  youtube_hindi,     ← Added
  youtube_kannada,   ← Added
  youtube_tamil,     ← Added
  youtube_telugu,    ← Added
  created_at,
  updated_at
FROM practice_questions;
```

**Pros:**
- ✅ Drops and re-adds constraints
- ✅ Guarantees no duplicates
- ✅ Complete cleanup

**Cons:**
- ⚠️ More complex
- ⚠️ Requires listing all columns

## Recommendation

**Use Version 1 (Simple)** unless you have constraint issues.

## How to Run

```bash
# Automated
FIX_DATABASE_CASE_NOW.bat

# Manual
# Copy FIX_CASE_DUPLICATES_SIMPLE.sql to Supabase SQL Editor
```

## After Running

```bash
npm run upload:upsert questions/go-intermediate.csv
```

## Verification

Both versions will show you the results:

```sql
-- Check Go questions
SELECT skill, level, COUNT(*) 
FROM practice_questions 
WHERE skill = 'go'
GROUP BY skill, level;

-- Expected:
-- go | beginner     | 101
-- go | intermediate | 190 (or 136 depending on data)
-- go | advanced     | 34
```

## Column Differences

**Old SQL had:**
- difficulty ❌ (doesn't exist)

**New SQL has:**
- correct_answers ✅ (for multiple choice)
- mdn_link ✅ (documentation links)
- youtube_* ✅ (video links in multiple languages)

## Summary

| Feature | Simple | Complete |
|---------|--------|----------|
| Speed | Fast ⚡ | Slower |
| Complexity | Low | High |
| Column listing | No | Yes |
| Constraint handling | Keeps existing | Drops & re-adds |
| Safety | Safe | Very safe |
| **Recommended** | ⭐ YES | If needed |

Use the Simple version!
