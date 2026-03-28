@echo off
echo 🚀 Testing Your COMPLETE AI Setup
echo.
echo ✅ Your AI Providers:
echo    1. Groq (Primary) - 14,400 free/day
echo    2. Claude (Premium) - 25,000 tokens/month
echo    3. Gemini (Backup) - 1,500 free/day
echo.
echo 🎯 Starting your skill evaluation platform...
echo.

cd client
npm run dev

echo.
echo 📝 To test AI evaluation:
echo    1. Go to Practice page
echo    2. Select any skill and difficulty
echo    3. Try answering questions
echo    4. Check browser console for AI provider logs
echo.
echo 🔍 Expected console logs:
echo    - "Successfully evaluated with groq"
echo    - "Successfully evaluated with claude-haiku"
echo    - "Successfully evaluated with gemini"
echo.

pause