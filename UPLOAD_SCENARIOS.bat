@echo off
setlocal enabledelayedexpansion
echo.
echo ========================================================
echo 🚀 UPLOADING SCENARIO QUESTIONS TO SUPABASE DATABASE
echo ========================================================

REM Check if psql is installed
where psql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] psql is not installed or not in your PATH.
    echo You need PostgreSQL command line tools to upload CSVs.
    pause
    exit /b 1
)

set DB_URL=
set /p DB_URL=Enter your Postgres Connection String (or press Enter if already set in ENV): 

if "!DB_URL!"=="" (
    if "!SUPABASE_DB_URL!"=="" (
        echo [ERROR] No database URL provided.
        pause
        exit /b 1
    ) else (
        set DB_URL=!SUPABASE_DB_URL!
    )
)

echo.
echo ⏳ Uploading all CSV files from scenario-questions folder...

for %%f in ("scenario-questions\*.csv") do (
    echo Uploading %%~nxf...
    psql "!DB_URL!" -c "\copy public.scenario_questions (title, scenario_text, difficulty, skill_name, ai_grading_rubric) FROM '%%f' WITH (FORMAT csv, HEADER true, ESCAPE '\', QUOTE '\"');"
)

echo.
echo ✅ ALL SCENARIO QUESTIONS UPLOADED SUCCESSFULLY!
pause
