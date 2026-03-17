@echo off
echo ========================================
echo Jest Advanced CSV - Aggressive Fixer
echo ========================================
echo.
echo This script will aggressively fix the
echo jest-advanced.csv file with 175+ issues:
echo.
echo - Fix invalid header (15 vs 16 columns)
echo - Merge extra columns into question text
echo - Pad missing columns with defaults
echo - Remove duplicate questions
echo - Clean malformed data
echo.
pause

echo.
echo Running aggressive fixer...
echo.

npx tsx scripts/fix-jest-advanced-aggressive.ts

echo.
echo ========================================
echo Aggressive Fix Complete!
echo ========================================
echo.
echo Check: questions-fixed/jest-advanced.csv
echo.
pause