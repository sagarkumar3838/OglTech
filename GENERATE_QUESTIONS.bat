@echo off
echo ========================================
echo    AI QUESTION GENERATOR
echo ========================================
echo.

:menu
echo Choose an option:
echo.
echo 1. Generate JavaScript questions
echo 2. Generate Python questions
echo 3. Generate React questions
echo 4. Generate custom skill questions
echo 5. Open question manager
echo 6. Upload CSV files
echo 7. Exit
echo.

set /p choice="Enter your choice (1-7): "

if "%choice%"=="1" goto javascript
if "%choice%"=="2" goto python
if "%choice%"=="3" goto react
if "%choice%"=="4" goto custom
if "%choice%"=="5" goto manager
if "%choice%"=="6" goto upload
if "%choice%"=="7" goto end

echo Invalid choice!
goto menu

:javascript
echo.
echo JavaScript Question Generator
echo.
set /p level="Level (beginner/intermediate/advanced): "
set /p count="Number of questions (1-100): "
set /p topics="Topics (optional, space-separated): "

if "%topics%"=="" (
    npm run questions:generate javascript %level% %count%
) else (
    npm run questions:generate javascript %level% %count% %topics%
)

echo.
pause
goto menu

:python
echo.
echo Python Question Generator
echo.
set /p level="Level (beginner/intermediate/advanced): "
set /p count="Number of questions (1-100): "
set /p topics="Topics (optional, space-separated): "

if "%topics%"=="" (
    npm run questions:generate python %level% %count%
) else (
    npm run questions:generate python %level% %count% %topics%
)

echo.
pause
goto menu

:react
echo.
echo React Question Generator
echo.
set /p level="Level (beginner/intermediate/advanced): "
set /p count="Number of questions (1-100): "
set /p topics="Topics (optional, space-separated): "

if "%topics%"=="" (
    npm run questions:generate react %level% %count%
) else (
    npm run questions:generate react %level% %count% %topics%
)

echo.
pause
goto menu

:custom
echo.
echo Custom Skill Question Generator
echo.
set /p skill="Skill name: "
set /p level="Level (beginner/intermediate/advanced): "
set /p count="Number of questions (1-100): "
set /p topics="Topics (optional, space-separated): "

if "%topics%"=="" (
    npm run questions:generate %skill% %level% %count%
) else (
    npm run questions:generate %skill% %level% %count% %topics%
)

echo.
pause
goto menu

:manager
echo.
echo Opening Question Manager...
echo.
npm run questions:manage
goto menu

:upload
echo.
echo Uploading all CSV files...
echo.
npm run upload:all-csv
echo.
pause
goto menu

:end
echo.
echo Goodbye!
exit
