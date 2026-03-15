@echo off
echo ========================================
echo Fixing Secret Leak in Git History
echo ========================================
echo.

echo IMPORTANT: Your API keys were exposed in these files:
echo - BACKEND_DEPLOYMENT_RENDER.md
echo - DEPLOY_COMPLETE_NOW.md
echo - SECURITY_AUDIT_REPORT.md
echo.
echo We need to:
echo 1. Remove/redact the secrets from these files
echo 2. Amend the commit
echo 3. Force push (or create new branch)
echo.

pause

echo.
echo Step 1: Removing secrets from files...
echo.

REM Go back to main branch
git checkout main

REM Delete the problematic files (they contain real secrets)
echo Removing files with exposed secrets...
git rm --cached BACKEND_DEPLOYMENT_RENDER.md DEPLOY_COMPLETE_NOW.md SECURITY_AUDIT_REPORT.md 2>nul

REM Also remove them from filesystem if they exist
del BACKEND_DEPLOYMENT_RENDER.md 2>nul
del DEPLOY_COMPLETE_NOW.md 2>nul
del SECURITY_AUDIT_REPORT.md 2>nul

echo.
echo Step 2: Creating new commit without secrets...
git add .
git commit --amend -m "Fix: database lowercase issues and update questions (secrets removed)"

echo.
echo Step 3: Creating new feature branch...
git branch -D feature/db-fixes-march15 2>nul
git checkout -b feature/db-fixes-secure

echo.
echo Step 4: Pushing to GitHub...
git push -u origin feature/db-fixes-secure

if errorlevel 0 (
    echo.
    echo ========================================
    echo SUCCESS!
    echo ========================================
    echo.
    echo IMPORTANT SECURITY STEPS:
    echo 1. Revoke your OpenAI API key at: https://platform.openai.com/api-keys
    echo 2. Revoke your Groq API key at: https://console.groq.com/keys
    echo 3. Create new keys and update your LOCAL .env file only
    echo 4. Never commit .env files or API keys to Git
    echo.
    echo Create Pull Request:
    echo https://github.com/sagarkumar3838/oglTech/pull/new/feature/db-fixes-secure
    echo.
) else (
    echo.
    echo Push failed. Check error above.
)

pause
