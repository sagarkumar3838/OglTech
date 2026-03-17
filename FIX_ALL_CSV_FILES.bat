@echo off
echo ========================================
echo CSV File Fixer - Universal Parser
echo ========================================
echo.
echo This script will:
echo 1. Scan all CSV files in questions/ folder
echo 2. Detect and fix parsing errors
echo 3. Save fixed files to questions-fixed/ folder
echo 4. Generate a detailed report
echo.
pause

echo.
echo Running CSV fixer...
echo.

npx tsx scripts/fix-all-csv-files.ts

echo.
echo ========================================
echo Process Complete!
echo ========================================
echo.
echo Check the following:
echo - Fixed files in: questions-fixed/
echo - Detailed report: CSV_FIX_REPORT.json
echo.
pause
