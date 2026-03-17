@echo off
echo ========================================
echo Complete Jest Cleanup Process
echo ========================================
echo.
echo This will:
echo 1. Fix Jest CSV files (remove duplicates, fix parsing)
echo 2. Clean up Jest questions in database
echo 3. Generate reports
echo.
echo WARNING: This will modify your database!
echo Make sure you have a backup before proceeding.
echo.
pause

echo.
echo Step 1: Fixing Jest CSV files...
echo.
npx tsx scripts/fix-jest-csv-files.ts

echo.
echo Step 2: Database cleanup will be shown in SQL output
echo Please run the following SQL file in your database:
echo   cleanup-jest-database-complete.sql
echo.
echo Files created:
echo - questions-fixed/jest-*.csv (cleaned CSV files)
echo - JEST_CSV_FIX_REPORT.json (detailed report)
echo - cleanup-jest-database-complete.sql (database cleanup)
echo.
echo ========================================
echo Process Complete!
echo ========================================
pause