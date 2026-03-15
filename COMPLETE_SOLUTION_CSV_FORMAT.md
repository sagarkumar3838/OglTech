# Complete Solution: CSV Format Issues

## Your Current Situation

You showed me ChatGPT generated this:
```
Postgresql,Basic,What is PostgreSQL?,...
```

This has **2 critical errors** that will cause database issues.

---

## The 3 Problems & Solutions

### Problem 1: Case Sensitivity in Database

**Issue**: Database has BOTH "go" and "Go" as separate skills
- "go" (lowercase) = 235 questions
- "Go" (capital G) = 90 questions

**Solution**: Run this SQL first to merge them:

```sql
-- Copy this to Supabase SQL Editor and run it
-- File: FIX_FINAL_WORKING.sql

ALTER TABLE practice_questions 
DROP CONSTRAINT IF EXISTS unique_question_per_skill_level;

UPDATE practice_questions 
SET skill = LOWER(skill), level = LOWER(level);

DELETE FROM practice_questions a
USING practice_questions b
WHERE a.id > b.id
  AND a.skill = b.skill
  AND a.level = b.level
  AND a.question_text = b.question_text;

ALTER TABLE practice_questions 
ADD CONSTRAINT unique_question_per_skill_level 
UNIQUE (skill, level, question_text);
```

### Problem 2: ChatGPT Using Wrong Format

**Issue**: ChatGPT generated "Postgresql,Basic" instead of "postgresql,beginner"

**Solution**: Use the updated prompt from `FINAL_CHATGPT_PROMPT_COMPLETE.md`

The prompt now has BOLD warnings:
- skill MUST be "postgresql" (ALL LOWERCASE)
- level MUST be "beginner" (ALL LOWERCASE, NOT "Basic")

### Problem 3: Uploading Creates Duplicates

**Issue**: Old upload script creates new rows even if question exists

**Solution**: Use UPSERT script (already created!)

```bash
npm run upload:upsert questions/postgresql-beginner.csv
```

This script:
- ✅ UPDATEs existing questions
- ✅ INSERTs only new questions
- ✅ Never creates duplicates

---

## Step-by-Step Workflow

### Step 1: Fix Database (One Time Only)

Run `FIX_FINAL_WORKING.sql` in Supabase SQL Editor

This merges all case variations (Go→go, Postgresql→postgresql, etc.)

### Step 2: Generate Questions with ChatGPT

1. Open `FINAL_CHATGPT_PROMPT_COMPLETE.md`
2. Copy the prompt for your skill (e.g., PostgreSQL - Beginner)
3. Paste into ChatGPT
4. **VERIFY OUTPUT**: Check first line is `postgresql,beginner,...` (all lowercase!)
5. If wrong, use `FIX_CHATGPT_OUTPUT.md` to tell ChatGPT to fix it

### Step 3: Save CSV File

Save ChatGPT output as: `questions/SKILL-LEVEL.csv`

Examples:
- `questions/postgresql-beginner.csv`
- `questions/go-intermediate.csv`
- `questions/java-advanced.csv`

**Important**: Filename should be lowercase with hyphens!

### Step 4: Upload with UPSERT

```bash
npm run upload:upsert questions/postgresql-beginner.csv
```

This will:
- Show how many questions already exist
- Update existing questions
- Insert new questions
- Report summary

---

## Verification

After upload, check in Supabase:

```sql
SELECT skill, level, COUNT(*) 
FROM practice_questions 
WHERE skill = 'postgresql' AND level = 'beginner'
GROUP BY skill, level;
```

Should show:
- skill: `postgresql` (lowercase)
- level: `beginner` (lowercase)
- count: 100 (or however many you uploaded)

---

## Common Mistakes to Avoid

❌ Don't use "Postgresql" (capital P)
✅ Use "postgresql" (all lowercase)

❌ Don't use "Basic" 
✅ Use "beginner"

❌ Don't use old upload script
✅ Use `npm run upload:upsert`

❌ Don't skip Step 1 (database fix)
✅ Run FIX_FINAL_WORKING.sql first

---

## Files You Need

1. `FIX_FINAL_WORKING.sql` - Fix database case sensitivity
2. `FINAL_CHATGPT_PROMPT_COMPLETE.md` - ChatGPT prompts with correct format
3. `FIX_CHATGPT_OUTPUT.md` - How to fix wrong ChatGPT output
4. `scripts/upload-csv-upsert.ts` - UPSERT upload script (already exists)

---

## Quick Reference

```bash
# 1. Fix database (one time)
# Run FIX_FINAL_WORKING.sql in Supabase

# 2. Generate questions with ChatGPT
# Use prompts from FINAL_CHATGPT_PROMPT_COMPLETE.md

# 3. Upload with UPSERT
npm run upload:upsert questions/postgresql-beginner.csv
```

Done! No more duplicates, no more case sensitivity issues.
