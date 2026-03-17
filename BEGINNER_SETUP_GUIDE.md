# 🎯 Beginner Setup Guide - Question Generator

## What You Need to Do (5 Minutes)

Follow these simple steps to start generating questions for FREE!

---

## Step 1: Get Your FREE API Key

1. **Open this link in your browser:**
   ```
   https://makersuite.google.com/app/apikey
   ```

2. **Click the blue button** that says "Create API Key"

3. **Copy the key** - it looks like this:
   ```
   AIzaSyABC123...more-letters-and-numbers...
   ```

---

## Step 2: Add Key to .env File

1. **Find the `.env` file** in your project folder
   - It's in the main folder (same place as package.json)

2. **Open `.env` with Notepad** (or any text editor)

3. **Add these two lines at the bottom:**
   ```
   GEMINI_API_KEY=AIzaSy...paste-your-key-here...
   AI_PROVIDER=gemini
   ```

4. **Save the file** (Ctrl+S)

---

## Step 3: Test It!

1. **Open PowerShell** in your project folder

2. **Run this command:**
   ```bash
   npm run questions:generate javascript beginner 10
   ```

3. **Wait 30 seconds** - You'll see:
   ```
   ✅ Generated 10 questions
   ✅ Uploaded 10 questions to database
   ```

4. **Done!** Your questions are ready!

---

## 🎉 What Just Happened?

- ✅ You got a FREE API key from Google
- ✅ You added it to your project
- ✅ You generated 10 questions automatically
- ✅ Questions were saved to CSV and database
- ✅ All for FREE!

---

## 📝 Generate More Questions

Now you can generate unlimited questions:

```bash
# 20 JavaScript intermediate questions
npm run questions:generate javascript intermediate 20

# 30 Python beginner questions
npm run questions:generate python beginner 30

# 50 React advanced questions
npm run questions:generate react advanced 50
```

**All FREE! No limits!**

---

## ❓ Common Issues

### "Missing API key"
- Check your `.env` file has `GEMINI_API_KEY=...`
- Make sure you saved the file
- Key should start with `AIza`

### "Invalid API key"
- Copy the key again from Google
- Make sure no extra spaces
- Paste the entire key

### "Command not found"
- Make sure you're in the project folder
- Run `npm install` first

---

## 🆘 Need Help?

1. Check `FIX_OPENAI_ERROR.md` for detailed troubleshooting
2. Check `GEMINI_SETUP.md` for more info
3. Check `QUICK_COMMANDS.txt` for command reference

---

## 💡 Pro Tips

1. **Generate in batches:**
   ```bash
   npm run questions:generate javascript beginner 30
   npm run questions:generate javascript intermediate 40
   npm run questions:generate javascript advanced 30
   ```

2. **Add specific topics:**
   ```bash
   npm run questions:generate python beginner 20 variables loops functions
   ```

3. **Check what you have:**
   ```bash
   npm run questions:manage
   # Choose option 1 or 2
   ```

---

## ✨ You're All Set!

You can now generate unlimited questions for FREE!

No more manual CSV editing needed!
