@echo off
echo ========================================
echo DEPLOYMENT SCRIPT - SKILL EVALUATION PLATFORM
echo ========================================
echo.

echo Step 1: Building Client...
cd client
call npm run build
if %errorlevel% neq 0 (
    echo ERROR: Client build failed!
    pause
    exit /b 1
)
echo Client built successfully!
echo.

echo Step 2: Building Server...
cd ../server
call npm run build
if %errorlevel% neq 0 (
    echo ERROR: Server build failed!
    pause
    exit /b 1
)
echo Server built successfully!
echo.

cd ..

echo ========================================
echo BUILD COMPLETE!
echo ========================================
echo.
echo Next steps:
echo 1. Deploy backend to Render.com (see DEPLOY_COMPLETE_NOW.md)
echo 2. Update client/.env.production with your Render URL
echo 3. Rebuild client: cd client ^&^& npm run build
echo 4. Deploy to Firebase: firebase deploy --only hosting
echo.
echo See DEPLOY_COMPLETE_NOW.md for detailed instructions!
echo.
pause
