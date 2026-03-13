@echo off
echo ========================================
echo   Uploading Go Beginner Questions
echo ========================================
echo.

cd /d "%~dp0"

echo Running upload script...
npx tsx scripts/upload-csv-direct.ts

echo.
echo ========================================
echo   Upload Complete!
echo ========================================
echo.
echo Next: Check database with this SQL:
echo   SELECT COUNT(*) FROM practice_questions WHERE skill = 'Go' AND level = 'Basic';
echo.
pause
