@echo off
echo ========================================
echo   Fix Go Beginner CSV File
echo ========================================
echo.
echo STEP 1: Backup current file
echo ----------------------------------------
copy "questions\go-beginner.csv" "questions\go-beginner.csv.backup"
echo Backup created: go-beginner.csv.backup
echo.

echo STEP 2: Instructions
echo ----------------------------------------
echo.
echo 1. Open CHATGPT_PROMPT_GO_BEGINNER_FIX.txt
echo 2. Copy the entire prompt
echo 3. Paste into ChatGPT
echo 4. Save ChatGPT's output to: questions\go-beginner-fixed-part1.csv
echo.
echo 5. Then run: MERGE_GO_QUESTIONS.bat
echo.
echo ========================================
echo   Backup Complete - Ready for ChatGPT
echo ========================================
pause
