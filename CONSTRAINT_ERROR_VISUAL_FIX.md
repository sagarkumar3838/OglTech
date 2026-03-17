# Visual Guide: Constraint Error Fix

## 🚨 The Error Flow

```
┌─────────────────────────────────────────────────────────┐
│ CSV File                                                │
├─────────────────────────────────────────────────────────┤
│ skill,level,question_text                               │
│ "Java","Intermediate","What is polymorphism?"           │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ Upload Script (FIXED)                                   │
├─────────────────────────────────────────────────────────┤
│ skill: "Java".toLowerCase() → "java"                    │
│ level: "Intermediate".toLowerCase() → "intermediate"    │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ Database Constraint (OLD - BROKEN)                      │
├─────────────────────────────────────────────────────────┤
│ CHECK (level IN ('Beginner', 'Intermediate', ...))     │
│                                                         │
│ Received: "intermediate" (lowercase)                    │
│ Expected: "Intermediate" (capitalized)                  │
│                                                         │
│ ❌ REJECTED!                                            │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ Error Message                                           │
├─────────────────────────────────────────────────────────┤
│ ❌ new row violates check constraint                    │
│    "practice_questions_level_check"                     │
└─────────────────────────────────────────────────────────┘
```

## ✅ The Fix Flow

```
┌─────────────────────────────────────────────────────────┐
│ Step 1: Update Constraint                               │
├─────────────────────────────────────────────────────────┤
│ ALTER TABLE practice_questions                          │
│ DROP CONSTRAINT practice_questions_level_check;         │
│                                                         │
│ ALTER TABLE practice_questions                          │
│ ADD CONSTRAINT practice_questions_level_check           │
│ CHECK (level IN ('beginner', 'intermediate', ...));     │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ Step 2: Normalize Existing Data                         │
├─────────────────────────────────────────────────────────┤
│ UPDATE practice_questions                               │
│ SET skill = LOWER(skill),                               │
│     level = LOWER(level);                               │
│                                                         │
│ "Java" → "java"                                         │
│ "Intermediate" → "intermediate"                         │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ Result: Upload Works!                                   │
├─────────────────────────────────────────────────────────┤
│ CSV: "Java","Intermediate"                              │
│   ↓                                                     │
│ Script: "java","intermediate"                           │
│   ↓                                                     │
│ Constraint: ✅ ACCEPTS lowercase                        │
│   ↓                                                     │
│ Database: Inserted successfully!                        │
└─────────────────────────────────────────────────────────┘
```

## 📊 Before vs After

### Before Fix ❌

```
Database Constraint:
┌──────────────────────────────────────┐
│ Allowed Values:                      │
│ ✅ 'Beginner'                        │
│ ✅ 'Intermediate'                    │
│ ✅ 'Advanced'                        │
│ ❌ 'beginner' (rejected!)            │
│ ❌ 'intermediate' (rejected!)        │
│ ❌ 'advanced' (rejected!)            │
└──────────────────────────────────────┘

Upload Script Sends:
┌──────────────────────────────────────┐
│ 'beginner' (lowercase)               │
│ 'intermediate' (lowercase)           │
│ 'advanced' (lowercase)               │
└──────────────────────────────────────┘

Result: ❌ CONSTRAINT VIOLATION
```

### After Fix ✅

```
Database Constraint:
┌──────────────────────────────────────┐
│ Allowed Values:                      │
│ ✅ 'beginner' (lowercase)            │
│ ✅ 'intermediate' (lowercase)        │
│ ✅ 'advanced' (lowercase)            │
└──────────────────────────────────────┘

Upload Script Sends:
┌──────────────────────────────────────┐
│ 'beginner' (lowercase)               │
│ 'intermediate' (lowercase)           │
│ 'advanced' (lowercase)               │
└──────────────────────────────────────┘

Result: ✅ SUCCESS!
```

## 🔄 Complete Fix Process

```
┌────────────────────────────────────────────────────────────┐
│ 1. Open Supabase SQL Editor                                │
└────────────────────────────────────────────────────────────┘
                        ↓
┌────────────────────────────────────────────────────────────┐
│ 2. Paste SQL:                                              │
│                                                            │
│    ALTER TABLE practice_questions                          │
│    DROP CONSTRAINT IF EXISTS                               │
│      practice_questions_level_check;                       │
│                                                            │
│    ALTER TABLE practice_questions                          │
│    ADD CONSTRAINT practice_questions_level_check           │
│    CHECK (level IN ('beginner', 'intermediate',            │
│                     'advanced'));                          │
│                                                            │
│    UPDATE practice_questions                               │
│    SET skill = LOWER(skill), level = LOWER(level);         │
└────────────────────────────────────────────────────────────┘
                        ↓
┌────────────────────────────────────────────────────────────┐
│ 3. Click "Run"                                             │
└────────────────────────────────────────────────────────────┘
                        ↓
┌────────────────────────────────────────────────────────────┐
│ 4. Upload Questions:                                       │
│    npm run upload:upsert questions/java-intermediate.csv   │
└────────────────────────────────────────────────────────────┘
                        ↓
┌────────────────────────────────────────────────────────────┐
│ 5. Success! ✅                                             │
│    ✅ Uploaded: 188                                        │
│    ⏭️  Skipped: 0                                          │
│    ❌ Errors: 0                                            │
└────────────────────────────────────────────────────────────┘
```

## 🎯 What Each Part Does

### Part 1: Drop Old Constraint
```sql
ALTER TABLE practice_questions 
DROP CONSTRAINT IF EXISTS practice_questions_level_check;
```
**Purpose**: Remove the constraint that expects capitalized values

### Part 2: Add New Constraint
```sql
ALTER TABLE practice_questions
ADD CONSTRAINT practice_questions_level_check 
CHECK (level IN ('beginner', 'intermediate', 'advanced'));
```
**Purpose**: Add new constraint that accepts lowercase values

### Part 3: Normalize Data
```sql
UPDATE practice_questions 
SET skill = LOWER(skill), 
    level = LOWER(level);
```
**Purpose**: Convert all existing data to lowercase

## 📈 Database State Changes

### Before Running SQL

```
practice_questions table:
┌────┬───────┬──────────────┬─────────────────┐
│ id │ skill │ level        │ question_text   │
├────┼───────┼──────────────┼─────────────────┤
│ 1  │ Java  │ Intermediate │ What is OOP?    │ ← Mixed case
│ 2  │ java  │ beginner     │ What is Java?   │ ← Mixed case
└────┴───────┴──────────────┴─────────────────┘

Constraint:
CHECK (level IN ('Beginner', 'Intermediate', 'Advanced'))
                 ↑ Capitalized
```

### After Running SQL

```
practice_questions table:
┌────┬───────┬──────────────┬─────────────────┐
│ id │ skill │ level        │ question_text   │
├────┼───────┼──────────────┼─────────────────┤
│ 1  │ java  │ intermediate │ What is OOP?    │ ← All lowercase
│ 2  │ java  │ beginner     │ What is Java?   │ ← All lowercase
└────┴───────┴──────────────┴─────────────────┘

Constraint:
CHECK (level IN ('beginner', 'intermediate', 'advanced'))
                 ↑ Lowercase
```

## ✅ Verification

### Check Constraint
```sql
SELECT pg_get_constraintdef(oid) 
FROM pg_constraint
WHERE conname = 'practice_questions_level_check';
```

**Expected Output**:
```
CHECK (level IN ('beginner', 'intermediate', 'advanced'))
```

### Check Data
```sql
SELECT DISTINCT level FROM practice_questions;
```

**Expected Output**:
```
level
--------------
advanced
beginner
intermediate
```

All lowercase! ✅

## 🎉 Success Indicators

After running the fix, you should see:

✅ SQL executes without errors
✅ All levels are lowercase in database
✅ Constraint accepts lowercase values
✅ Upload command works without errors
✅ Dashboard shows single row per skill
✅ No duplicate skill rows

## 📞 Troubleshooting

### Still Getting Constraint Error?

1. **Check if SQL ran successfully**
   - Look for "Success" message in Supabase
   - No error messages

2. **Verify constraint was updated**
   - Run `CHECK_LEVEL_CONSTRAINT.sql`
   - Should show lowercase values

3. **Check data was normalized**
   ```sql
   SELECT DISTINCT level FROM practice_questions;
   ```
   - Should only show lowercase

4. **Restart terminal/script**
   - Clear any cached database connections

5. **Try upload again**
   ```bash
   npm run upload:upsert questions/java-intermediate.csv
   ```

## 🚀 Ready to Upload!

Once the SQL runs successfully, you can upload any CSV file:

```bash
npm run upload:upsert questions/java-intermediate.csv
npm run upload:upsert questions/python-beginner.csv
npm run upload:upsert questions/react-advanced.csv
```

All will work! ✅
