@echo off
echo ========================================
echo   UPSERT Upload - No Duplicates!
echo ========================================
echo.
echo This script will:
echo - INSERT new questions
echo - UPDATE existing questions
echo - NEVER create duplicate rows
echo.
echo ========================================

cd /d "%~dp0"

REM Check if specific file provided
if "%1"=="" (
  echo Uploading ALL CSV files...
  npm run upload:upsert
) else (
  echo Uploading: %1
  npm run upload:upsert %1
)

echo.
echo ========================================
echo   Upload Complete!
echo ========================================
pause
