@echo off
echo ============================================
echo FIX DUPLICATE SKILL ROWS IN DASHBOARD
echo ============================================
echo.
echo This will show you the SQL to run in Supabase.
echo.
echo STEP 1: Copy the SQL below
echo STEP 2: Open Supabase Dashboard -^> SQL Editor
echo STEP 3: Paste and click "Run"
echo.
echo ============================================
echo SQL TO RUN:
echo ============================================
echo.
type FIX_SKILLS_SIMPLE.sql
echo.
echo ============================================
echo AFTER RUNNING THE SQL:
echo ============================================
echo.
echo Your dashboard will show only ONE row per skill:
echo   - java (188 questions)   ^<-- Single row!
echo   - javascript (300 questions)
echo   - python (300 questions)
echo.
echo Then upload new questions normally:
echo   npm run upload:upsert questions/java-intermediate.csv
echo.
echo No more duplicate rows will be created!
echo.
pause
