@echo off
echo ========================================
echo COMPLETE FIX FOR JAVA INTERMEDIATE CSV
echo ========================================
echo.

echo Step 1: Creating backup...
copy questions\java-intermediate.csv questions\java-intermediate.csv.backup
echo ✓ Backup created
echo.

echo Step 2: Fixing CSV formatting issues...
npx tsx scripts/fix-java-intermediate-complete.ts
echo.

echo Step 3: Uploading to database...
npm run upload:upsert questions/java-intermediate.csv
echo.

echo ========================================
echo DONE! Check output above for any errors
echo ========================================
pause
