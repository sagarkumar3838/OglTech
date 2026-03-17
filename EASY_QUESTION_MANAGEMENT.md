# 🎯 Easy Question Management Guide

This guide shows you the EASIEST ways to add questions to your platform without manually editing CSV files.

## 🚀 Quick Start

### Method 1: AI-Powered Generation (RECOMMENDED)

Generate questions automatically using AI:

```bash
# Generate 20 intermediate JavaScript questions
npm run questions:generate javascript intermediate 20

# Generate 30 beginner Python questions on specific topics
npm run questions:generate python beginner 30 variables loops functions

# Generate 15 advanced React questions
npm run questions:generate react advanced 15 hooks context performance
```

**What it does:**
- ✅ Generates high-quality questions using OpenAI
- ✅ Automatically saves to CSV file
- ✅ Uploads directly to database
- ✅ Includes explanations and learning resources
- ✅ No manual CSV editing needed!

**Requirements:**
- Add `GEMINI_API_KEY` (FREE) or `OPENAI_API_KEY` to your `.env` file
- Gemini key: https://makersuite.google.com/app/apikey (Recommended - FREE!)
- OpenAI key: https://platform.openai.com/api-keys (Paid)

---

### Method 2: Interactive Manager

Manage questions through an interactive menu:

```bash
npm run questions:manage
```

**Features:**
- 📊 List all skills and levels
- 🔢 Count questions by skill/level
- ➕ Add questions interactively (no CSV needed!)
- 🗑️ Delete questions by skill/level
- 📥 Export questions to CSV

---

### Method 3: Bulk CSV Upload (Traditional)

If you already have CSV files:

```bash
# Upload all CSV files from questions/ folder
npm run upload:all-csv

# Upload specific file
npm run upload:all-csv questions/javascript-beginner.csv
```

---

## 📝 CSV Format Reference

If you need to manually create/edit CSV files:

```csv
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu
javascript,intermediate,"What is a closure?","A function","A loop","A variable","An object",A,"A closure is a function that has access to its outer scope",Closures,https://developer.mozilla.org/...,javascript closures,javascript closures hindi,javascript closures kannada,javascript closures tamil,javascript closures telugu
```

**Important:**
- Use double quotes around text with commas
- Correct answer must be A, B, C, or D
- Skill and level must be lowercase
- Level must be: beginner, intermediate, or advanced

---

## 🎨 Example Workflows

### Workflow 1: Add 100 Questions for New Skill

```bash
# Step 1: Generate beginner questions
npm run questions:generate docker beginner 30

# Step 2: Generate intermediate questions
npm run questions:generate docker intermediate 40

# Step 3: Generate advanced questions
npm run questions:generate docker advanced 30

# Done! 100 questions added in 3 commands
```

### Workflow 2: Update Existing Skill

```bash
# Step 1: Check current count
npm run questions:manage
# Choose option 2, enter skill name

# Step 2: Generate more questions
npm run questions:generate python intermediate 20 decorators generators

# Step 3: Verify
npm run questions:manage
# Choose option 2 again
```

### Workflow 3: Fix/Replace Questions

```bash
# Step 1: Export current questions
npm run questions:manage
# Choose option 5, enter skill and level

# Step 2: Edit the exported CSV file

# Step 3: Delete old questions
npm run questions:manage
# Choose option 4, enter skill and level

# Step 4: Upload new questions
npm run upload:all-csv questions/skill-level.csv
```

---

## 🤖 AI Generation Tips

### Generate Better Questions

**Be specific with topics:**
```bash
# ❌ Generic
npm run questions:generate javascript intermediate 20

# ✅ Specific
npm run questions:generate javascript intermediate 20 promises async-await event-loop
```

**Use appropriate counts:**
- Beginner: 30-50 questions (cover fundamentals)
- Intermediate: 40-60 questions (practical scenarios)
- Advanced: 20-40 questions (complex concepts)

**Generate in batches:**
```bash
# Instead of generating 100 at once, do:
npm run questions:generate react beginner 25 jsx components
npm run questions:generate react beginner 25 props state
npm run questions:generate react beginner 25 events lifecycle
npm run questions:generate react beginner 25 hooks basics
```

---

## 🔧 Troubleshooting

### "Missing OpenAI API key"
Add to `.env`:
```
# Option 1: Gemini (FREE - Recommended)
GEMINI_API_KEY=AIzaSy-...your-key-here...
AI_PROVIDER=gemini

# Option 2: OpenAI (Paid)
OPENAI_API_KEY=sk-...your-key-here...
AI_PROVIDER=openai
```

### "Questions already exist"
The upload script automatically skips duplicates. To replace:
1. Delete old questions using `npm run questions:manage`
2. Upload new ones

### "Invalid CSV format"
- Check for unescaped quotes
- Ensure all rows have same number of columns
- Use the template in `question-template.csv`

### "Database connection error"
Check `.env` has:
```
VITE_SUPABASE_URL=https://...
SUPABASE_SERVICE_ROLE_KEY=...
```

---

## 📊 Current Status

Check your question database:

```bash
npm run questions:manage
# Choose option 1 to list all skills
# Choose option 2 to count questions
```

---

## 🎯 Best Practices

1. **Use AI generation for speed** - Fastest way to add quality questions
2. **Review generated questions** - AI is good but not perfect
3. **Add specific topics** - Better quality when you specify topics
4. **Batch operations** - Generate 20-30 questions at a time
5. **Export before deleting** - Always backup before bulk deletes
6. **Test questions** - Try them in the practice page before deploying

---

## 🚀 Quick Commands Cheat Sheet

```bash
# Generate questions (AI)
npm run questions:generate <skill> <level> <count> [topics...]

# Interactive manager
npm run questions:manage

# Upload CSV files
npm run upload:all-csv [file]

# Check database
npm run questions:manage
```

---

## 💡 Pro Tips

1. **Bulk generation script:**
   Create `generate-all.sh`:
   ```bash
   npm run questions:generate javascript beginner 30
   npm run questions:generate javascript intermediate 40
   npm run questions:generate javascript advanced 30
   npm run questions:generate react beginner 30
   npm run questions:generate react intermediate 40
   npm run questions:generate react advanced 30
   ```

2. **Use ChatGPT directly:**
   - Copy the prompt from `CHATGPT_PROMPTS_100_QUESTIONS.md`
   - Get questions in JSON format
   - Save to CSV using the manager

3. **Collaborative editing:**
   - Export to CSV
   - Share with team via Google Sheets
   - Download and upload back

---

## 🎉 You're Done!

No more manual CSV editing! Use AI generation for 90% of your questions, and the interactive manager for quick additions.

**Need help?** Check the other guide files or run the commands with no arguments to see usage examples.
