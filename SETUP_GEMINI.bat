@echo off
cls
echo ========================================
echo    GEMINI AI SETUP (FREE)
echo ========================================
echo.
echo This will help you set up FREE question generation!
echo.
echo Step 1: Get Your FREE API Key
echo ----------------------------------------
echo.
echo 1. Open this link in your browser:
echo    https://makersuite.google.com/app/apikey
echo.
echo 2. Click "Create API Key"
echo.
echo 3. Copy the key (starts with AIza...)
echo.
pause
echo.
echo Step 2: Enter Your API Key
echo ----------------------------------------
echo.
set /p GEMINI_KEY="Paste your Gemini API key here: "
echo.
echo Step 3: Saving to .env file...
echo ----------------------------------------
echo.

REM Check if .env exists
if exist .env (
    echo GEMINI_API_KEY=%GEMINI_KEY%>> .env
    echo AI_PROVIDER=gemini>> .env
    echo.
    echo ✓ Added to existing .env file
) else (
    echo GEMINI_API_KEY=%GEMINI_KEY%> .env
    echo AI_PROVIDER=gemini>> .env
    echo.
    echo ✓ Created new .env file
)

echo.
echo ========================================
echo    SETUP COMPLETE!
echo ========================================
echo.
echo Your Gemini AI is ready to use!
echo.
echo Test it now:
echo   npm run questions:generate javascript beginner 10
echo.
echo Or use the menu:
echo   GENERATE_QUESTIONS.bat
echo.
echo ========================================
echo.
pause
