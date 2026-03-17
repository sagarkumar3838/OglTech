@echo off
echo ============================================
echo FIX JAVA BEGINNER CSV - Change "Basic" to "Beginner"
echo ============================================
echo.
echo Running fix script...
npx tsx scripts/fix-java-beginner-level.ts
echo.
echo ============================================
echo Now uploading to database...
echo ============================================
npm run upload:upsert questions/java-beginner.csv
echo.
pause
