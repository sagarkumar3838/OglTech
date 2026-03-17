# 🔧 Fix OpenAI Model Error

## The Problem
```
❌ Error: The model `gpt-4-turbo-preview` does not exist
```

## Why This Happens
OpenAI changed their model names. The old name doesn't work anymore.

---

## ✅ Solution 1: Use Gemini (FREE - Recommended)

### Step 1: Get FREE Gemini API Key
1. Go to: https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy your key (starts with `AIza...`)

### Step 2: Update .env File
Open your `.env` file and add:

```
GEMINI_API_KEY=AIzaSy...paste-your-key-here...
AI_PROVIDER=gemini
```

### Step 3: Test It
```bash
npm run questions:generate javascript beginner 10
```

**Done! Now it's FREE and unlimited!**

---

## ✅ Solution 2: Fix OpenAI (If you want to keep using it)

### Update the Model Name

Open `scripts/ai-question-generator.ts` and change line 115:

**Change from:**
```typescript
model: 'gpt-4-turbo-preview',
```

**Change to:**
```typescript
model: 'gpt-4o-mini',  // Cheaper and faster
// OR
model: 'gpt-4o',       // More powerful but expensive
```

---

## 💰 Cost Comparison

| Provider | Cost | Rate Limits |
|----------|------|-------------|
| Gemini | FREE | None |
| gpt-4o-mini | $0.15 per 100 questions | Yes |
| gpt-4o | $1.50 per 100 questions | Yes |

**Recommendation: Use Gemini!**

---

## 🚀 Quick Fix Commands

### Option A: Switch to Gemini (Recommended)
```bash
# 1. Get key from: https://makersuite.google.com/app/apikey
# 2. Add to .env:
echo GEMINI_API_KEY=AIzaSy...your-key... >> .env
echo AI_PROVIDER=gemini >> .env

# 3. Test
npm run questions:generate javascript beginner 10
```

### Option B: Keep OpenAI
Just update the model name in the script (see above).

---

## ❓ Still Having Issues?

### Check Your .env File
Make sure it has:
```
# For Gemini (FREE)
GEMINI_API_KEY=AIzaSy...
AI_PROVIDER=gemini

# OR for OpenAI (Paid)
OPENAI_API_KEY=sk-...
AI_PROVIDER=openai
```

### Verify API Keys
- Gemini key starts with: `AIza`
- OpenAI key starts with: `sk-`

---

## 📚 More Help

- Gemini setup: `GEMINI_SETUP.md`
- Full guide: `README_QUESTIONS.md`
- Commands: `QUICK_COMMANDS.txt`
