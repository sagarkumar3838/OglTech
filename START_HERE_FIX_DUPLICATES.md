# 🚀 START HERE: Fix Duplicate Skills in 2 Minutes

## The Problem
Your dashboard shows duplicate rows:
```
java  (0 questions)    ← Empty
Java  (188 questions)  ← Has data
```

## The Solution (2 Steps)

### Step 1: Run This SQL (30 seconds)

1. Open Supabase Dashboard
2. Click "SQL Editor" 
3. Copy and paste this:

```sql
-- Fix the constraint to accept lowercase
ALTER TABLE practice_questions 
DROP CONSTRAINT IF EXISTS practice_questions_level_check;

ALTER TABLE practice_questions
ADD CONSTRAINT practice_questions_level_check 
CHECK (level IN ('beginner', 'intermediate', 'advanced'));

-- Normalize all data to lowercase
UPDATE practice_questions 
SET skill = LOWER(skill), 
    level = LOWER(level);
```

4. Click "Run"
5. Done! ✅

### Step 2: Upload Questions (Already Fixed!)

The upload scripts are already updated. Just use them normally:

```bash
npm run upload:upsert questions/java-intermediate.csv
```

## ✅ Result

Dashboard now shows:
```
java  (188 questions)  ← Single row! All questions here!
```

## 📁 Files Available

- `RUN_THIS_SQL_NOW.sql` - One-liner SQL (easiest)
- `FIX_SKILLS_SIMPLE.sql` - Simple SQL with comments
- `FIX_ALL_SKILLS_CASE_NORMALIZE.sql` - Detailed SQL with verification
- `FIX_DUPLICATE_SKILLS_NOW.bat` - Windows batch file

## 🎯 What Happens Next

1. All existing skills normalized to lowercase ✅
2. Upload scripts enforce lowercase automatically ✅
3. No more duplicate rows will be created ✅
4. Dashboard groups all questions correctly ✅

## 💡 Quick Test

After running the SQL, verify it worked:

```sql
SELECT skill, COUNT(*) 
FROM practice_questions 
GROUP BY skill 
ORDER BY skill;
```

You should see only lowercase skills, no duplicates!

## 🚨 Important

- Run the SQL ONCE (it updates all existing data)
- Upload scripts are already fixed (no changes needed)
- Your CSV files can have any capitalization (handled automatically)

## ✅ Done!

That's it! Your duplicate skill rows are fixed and won't happen again.
