# Complete CSV Fix and Upload Guide

## 🎯 Quick Start - Fix Java Intermediate CSV

### Option 1: One-Click Fix (Recommended)
```bash
FIX_JAVA_INTERMEDIATE_COMPLETE.bat
```

This will:
1. Create a backup
2. Fix all formatting issues
3. Upload to database

### Option 2: Manual Steps

#### Step 1: Fix the CSV
```bash
npx tsx scripts/fix-java-intermediate-complete.ts
```

#### Step 2: Upload to Database
```bash
npm run upload:upsert questions/java-intermediate.csv
```

---

## 📋 Common CSV Issues and Fixes

### Issue 1: Line Breaks in Questions
**Problem**: Questions split across multiple lines
```csv
"Java","Intermediate","What is the default concurrency strategy for Hibernate second-level ca
che?","NONE","READ_ONLY"...
```

**Fix**: The script automatically removes line breaks within quoted fields

### Issue 2: Duplicate Questions
**Problem**: Same question appears multiple times

**Fix**: Script automatically removes duplicates based on skill + level + question_text

### Issue 3: Invalid correct_answer
**Problem**: correct_answer is "option_a" instead of "A"

**Fix**: Script validates and only keeps A/B/C/D answers

### Issue 4: Missing Fields
**Problem**: Some rows have empty required fields

**Fix**: Script filters out incomplete questions

---

## 🔧 Available Scripts

### 1. Upload Single CSV File
```bash
npm run upload:upsert questions/java-intermediate.csv
```

### 2. Upload All CSV Files
```bash
npm run upload:all-csv
```

### 3: Fix and Upload Specific File
```bash
# Fix
npx tsx scripts/fix-java-intermediate-complete.ts

# Upload
npm run upload:upsert questions/java-intermediate.csv
```

---

## 📊 Database Operations

### Check What's in Database
```sql
SELECT 
  skill,
  level,
  COUNT(*) as question_count
FROM practice_questions
GROUP BY skill, level
ORDER BY skill, level;
```

### Remove Duplicates from Database
```sql
DELETE FROM practice_questions a
USING practice_questions b
WHERE a.id < b.id
  AND a.question_text = b.question_text
  AND a.skill = b.skill;
```

### Fix Case Sensitivity
```sql
UPDATE practice_questions
SET skill = LOWER(skill),
    level = LOWER(level);
```

### Remove Invalid Answers
```sql
DELETE FROM practice_questions
WHERE correct_answer NOT IN ('A', 'B', 'C', 'D');
```

---

## 🎨 CSV Format Requirements

### Required Columns
```csv
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation
```

### Optional Columns
```csv
topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu
```

### Example Row
```csv
"Java","Intermediate","What is polymorphism?","Inheritance","Method overloading","Encapsulation","Abstraction","B","Polymorphism allows methods to have multiple forms"
```

### Rules
- skill: Exact skill name (e.g., "Java", "JavaScript")
- level: "Beginner", "Intermediate", or "Advanced"
- correct_answer: Must be "A", "B", "C", or "D"
- All text fields should be quoted
- No line breaks within fields

---

## 🚀 Bulk Operations

### Fix All CSV Files in questions/ Folder
```bash
# Create this script if needed
npx tsx scripts/fix-all-csv-files.ts
```

### Upload All Fixed Files
```bash
npm run upload:all-csv
```

---

## ✅ Verification Checklist

After uploading, verify:

1. **Count Questions**
```sql
SELECT COUNT(*) FROM practice_questions 
WHERE skill = 'Java' AND level = 'Intermediate';
```

2. **Check for Duplicates**
```sql
SELECT question_text, COUNT(*) 
FROM practice_questions 
WHERE skill = 'Java' AND level = 'Intermediate'
GROUP BY question_text 
HAVING COUNT(*) > 1;
```

3. **Validate Answers**
```sql
SELECT COUNT(*) FROM practice_questions 
WHERE correct_answer NOT IN ('A', 'B', 'C', 'D');
```

4. **Check Empty Fields**
```sql
SELECT COUNT(*) FROM practice_questions 
WHERE question_text IS NULL 
   OR option_a IS NULL 
   OR correct_answer IS NULL;
```

---

## 🐛 Troubleshooting

### Error: "Missing Supabase credentials"
**Solution**: Check your `.env` file has:
```env
VITE_SUPABASE_URL=your_url_here
VITE_SUPABASE_ANON_KEY=your_key_here
```

### Error: "File not found"
**Solution**: Make sure you're running from project root and file path is correct

### Error: "Parsing errors"
**Solution**: Run the fix script first:
```bash
npx tsx scripts/fix-java-intermediate-complete.ts
```

### Error: "Duplicate key value"
**Solution**: Question already exists. Script will skip it automatically.

---

## 📝 Creating New CSV Files

### Template
```csv
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic
"Java","Intermediate","Your question here?","Option A","Option B","Option C","Option D","A","Explanation here","Topic name"
```

### Using ChatGPT
See `CHATGPT_MEGA_PROMPT_ALL_LEVELS.md` for prompts to generate questions

---

## 🎯 Next Steps

1. Fix your Java intermediate CSV:
   ```bash
   FIX_JAVA_INTERMEDIATE_COMPLETE.bat
   ```

2. Verify in database:
   ```sql
   SELECT * FROM practice_questions 
   WHERE skill = 'Java' AND level = 'Intermediate'
   LIMIT 10;
   ```

3. Test on frontend:
   - Go to Practice page
   - Select Java → Intermediate
   - Start quiz

---

## 💡 Pro Tips

1. **Always create backups** before running fix scripts
2. **Test with small batches** first (10-20 questions)
3. **Use the fix script** before uploading to catch issues early
4. **Check database** after each upload to verify
5. **Keep CSV files clean** - one question per row, no line breaks

---

## 📞 Need Help?

If you encounter issues:
1. Check the error message carefully
2. Verify your CSV format matches the template
3. Run the fix script
4. Check database for existing duplicates
5. Review this guide for solutions

