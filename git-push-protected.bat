@echo off
REM Automated Git Push Script for Protected Branches
REM This script handles pushing to repositories with branch protection rules

echo ========================================
echo Git Push Helper for Protected Branches
echo ========================================
echo.

REM Get current branch name
for /f "tokens=*" %%i in ('git rev-parse --abbrev-ref HEAD') do set CURRENT_BRANCH=%%i
echo Current branch: %CURRENT_BRANCH%
echo.

REM Check if there are uncommitted changes
git diff --quiet
if %errorlevel% neq 0 (
    echo You have uncommitted changes.
    echo.
    choice /C YN /M "Do you want to stage and commit all changes"
    if errorlevel 2 goto :skip_commit
    if errorlevel 1 goto :do_commit
) else (
    echo No uncommitted changes detected.
    goto :check_unpushed
)

:do_commit
echo.
set /p COMMIT_MSG="Enter commit message: "
if "%COMMIT_MSG%"=="" set COMMIT_MSG=Update: database fixes and question updates

echo.
echo Staging all changes...
git add .

echo Committing with message: %COMMIT_MSG%
git commit -m "%COMMIT_MSG%"
echo.

:check_unpushed
REM Check if there are commits to push
git diff origin/%CURRENT_BRANCH%..HEAD --quiet
if %errorlevel% equ 0 (
    echo No new commits to push.
    echo.
    pause
    exit /b 0
)

:skip_commit
echo.
echo ========================================
echo Push Options:
echo ========================================
echo 1. Create feature branch and push (Recommended)
echo 2. Try direct push to %CURRENT_BRANCH%
echo 3. Push to different branch name
echo 4. Cancel
echo.

choice /C 1234 /M "Select option"

if errorlevel 4 goto :cancel
if errorlevel 3 goto :push_different
if errorlevel 2 goto :push_direct
if errorlevel 1 goto :push_feature

:push_feature
echo.
set /p FEATURE_NAME="Enter feature branch name (e.g., database-fixes): "
if "%FEATURE_NAME%"=="" set FEATURE_NAME=feature/updates-%date:~-4,4%%date:~-10,2%%date:~-7,2%

set FEATURE_BRANCH=feature/%FEATURE_NAME%
echo.
echo Creating and switching to branch: %FEATURE_BRANCH%
git checkout -b %FEATURE_BRANCH% 2>nul
if %errorlevel% neq 0 (
    echo Branch already exists, switching to it...
    git checkout %FEATURE_BRANCH%
)

echo.
echo Pushing to origin/%FEATURE_BRANCH%...
git push -u origin %FEATURE_BRANCH%

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo SUCCESS!
    echo ========================================
    echo Branch pushed successfully: %FEATURE_BRANCH%
    echo.
    echo Next steps:
    echo 1. Go to GitHub: https://github.com/sagarkumar3838/oglTech
    echo 2. Create a Pull Request from %FEATURE_BRANCH% to main
    echo 3. Complete any required reviews/checks
    echo 4. Merge the PR
    echo.
) else (
    echo.
    echo Push failed. Check the error message above.
)
goto :end

:push_direct
echo.
echo Attempting direct push to %CURRENT_BRANCH%...
git push origin %CURRENT_BRANCH%

if %errorlevel% neq 0 (
    echo.
    echo Direct push failed (expected with branch protection).
    echo Please use option 1 to create a feature branch instead.
)
goto :end

:push_different
echo.
set /p TARGET_BRANCH="Enter target branch name: "
if "%TARGET_BRANCH%"=="" (
    echo No branch name provided. Cancelling.
    goto :end
)

echo.
echo Pushing to origin/%TARGET_BRANCH%...
git push origin %CURRENT_BRANCH%:%TARGET_BRANCH%

if %errorlevel% equ 0 (
    echo.
    echo Successfully pushed to %TARGET_BRANCH%
)
goto :end

:cancel
echo.
echo Operation cancelled.
goto :end

:end
echo.
pause
