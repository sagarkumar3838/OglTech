@echo off
echo ========================================
echo FIX DATABASE CASE SENSITIVITY
echo ========================================
echo.
echo This will:
echo 1. Remove ALL duplicate questions
echo 2. Standardize ALL skills to lowercase
echo 3. Fix the unique constraint
echo.
echo After this, you can upload with:
echo   npm run upload:upsert questions/go-intermediate.csv
echo.
pause

echo.
echo Opening Supabase SQL Editor...
echo.
echo INSTRUCTIONS:
echo 1. Copy the SQL from: FIX_CASE_DUPLICATES_SIMPLE.sql
echo 2. Paste into Supabase SQL Editor
echo 3. Click "Run"
echo 4. Come back here and press any key
echo.

start https://supabase.com/dashboard/project/_/sql

notepad FIX_CASE_DUPLICATES_SIMPLE.sql

echo.
echo Did you run the SQL in Supabase? (Press any key after running)
pause

echo.
echo ========================================
echo Now uploading Go Intermediate questions...
echo ========================================
echo.

npm run upload:upsert questions/go-intermediate.csv

echo.
echo ========================================
echo DONE!
echo ========================================
echo.
pause
