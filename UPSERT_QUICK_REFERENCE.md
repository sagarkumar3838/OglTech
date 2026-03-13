# UPSERT Quick Reference

## The Problem You Had
- CSV has 136 questions
- Database has 100 old questions
- Upload fails with 36 duplicates
- You want: Update old + Add new = 136 total

## The Solution
**UPSERT Mode** - Updates existing, inserts new, no duplicates!

## Commands

### Single File:
```bash
npm run upload:upsert questions/go-intermediate.csv
```

### All Files:
```bash
npm run upload:upsert
```

### Batch File:
```bash
UPLOAD_UPSERT.bat
```

## What It Does

| Scenario | Old Script | New UPSERT Script |
|----------|------------|-------------------|
| New question | ✅ Insert | ✅ Insert |
| Existing question | ❌ Skip/Fail | ✅ Update |
| Result | Duplicates blocked | No duplicates! |

## For Your Go Intermediate Issue

**Run this:**
```bash
npm run upload:upsert questions/go-intermediate.csv
```

**Result:**
- ➕ 36 new questions inserted
- 🔄 100 existing questions updated
- ✅ Total: 136 questions (no duplicates)

## Use This For ALL Skills

This solves the problem permanently for:
- ✅ Go (beginner, intermediate, advanced)
- ✅ Java
- ✅ Python
- ✅ React
- ✅ **Every skill!**

## Remember

🎯 **CSV is source of truth**  
📝 Edit CSV → Run UPSERT → Database updated  
🚫 **No more duplicates ever!**
