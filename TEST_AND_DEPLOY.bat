@echo off
echo ========================================
echo COMPLETE TEST AND DEPLOYMENT
echo ========================================
echo.

echo IMPORTANT: Before deploying, make sure you:
echo 1. Fixed GCP questions in Supabase (run FIX_GCP_COMPLETE.sql)
echo 2. Tested locally (npm run dev in both client and server)
echo.
set /p continue="Have you done the above? (y/n): "
if /i not "%continue%"=="y" (
    echo.
    echo Please complete the pre-deployment steps first!
    echo See DEPLOY_COMPLETE_NOW.md for details.
    pause
    exit /b 0
)

echo.
echo ========================================
echo STEP 1: BUILDING CLIENT
echo ========================================
cd client
call npm run build
if %errorlevel% neq 0 (
    echo ERROR: Client build failed!
    pause
    exit /b 1
)
echo ✓ Client built successfully!
echo.

echo ========================================
echo STEP 2: BUILDING SERVER
echo ========================================
cd ../server
call npm run build
if %errorlevel% neq 0 (
    echo ERROR: Server build failed!
    pause
    exit /b 1
)
echo ✓ Server built successfully!
echo.

cd ..

echo ========================================
echo STEP 3: DEPLOY TO FIREBASE
echo ========================================
echo.
echo Deploying frontend to Firebase Hosting...
call firebase deploy --only hosting
if %errorlevel% neq 0 (
    echo ERROR: Firebase deployment failed!
    echo Make sure you're logged in: firebase login
    pause
    exit /b 1
)
echo ✓ Frontend deployed successfully!
echo.

echo ========================================
echo DEPLOYMENT COMPLETE!
echo ========================================
echo.
echo ✓ Client: https://mentorai1998.web.app
echo.
echo NEXT STEPS FOR BACKEND:
echo 1. Go to https://render.com
echo 2. Create new Web Service
echo 3. Connect your GitHub repository
echo 4. Configure (see DEPLOY_COMPLETE_NOW.md for details)
echo 5. Add environment variables
echo 6. Deploy!
echo.
echo After backend is deployed:
echo 1. Update client/.env.production with your Render URL
echo 2. Run: cd client ^&^& npm run build
echo 3. Run: firebase deploy --only hosting
echo.
echo See DEPLOY_COMPLETE_NOW.md for complete instructions!
echo.
pause
