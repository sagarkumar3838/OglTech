@echo off
echo ========================================
echo CSV Validator - Check All Files
echo ========================================
echo.
echo This script will validate all CSV files
echo and generate a detailed report.
echo.
pause

echo.
echo Running validation...
echo.

npx tsx scripts/validate-and-fix-csv.ts

echo.
echo ========================================
echo Validation Complete!
echo ========================================
echo.
echo Check: CSV_VALIDATION_REPORT.json
echo.
pause
