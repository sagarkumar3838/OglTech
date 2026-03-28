# Manual SQL Setup Guide

Since the automated SQL execution didn't work through the API, please run these SQL files manually in your Supabase dashboard.

## Step 1: Run Production-Ready Coding System

1. Go to your Supabase dashboard: https://supabase.com/dashboard
2. Navigate to your project: `ksjgsgebjnpwyycnptom`
3. Go to **SQL Editor**
4. Copy and paste the contents of `PRODUCTION_READY_CODING_SYSTEM_FIXED.sql`
5. Click **Run** to execute

## Step 2: Run CSV Import Table Setup

1. In the same SQL Editor
2. Copy and paste the contents of `CREATE_CSV_IMPORT_TABLE_FIXED.sql`
3. Click **Run** to execute

## What This Creates

### Main Tables:
- `coding_questions_bank` - Main questions with AI evaluation support
- `user_coding_assignments` - Unique question assignments per user
- `coding_submissions` - Code submissions with AI evaluation results
- `ai_evaluation_logs` - AI evaluation tracking with fallback support
- `proctoring_events` - Tab switching and security monitoring
- `coding_questions_csv_import` - CSV import staging table

### Key Features:
- **Unique Questions**: Each user gets different questions to prevent cheating
- **Time Limits**: Based on difficulty (easy: 30min, medium: 45min, hard: 60min)
- **Tab Switching Detection**: Changes question after 3 tab switches
- **AI Evaluation**: Multiple AI providers with fallback to basic evaluation
- **Auto-Submit**: When time expires
- **CSV Import Workflow**: Import → Review → Approve → Process to main table

### Functions Created:
- `assign_unique_question()` - Assigns unique questions to users
- `handle_tab_switch()` - Handles tab switching events
- `bulk_approve_by_quality()` - Auto-approve CSV questions by quality score
- `get_csv_import_summary()` - Get import statistics

### Views Created:
- `coding_question_stats` - Question statistics and success rates
- `user_coding_progress` - User progress tracking
- `csv_import_stats` - CSV import statistics
- `csv_questions_ready_to_process` - Questions ready to move to main table

## Verification

After running the SQL files, you can verify the setup by running:

```sql
-- Check if tables were created
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%coding%';

-- Check sample questions
SELECT COUNT(*) as sample_questions FROM coding_questions_bank;

-- Check CSV import table
SELECT COUNT(*) as csv_imports FROM coding_questions_csv_import;
```

## Next Steps

1. Run the SQL files manually in Supabase
2. The frontend components are already created and ready to use
3. The CSV Import Manager will be available in the admin dashboard
4. You can start importing CSV files from ChatGPT immediately

## Frontend Integration

The following components are ready:
- `EnhancedCodeEditor` - Full-featured code editor with time limits and proctoring
- `CsvImportManager` - Complete CSV import workflow management
- `enhancedCodingService` - Service layer with AI evaluation and fallback
- `csvImportService` - CSV import and processing service

All components include:
- Time limit enforcement
- Tab switching detection
- AI evaluation with multiple fallback layers
- Unique question assignment
- Auto-submission when time expires
- Complete CSV import workflow