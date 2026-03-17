@echo off
echo ========================================
echo Jest CSV Files Fixer
echo ========================================
echo.
echo This script will:
echo 1. Fix parsing errors in Jest CSV files
echo 2. Remove duplicate questions
echo 3. Standardize column formats
echo 4. Save cleaned files to questions-fixed/
echo.
pause

echo.
echo Processing Jest CSV files...
echo.

npx tsx scripts/fix-jest-csv-files.ts

echo.
echo ========================================
echo Jest CSV Processing Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Review: JEST_CSV_FIX_REPORT.json
echo 2. Check: questions-fixed/ folder
echo 3. Run: remove-jest-duplicates-from-database.sql
echo.
pause