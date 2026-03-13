@echo off
echo ========================================
echo   Merge Go Beginner Questions
echo ========================================
echo.

cd /d "%~dp0"

echo Creating merged file...
echo.

REM Create header
echo skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu > questions\go-beginner-merged.csv

REM Add fixed questions (first 40)
type questions\go-beginner-fixed-part1.csv >> questions\go-beginner-merged.csv

REM Add good questions (skip first 46 lines - header + 45 bad questions)
powershell -Command "Get-Content 'questions\go-beginner.csv' | Select-Object -Skip 46 | Add-Content 'questions\go-beginner-merged.csv'"

echo.
echo ========================================
echo   Merge Complete!
echo ========================================
echo.
echo Created: questions\go-beginner-merged.csv
echo.
echo Next steps:
echo 1. Review: questions\go-beginner-merged.csv
echo 2. If good, rename it to: questions\go-beginner.csv
echo 3. Run: UPLOAD_GO_BEGINNER.bat
echo.
pause
