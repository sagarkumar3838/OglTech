@echo off
echo ========================================
echo   Fix Go Intermediate - Upload All 136
echo ========================================
echo.
echo Current Status:
echo - 100 questions uploaded
echo - 36 questions blocked (duplicates)
echo - Goal: Upload all 136 questions
echo.
echo ========================================
echo   STEP 1: Delete Old Questions
echo ========================================
echo.
echo Please run this SQL in Supabase:
echo   FIX_GO_INTERMEDIATE_COMPLETE.sql
echo.
echo This will:
echo 1. Delete all existing Go Intermediate questions
echo 2. Clear the way for fresh upload
echo.
pause
echo.
echo ========================================
echo   STEP 2: Upload All 136 Questions
echo ========================================
echo.
npm run upload:multiple-answers questions/go-intermediate.csv
echo.
echo ========================================
echo   STEP 3: Verify Upload
echo ========================================
echo.
echo Run this SQL to verify:
echo   SELECT COUNT(*) FROM practice_questions 
echo   WHERE skill = 'go' AND level = 'intermediate';
echo.
echo Expected: 136 questions
echo.
pause
