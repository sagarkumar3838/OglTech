# Go Beginner CSV Fix - Complete Guide

## Problem Summary
Your `questions/go-beginner.csv` file has **mixed formats**:
- **Lines 1-45**: Concept keywords instead of proper MCQ options ❌
- **Lines 46-139**: Proper MCQ format with A/B/C/D options ✅

## Quick Fix Process

### Option 1: Use ChatGPT (Recommended - 5 minutes)

1. **Run the backup script:**
   ```bash
   FIX_AND_MERGE_GO_BEGINNER.bat
   ```

2. **Open and copy the prompt:**
   - File: `CHATGPT_PROMPT_GO_BEGINNER_FIX.txt`
   - Copy the entire content

3. **Paste into ChatGPT:**
   - ChatGPT will generate 40 fixed questions in CSV format
   - Copy the output

4. **Save ChatGPT's output:**
   - Create file: `questions/go-beginner-fixed-part1.csv`
   - Paste ChatGPT's CSV output (no header needed)

5. **Merge the files:**
   ```bash
   MERGE_GO_QUESTIONS.bat
   ```

6. **Review and replace:**
   - Check: `questions/go-beginner-merged.csv`
   - If good, replace the original:
     ```bash
     copy questions\go-beginner-merged.csv questions\go-beginner.csv
     ```

7. **Upload to database:**
   ```bash
   UPLOAD_GO_BEGINNER.bat
   ```

### Option 2: Upload As-Is (Quick but not ideal)

If you want to upload immediately:

```bash
UPLOAD_GO_BEGINNER.bat
```

**Note:** The first 45 questions will upload but won't work well in your practice system since they don't have proper multiple-choice options.

## What Gets Fixed

### Before (Wrong Format):
```csv
"Go","Basic","What is the basic structure of a Go program?","Program structure","Main package","Go program","A","package main; import statements; func main() { }","Program Structure",...
```
- Options are just keywords, not real choices

### After (Correct Format):
```csv
Go,Basic,What is the basic structure of a Go program?,package main with main() function,Only import statements,Just functions without package,HTML-like tags,A,A Go program requires a package declaration (usually 'main') and a main() function as the entry point,Program Structure,...
```
- Options are actual answer choices that make sense

## Files Created

1. `CHATGPT_PROMPT_GO_BEGINNER_FIX.txt` - Prompt for ChatGPT
2. `FIX_AND_MERGE_GO_BEGINNER.bat` - Backup script
3. `MERGE_GO_QUESTIONS.bat` - Merge fixed + good questions
4. `UPLOAD_GO_BEGINNER.bat` - Upload to database
5. `verify-go-beginner-upload.sql` - Verify upload

## Verification

After upload, run in Supabase:

```sql
-- Check total count
SELECT COUNT(*) FROM practice_questions 
WHERE skill = 'Go' AND level = 'Basic';

-- Should show ~139 questions

-- Check first few
SELECT question_text, option_a, option_b, correct_answer
FROM practice_questions 
WHERE skill = 'Go' AND level = 'Basic'
LIMIT 5;
```

## Need Help?

If ChatGPT's output has issues:
1. Make sure you copied the ENTIRE prompt
2. Ask ChatGPT to "regenerate with proper CSV escaping"
3. Check that each line has exactly 16 comma-separated values

## Current Status

- ✅ Header added to CSV
- ⏳ Waiting for MCQ options fix (first 45 questions)
- ✅ Lines 46-139 are ready to upload
- ✅ Upload scripts ready
