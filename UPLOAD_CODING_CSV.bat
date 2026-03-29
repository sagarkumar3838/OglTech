@echo off
echo ========================================
echo CODING QUESTIONS CSV Upload Tool
echo ========================================
echo.
echo This script uploads all CSV files found inside the
echo "coding-questions" folder directly to your Supabase 
echo "coding_problems" table!
echo.
echo ========================================
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Starting the upload sequence...
echo.
npx tsx scripts/upload-coding-csv.ts

echo.
echo ========================================
echo Complete!
echo ========================================
pause
