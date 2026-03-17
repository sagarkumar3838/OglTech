# How to Add Questions to CSV Files - EASIEST WAY

## ✅ **Method 1: AI Generator (RECOMMENDED - Fully Automated)**

### Step 1: Run the AI Generator
```bash
npm run questions:generate
```

### Step 2: Answer the Prompts
The tool will ask you:
1. **Skill name** (e.g., javascript, python, react)
2. **Difficulty level** (beginner, intermediate, or advanced)
3. **Number of questions** (e.g., 10, 20, 50)

### Step 3: Done!
- Questions are automatically generated using Gemini AI
- Saved directly to `questions/[skill]-[level].csv`
- Automatically uploaded to your database

### Example:
```
? Enter skill name: javascript
? Enter difficulty level: beginner
? How many questions to generate: 10

✅ Generated 10 questions
✅ Saved to questions/javascript-beginner.csv
✅ Uploaded to database
```

---

## 📝 **Method 2: Edit CSV Files Manually (If You Must)**

### Step 1: Open the CSV File
Navigate to `questions/` folder and open the file:
- Example: `questions/javascript-beginner.csv`

### Step 2: Understand the CSV Format
```csv
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu
```

### Step 3: Add a New Row
Copy an existing row and modify it. **IMPORTANT RULES:**

1. **Wrap ALL fields in double quotes** `"like this"`
2. **Escape quotes inside text** by doubling them: `""like this""`
3. **Keep the same number of columns** (16 columns total)
4. **Use correct values:**
   - `skill`: lowercase (javascript, python, react)
   - `level`: beginner, intermediate, or advanced
   - `correct_answer`: A, B, C, or D
   - Leave empty fields as `""`

### Example Row:
```csv
"javascript","beginner","What is a variable?","A storage location","A function","A loop","An object","A","Variables store data values","Variables","https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#variables","","","","",""
```

### Step 4: Save the File
- Save as CSV format
- Keep the filename: `[skill]-[level].csv`

### Step 5: Upload to Database
```bash
# Upload single file
npm run upload:upsert

# Or upload all CSV files
npm run upload:all-csv
```

---

## 🚀 **Method 3: Use ChatGPT/Claude to Generate CSV Content**

### Step 1: Copy This Prompt
```
Generate 10 beginner-level JavaScript questions in CSV format.

Format (16 columns):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Rules:
- Wrap all fields in double quotes
- skill: "javascript" (lowercase)
- level: "beginner"
- correct_answer: "A", "B", "C", or "D"
- Leave video links empty: ""
- Escape quotes by doubling them

Example:
"javascript","beginner","What is a variable?","A storage location","A function","A loop","An object","A","Variables store data values","Variables","","","","","",""
```

### Step 2: Paste Response into CSV File
- Create/open `questions/javascript-beginner.csv`
- Paste the generated content
- Save the file

### Step 3: Upload
```bash
npm run upload:all-csv
```

---

## 🎨 **Method 4: Use Excel/Google Sheets**

### Step 1: Open in Spreadsheet Software
- Open the CSV file in Excel or Google Sheets
- Each column is automatically separated

### Step 2: Add Rows
- Add new rows at the bottom
- Fill in each column
- No need to worry about quotes (software handles it)

### Step 3: Export as CSV
- File → Save As → CSV format
- Keep the filename

### Step 4: Upload
```bash
npm run upload:all-csv
```

---

## 📊 **CSV Column Reference**

| Column | Required | Values | Example |
|--------|----------|--------|---------|
| skill | ✅ Yes | lowercase skill name | "javascript" |
| level | ✅ Yes | beginner, intermediate, advanced | "beginner" |
| question_text | ✅ Yes | The question | "What is a variable?" |
| option_a | ✅ Yes | First option | "A storage location" |
| option_b | ✅ Yes | Second option | "A function" |
| option_c | ❌ No | Third option | "A loop" |
| option_d | ❌ No | Fourth option | "An object" |
| correct_answer | ✅ Yes | A, B, C, or D | "A" |
| explanation | ✅ Yes | Why it's correct | "Variables store data" |
| topic | ❌ No | Topic name | "Variables" |
| mdn_link | ❌ No | MDN URL | "https://..." |
| youtube_english | ❌ No | Video URL | "" |
| youtube_hindi | ❌ No | Video URL | "" |
| youtube_kannada | ❌ No | Video URL | "" |
| youtube_tamil | ❌ No | Video URL | "" |
| youtube_telugu | ❌ No | Video URL | "" |

---

## ⚡ **Quick Commands Reference**

```bash
# Generate questions with AI (EASIEST)
npm run questions:generate

# Upload all CSV files to database
npm run upload:all-csv

# Upload single CSV file
npm run upload:upsert

# Check what's in database
# (Run SQL in Supabase dashboard)
SELECT skill, level, COUNT(*) as count 
FROM practice_questions 
GROUP BY skill, level 
ORDER BY skill, level;
```

---

## 🎯 **RECOMMENDED WORKFLOW**

1. **Use AI Generator** for bulk creation (Method 1)
2. **Use ChatGPT/Claude** for specific questions (Method 3)
3. **Use Excel/Sheets** for quick edits (Method 4)
4. **Avoid manual CSV editing** unless absolutely necessary (Method 2)

---

## ❌ **Common Mistakes to Avoid**

1. ❌ Forgetting quotes around fields
2. ❌ Using wrong level names (use: beginner, intermediate, advanced)
3. ❌ Using wrong answer format (use: A, B, C, or D)
4. ❌ Mixing up skill names (use lowercase: javascript not JavaScript)
5. ❌ Wrong number of columns (must be 16)
6. ❌ Not escaping quotes inside text

---

## ✅ **Best Practice**

**Always use the AI Generator!** It's:
- ✅ Faster
- ✅ Error-free
- ✅ Consistent format
- ✅ Automatically uploaded
- ✅ FREE (using Gemini)

Just run: `npm run questions:generate`
