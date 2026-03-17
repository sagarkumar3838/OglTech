@echo off
echo ========================================
echo   EASY QUESTION GENERATOR
echo ========================================
echo.
echo This will help you add questions using AI
echo.
echo You will be asked:
echo   1. Skill name (e.g., javascript, python)
echo   2. Difficulty level (beginner/intermediate/advanced)
echo   3. Number of questions (e.g., 10, 20, 50)
echo.
echo Questions will be:
echo   - Generated automatically by AI
echo   - Saved to CSV files
echo   - Uploaded to database
echo.
pause
echo.
npm run questions:generate
echo.
echo ========================================
echo   DONE!
echo ========================================
pause
