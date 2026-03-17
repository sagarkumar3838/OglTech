# CSV Fixing Guide - Universal Solution

This guide explains how to fix CSV parsing errors in all question files.

## Problem Overview

CSV files can have parsing errors due to:
1. **Missing columns** - Rows with fewer than 16 columns
2. **Extra columns** - Rows with more than 16 columns (usually unescaped commas)
3. **Malformed quotes** - Improperly escaped quotes in text
4. **Invalid data** - Wrong level names, invalid answer options
5. **Empty required fields** - Missing critical data

## Available Tools

### 1. Universal CSV Fixer (Recommended)
**File**: `scripts/fix-all-csv-files.ts`
**Command**: `FIX_ALL_CSV_FILES.bat`

**Features**:
- Scans all CSV files in `questions/` folder
- Detects column count mismatches
- Automatically fixes common issues:
  - Pads missing columns with empty values
  - Merges extra columns into question_text or explanation
  - Properly escapes quotes and commas
- Saves fixed files to `questions-fixed/` folder
- Generates detailed JSON report

**Usage**:
```bash
# Windows
FIX_ALL_CSV_FILES.bat

# Or directly
npx tsx scripts/fix-all-csv-files.ts
```

**Output**:
- Fixed files: `questions-fixed/*.csv`
- Report: `CSV_FIX_REPORT.json`

### 2. CSV Validator and Fixer
**File**: `scripts/validate-and-fix-csv.ts`

**Features**:
- Validates CSV structure and content
- Checks for:
  - Correct column count
  - Valid level names (Beginner, Intermediate, Advanced)
  - Valid answer options (A, B, C, D)
  - Empty required fields
  - Question text length
- Provides detailed issue reports
- Can process single file or all files

**Usage**:
```bash
# Validate all files
npx tsx scripts/validate-and-fix-csv.ts

# Validate single file
npx tsx scripts/validate-and-fix-csv.ts javascript-advanced.csv
```

**Output**:
- Fixed files: `questions-fixed/*.csv`
- Report: `CSV_VALIDATION_REPORT.json`

### 3. JavaScript-Specific Fixer
**File**: `scripts/fix-javascript-advanced-csv.ts`

**Features**:
- Specialized for JavaScript advanced questions
- Detailed error logging
- Manual review recommendations for complex cases

## Expected CSV Format

### Header (16 columns):
```
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu
```

### Valid Values:
- **skill**: Any string (e.g., "Javascript", "React", "Python")
- **level**: "Beginner", "Intermediate", or "Advanced"
- **question_text**: Question text (can contain commas if properly quoted)
- **option_a/b/c/d**: Answer options
- **correct_answer**: "A", "B", "C", or "D"
- **explanation**: Explanation text
- **topic**: Topic name
- **mdn_link**: URL (optional)
- **youtube_***: YouTube URLs (optional)

### Escaping Rules:
1. **Commas in text**: Wrap field in double quotes
   ```
   "What is the difference between let, const, and var?"
   ```

2. **Quotes in text**: Double the quotes
   ```
   "The ""use strict"" directive enables strict mode"
   ```

3. **Both commas and quotes**: Wrap in quotes and double internal quotes
   ```
   "In JavaScript, ""this"" refers to the object, not the function"
   ```

## Step-by-Step Fixing Process

### Step 1: Run Universal Fixer
```bash
FIX_ALL_CSV_FILES.bat
```

This will:
- Process all CSV files
- Fix common issues automatically
- Generate a report

### Step 2: Review the Report
Open `CSV_FIX_REPORT.json` and check:
- Files with skipped lines (need manual review)
- Error counts per file
- Specific line numbers with issues

### Step 3: Validate Fixed Files
```bash
npx tsx scripts/validate-and-fix-csv.ts
```

This will:
- Validate all fixed files
- Check for data quality issues
- Generate validation report

### Step 4: Manual Review (if needed)
For files with skipped lines:
1. Open the original file in `questions/`
2. Open the fixed file in `questions-fixed/`
3. Compare and manually fix complex issues
4. Common manual fixes:
   - Merge split question text
   - Fix malformed URLs
   - Correct answer options

### Step 5: Replace Original Files
Once validated:
```bash
# Backup originals
mkdir questions-backup
copy questions\*.csv questions-backup\

# Replace with fixed versions
copy questions-fixed\*.csv questions\
```

## Common Issues and Solutions

### Issue 1: Missing Columns (13-15 columns)
**Cause**: Incomplete data entry
**Auto-fix**: Pads with empty values
**Manual fix**: Fill in missing data

### Issue 2: Extra Columns (17-23 columns)
**Cause**: Unescaped commas in question text or explanation
**Auto-fix**: Merges extra columns into question_text
**Manual fix**: Properly quote the field

Example:
```csv
# Wrong (18 columns)
Javascript,Advanced,What is the difference between map, filter, and reduce?,Map transforms,Filter selects,Reduce accumulates,All of the above,D,Explanation here,...

# Fixed (16 columns)
Javascript,Advanced,"What is the difference between map, filter, and reduce?",Map transforms,Filter selects,Reduce accumulates,All of the above,D,Explanation here,...
```

### Issue 3: Malformed Quotes
**Cause**: Single quotes instead of doubled quotes
**Auto-fix**: Properly escapes quotes
**Manual fix**: Replace `"` with `""`

Example:
```csv
# Wrong
Javascript,Advanced,"The "use strict" directive",Option A,...

# Fixed
Javascript,Advanced,"The ""use strict"" directive",Option A,...
```

### Issue 4: Invalid Level Names
**Cause**: Typos or wrong case
**Auto-fix**: Not automatically fixed
**Manual fix**: Change to "Beginner", "Intermediate", or "Advanced"

### Issue 5: Invalid Answer Options
**Cause**: Lowercase or wrong letters
**Auto-fix**: Not automatically fixed
**Manual fix**: Change to "A", "B", "C", or "D"

## Verification

After fixing, verify the files:

```bash
# Check line counts
npx tsx scripts/validate-and-fix-csv.ts

# Test upload (dry run)
npx tsx scripts/upload-csv-no-duplicates.ts --dry-run
```

## Troubleshooting

### Script Fails to Run
```bash
# Install dependencies
npm install

# Check Node.js version
node --version  # Should be 16+
```

### Too Many Errors
If a file has >50% error lines:
1. Check if it's the correct format
2. Consider regenerating the file
3. Use ChatGPT with the template

### Manual Editing Tips
1. Use VS Code with Rainbow CSV extension
2. Enable "Trim Trailing Whitespace"
3. Use Find & Replace for bulk fixes
4. Test with small batches first

## Best Practices

1. **Always backup** before running fixes
2. **Review reports** before replacing files
3. **Test with one file** first
4. **Validate after fixing** to ensure quality
5. **Keep backups** of working versions

## Quick Reference

| Task | Command |
|------|---------|
| Fix all files | `FIX_ALL_CSV_FILES.bat` |
| Validate all | `npx tsx scripts/validate-and-fix-csv.ts` |
| Validate one | `npx tsx scripts/validate-and-fix-csv.ts filename.csv` |
| View report | Open `CSV_FIX_REPORT.json` |
| Check fixed | `dir questions-fixed` |

## Support

If you encounter issues:
1. Check the error logs in the console
2. Review the JSON reports
3. Manually inspect problematic files
4. Use the validation script for detailed feedback

---

**Last Updated**: 2026-03-15
**Version**: 1.0
