@echo off
echo ========================================
echo Complete Jest CSV Solution
echo ========================================
echo.
echo This will fix ALL Jest CSV issues:
echo.
echo JEST-ADVANCED.CSV Issues (175+ problems):
echo - Invalid header: 15 columns (expected 16)
echo - Missing columns on most lines
echo - Extra columns from unescaped commas
echo - Duplicate questions
echo.
echo JEST-BEGINNER.CSV Issues:
echo - Parsing errors and duplicates
echo.
echo JEST-INTERMEDIATE.CSV Issues:
echo - Similar formatting problems
echo.
pause

echo.
echo Step 1: Fixing jest-advanced.csv aggressively...
echo.
npx tsx scripts/fix-jest-advanced-aggressive.ts

echo.
echo Step 2: Fixing all Jest CSV files...
echo.
npx tsx scripts/fix-jest-csv-files.ts

echo.
echo ========================================
echo All Jest CSV Files Fixed!
echo ========================================
echo.
echo Fixed files are in: questions-fixed/
echo.
echo Next steps:
echo 1. Review the fixed files
echo 2. Run database cleanup:
echo    cleanup-jest-database-complete.sql
echo.
pause