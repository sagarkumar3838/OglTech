# Fix Go Intermediate Duplicate Questions

## Problem
36 out of 136 questions failed to upload due to duplicate constraint violation:
```
duplicate key value violates unique constraint "unique_question_per_skill_level"
```

This means those 36 questions already exist in your database.

## Reason for Failure

Your database has a **unique constraint** that prevents duplicate questions:
- Constraint name: `unique_question_per_skill_level`
- Checks: `skill` + `level` + `question_text` combination must be unique

The 36 failed questions have the same question text as existing questions in the database.

## Solutions

### Option 1: Keep Existing Questions (Recommended)

If the 100 uploaded questions are enough, do nothing. The duplicates were skipped automatically.

**Verify what you have:**
```sql
SELECT COUNT(*) FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate';
```

### Option 2: Remove Old Duplicates and Re-upload

If you want to replace old questions with new ones:

**Step 1: Identify duplicates**
```bash
# Run in Supabase SQL Editor
```
```sql
-- See diagnose-go-intermediate-duplicates.sql
```

**Step 2: Remove ALL Go Intermediate questions**
```sql
DELETE FROM practice_questions 
WHERE skill = 'go' AND level = 'intermediate';
```

**Step 3: Re-upload**
```bash
npm run upload:multiple-answers questions/go-intermediate.csv
```

### Option 3: Update Existing Questions

If you want to update the 36 existing questions with new data:

```sql
-- This is complex and requires matching question_text
-- Not recommended unless you have specific changes
```

### Option 4: Check for Case Sensitivity Issues

The duplicates might be due to case sensitivity (go vs Go):

```sql
-- Check for case variations
SELECT skill, level, COUNT(*) 
FROM practice_questions 
WHERE LOWER(skill) = 'go' AND LOWER(level) = 'intermediate'
GROUP BY skill, level;
```

If you see multiple rows (e.g., "go" and "Go"), you have case sensitivity issues.

**Fix:**
```sql
-- Standardize to lowercase
UPDATE practice_questions 
SET skill = LOWER(skill), 
    level = LOWER(level)
WHERE LOWER(skill) = 'go' AND LOWER(level) = 'intermediate';
```

## Current Status

✅ **100 questions uploaded successfully**
⏭️ **36 questions skipped** (already exist)
📊 **Total in database**: Run diagnostic SQL to check

## Recommended Action

1. Run `diagnose-go-intermediate-duplicates.sql` in Supabase
2. Check the results:
   - If you see ~100 questions: You're good, the new ones uploaded
   - If you see ~136 questions: Some old duplicates exist
   - If you see multiple skill/level variations: Case sensitivity issue

3. Based on results:
   - **If satisfied with 100**: Do nothing
   - **If want all 136**: Delete old ones and re-upload
   - **If case issues**: Run the standardization SQL above

## Prevention

To avoid this in the future:
1. Always check existing questions before upload
2. Use consistent casing (lowercase recommended)
3. Remove old questions before uploading updated versions
