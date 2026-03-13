# Case Sensitivity Problem - SOLVED!

## The Real Problem

Looking at your screenshot, you have:
```
go  (lowercase) - 101 beginner, 134 intermediate, 0 advanced
Go  (capital G) - 0 beginner, 56 intermediate, 34 advanced
```

**The database treats "go" and "Go" as DIFFERENT skills!**

This is why:
- 36 questions failed - they already exist under "Go" (capital)
- But you're uploading to "go" (lowercase)
- The unique constraint sees them as different skills

## Complete Solution (3 Steps)

### Step 1: Fix Database (Merge "Go" → "go")

Run this SQL in Supabase:
```sql
-- Standardize to lowercase
UPDATE practice_questions 
SET skill = LOWER(skill), level = LOWER(level);

-- Remove any duplicates created
DELETE FROM practice_questions a
USING practice_questions b
WHERE a.id > b.id
  AND a.skill = b.skill
  AND a.level = b.level
  AND a.question_text = b.question_text;
```

Or use the complete script:
```bash
# In Supabase SQL Editor, run:
FIX_GO_CASE_SENSITIVITY_COMPLETE.sql
```

### Step 2: Fix Your CSV Files

Make sure your CSV files use **lowercase** for skill names:

**Check your go-intermediate.csv header:**
```csv
skill,level,question_text,...
go,intermediate,...  ← Should be lowercase!
```

**NOT:**
```csv
Go,Intermediate,...  ← This causes the problem!
```

### Step 3: Upload with UPSERT

Now upload:
```bash
npm run upload:upsert questions/go-intermediate.csv
```

This will:
- Merge all questions under "go" (lowercase)
- Update existing questions
- Insert new questions
- No duplicates!

## Fix ALL Skills at Once

To prevent this for ALL skills:

**Run in Supabase:**
```bash
FIX_ALL_SKILLS_CASE_NOW.sql
```

This standardizes EVERY skill to lowercase.

## After the Fix

Your database will show:
```
go (lowercase only) - 101 beginner, 190 intermediate, 34 advanced
```

All questions merged under one skill name!

## Why This Happened

1. Your CSV files had inconsistent casing ("Go" vs "go")
2. Database unique constraint is case-sensitive
3. Created two separate skills instead of one
4. Upload script couldn't match existing questions

## Prevention

Always use **lowercase** in CSV files:
- ✅ `go,intermediate,...`
- ✅ `java,beginner,...`
- ✅ `python,advanced,...`

NOT:
- ❌ `Go,Intermediate,...`
- ❌ `Java,Beginner,...`
- ❌ `Python,Advanced,...`

## Quick Fix Right Now

1. **Run SQL:**
   ```sql
   UPDATE practice_questions 
   SET skill = 'go', level = LOWER(level)
   WHERE LOWER(skill) = 'go';
   
   DELETE FROM practice_questions a
   USING practice_questions b
   WHERE a.id > b.id
     AND a.skill = 'go'
     AND a.level = b.level
     AND a.question_text = b.question_text;
   ```

2. **Upload:**
   ```bash
   npm run upload:upsert questions/go-intermediate.csv
   ```

Done! No more case sensitivity issues!
