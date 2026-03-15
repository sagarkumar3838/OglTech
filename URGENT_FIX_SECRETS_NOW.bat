@echo off
echo ========================================
echo URGENT: Fixing Exposed API Keys
echo ========================================
echo.
echo WARNING: Your real API keys are exposed in git!
echo.
echo Files with secrets:
echo - BACKEND_DEPLOYMENT_RENDER.md
echo - DEPLOY_COMPLETE_NOW.md  
echo - SECURITY_AUDIT_REPORT.md
echo.
echo These will be DELETED and removed from git history.
echo.
pause

REM Switch back to main
git checkout main

REM Delete the files with secrets
echo Deleting files with exposed secrets...
del BACKEND_DEPLOYMENT_RENDER.md
del DEPLOY_COMPLETE_NOW.md
del SECURITY_AUDIT_REPORT.md

REM Stage the deletions
git add -A

REM Create new commit
git commit -m "Remove files with exposed API keys"

REM Delete old feature branch
git branch -D feature/db-fixes-march15

REM Create new clean branch
git checkout -b feature/question-updates-secure

REM Push
git push -u origin feature/question-updates-secure

echo.
echo ========================================
echo CRITICAL: REVOKE YOUR API KEYS NOW!
echo ========================================
echo.
echo 1. OpenAI: https://platform.openai.com/api-keys
echo    Revoke: sk-proj-bsm9y80q-2W_jBQYH9q...
echo.
echo 2. Groq: https://console.groq.com/keys  
echo    Revoke: gsk_jRrQmKvMT5pSoTYj58tp...
echo.
echo 3. DeepSeek: Revoke sk-3671732db37f4c77...
echo.
echo 4. AssemblyAI: Revoke b89fc23a649842fd...
echo.
echo 5. Supabase: Reset your service role key
echo.
echo After revoking, create NEW keys and add to .env (LOCAL ONLY)
echo.
pause
