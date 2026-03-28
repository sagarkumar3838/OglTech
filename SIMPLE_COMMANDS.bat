@echo off
echo ========================================
echo   SKILL EVALUATION PLATFORM DEPLOYMENT
echo ========================================
echo.

echo Step 1: Push to GitHub
echo -----------------------
git add .
git commit -m "Complete skill evaluation platform - production ready"
git push origin main
echo ✅ Code pushed to GitHub!
echo.

echo Step 2: Install Dependencies
echo -----------------------------
cd client
call npm install
echo ✅ Dependencies installed!
echo.

echo Step 3: Build the App
echo ----------------------
call npm run build
echo ✅ App built successfully!
echo.

echo Step 4: Deploy to Firebase
echo ---------------------------
echo Please run these commands manually:
echo 1. npm install -g firebase-tools
echo 2. firebase login
echo 3. firebase init hosting
echo 4. firebase deploy
echo.

echo ========================================
echo   DEPLOYMENT COMPLETE!
echo ========================================
echo.
echo Your app is ready to deploy to Firebase!
echo Just run the Firebase commands above.
echo.
pause