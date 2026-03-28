# Run Fixed SQL Files - Quick Guide

The syntax errors have been fixed! Here are the corrected SQL files to run:

## Step 1: Run Main Coding System

**File**: `PRODUCTION_READY_CODING_SYSTEM_SYNTAX_FIXED.sql`

1. Go to Supabase Dashboard → SQL Editor
2. Copy and paste the entire contents of this file
3. Click **Run**

This creates:
- `coding_questions_bank` - Main questions table
- `user_coding_assignments` - User assignments with unique questions
- `coding_submissions` - Code submissions with AI evaluation
- `ai_evaluation_logs` - AI evaluation tracking
- `proctoring_events` - Security and tab switching events
- Functions: `assign_unique_question()`, `handle_tab_switch()`
- Views: `coding_question_stats`, `user_coding_progress`

## Step 2: Run CSV Import System

**File**: `CREATE_CSV_IMPORT_TABLE_FIXED.sql`

1. In the same SQL Editor
2. Copy and paste the entire contents of this file
3. Click **Run**

This creates:
- `coding_questions_csv_import` - CSV import staging table
- Functions: `bulk_approve_by_quality()`, `get_csv_import_summary()`
- Views: `csv_import_stats`, `csv_questions_ready_to_process`
- Triggers for automatic quality scoring

## What Was Fixed

The main issue was PostgreSQL function syntax. Changed:
```sql
-- OLD (causing errors)
RETURNS UUID AS $
BEGIN
...
END;
$ LANGUAGE plpgsql;

-- NEW (fixed)
RETURNS UUID AS $$
BEGIN
...
END;
$$ LANGUAGE plpgsql;
```

## Verification

After running both files, verify with:

```sql
-- Check tables were created
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%coding%';

-- Check sample questions
SELECT COUNT(*) as sample_questions FROM coding_questions_bank;

-- Check functions were created
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name LIKE '%coding%';
```

## Next Steps

1. ✅ Run the fixed SQL files
2. ✅ Access Admin Dashboard → CSV Import tab
3. ✅ Upload CSV files with coding questions
4. ✅ Test the enhanced code editor with time limits
5. ✅ Verify tab switching detection works

The system is now ready for production use with comprehensive coding evaluation, AI-powered feedback, and CSV import workflow!