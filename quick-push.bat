@echo off
REM Quick Push Script - Creates feature branch and pushes

echo Quick Push to Feature Branch
echo ========================================
echo.

REM Stage all changes
echo Staging all changes...
git add .

REM Get commit message or use default
set /p COMMIT_MSG="Commit message (press Enter for default): "
if "%COMMIT_MSG%"=="" set COMMIT_MSG=Update: question database and documentation

REM Commit changes
echo.
echo Committing changes...
git commit -m "%COMMIT_MSG%"

REM Generate feature branch name with timestamp
for /f "tokens=2-4 delims=/ " %%a in ('date /t') do (set mydate=%%c%%a%%b)
for /f "tokens=1-2 delims=/:" %%a in ('time /t') do (set mytime=%%a%%b)
set BRANCH_NAME=feature/updates-%mydate%-%mytime%

REM Create and switch to feature branch
echo.
echo Creating feature branch: %BRANCH_NAME%
git checkout -b %BRANCH_NAME%

REM Push to remote
echo.
echo Pushing to remote...
git push -u origin %BRANCH_NAME%

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo SUCCESS! Branch pushed: %BRANCH_NAME%
    echo ========================================
    echo.
    echo Create Pull Request at:
    echo https://github.com/sagarkumar3838/oglTech/compare/%BRANCH_NAME%?expand=1
    echo.
) else (
    echo.
    echo Push failed. Check error above.
)

pause
