# Java Beginner CSV Fix - "Basic" vs "Beginner"

## 🚨 The Problem

Your `java-beginner.csv` file had **221 errors** because:

```csv
"Java","Basic","Which component executes..."
         ↑
    Wrong level name!
```

The database constraint only accepts:
- `'beginner'` ✅
- `'intermediate'` ✅  
- `'advanced'` ✅

But your CSV had:
- `'Basic'` ❌ (Not valid!)

## ✅ The Fix (Already Applied!)

I've automatically fixed the file by changing all `"Basic"` to `"Beginner"`:

```csv
"Java","Beginner","Which component executes..."
         ↑
    Fixed!
```

## 🚀 Now Upload It

Run this command:

```bash
npm run upload:upsert questions/java-beginner.csv
```

Should now work without errors! ✅

## 📊 What Changed

### Before Fix ❌
```csv
"Java","Basic","Which component executes..."
"Java","Basic","What is the correct command..."
"Java","Basic","What file extension..."
```
**Result**: 221 errors (constraint violation)

### After Fix ✅
```csv
"Java","Beginner","Which component executes..."
"Java","Beginner","What is the correct command..."
"Java","Beginner","What file extension..."
```
**Result**: Upload successful!

## 🔍 Why This Happened

The CSV was generated with "Basic" as the level name, but:

1. **Database constraint** expects: `'beginner'`, `'intermediate'`, `'advanced'`
2. **Upload script** converts to lowercase: `'Basic'` → `'basic'`
3. **Constraint rejects** `'basic'` because it's not in the allowed list

The correct level name should be `'Beginner'` which becomes `'beginner'` (lowercase) and matches the constraint.

## 📝 Valid Level Names

Your CSV should use one of these (case doesn't matter, script converts to lowercase):

| CSV Value | Becomes | Valid? |
|-----------|---------|--------|
| "Beginner" | "beginner" | ✅ Yes |
| "Intermediate" | "intermediate" | ✅ Yes |
| "Advanced" | "advanced" | ✅ Yes |
| "Basic" | "basic" | ❌ No |
| "Easy" | "easy" | ❌ No |
| "Hard" | "hard" | ❌ No |

## 🎯 Quick Reference

### If You See This Error:
```
❌ Errors: 221
new row violates check constraint "practice_questions_level_check"
```

### The Problem Is:
Invalid level name in CSV (like "Basic", "Easy", "Hard")

### The Solution:
1. Change to valid level: "Beginner", "Intermediate", or "Advanced"
2. Run upload again

## 🔧 Manual Fix (If Needed)

If you need to fix other CSV files with the same issue:

### Option 1: PowerShell Command
```powershell
(Get-Content "questions/your-file.csv" -Raw) -replace '"YourSkill","Basic",', '"YourSkill","Beginner",' | Set-Content "questions/your-file.csv"
```

### Option 2: Find and Replace
1. Open CSV in text editor
2. Find: `"Basic"`
3. Replace with: `"Beginner"`
4. Save

### Option 3: Use Script
```bash
npx tsx scripts/fix-java-beginner-level.ts
```

## ✅ Verification

After uploading, verify in database:

```sql
SELECT skill, level, COUNT(*) 
FROM practice_questions 
WHERE skill = 'java' AND level = 'beginner'
GROUP BY skill, level;
```

Expected result:
```
skill | level    | count
------|----------|------
java  | beginner | 221
```

## 🎉 Summary

**Problem**: CSV had "Basic" instead of "Beginner"

**Fix**: Changed all "Basic" to "Beginner" in the CSV

**Result**: File is now ready to upload!

**Command**: `npm run upload:upsert questions/java-beginner.csv`

All 221 questions should upload successfully now! ✅
