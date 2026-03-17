# 🆓 Gemini AI Setup (FREE - No Rate Limits!)

## Why Gemini?

✅ **Completely FREE** - No credit card required  
✅ **No rate limits** - Generate unlimited questions  
✅ **High quality** - Powered by Google's latest AI  
✅ **Easy setup** - Get API key in 2 minutes  

## Quick Setup

### Step 1: Get Your Free API Key

1. Go to: https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy your key (starts with `AIza...`)

### Step 2: Add to .env File

Open your `.env` file and add:

```
GEMINI_API_KEY=AIzaSy...your-key-here...
AI_PROVIDER=gemini
```

### Step 3: Test It!

```bash
npm run questions:generate javascript beginner 10
```

That's it! You're generating questions for FREE!

---

## Comparison

| Feature | Gemini (FREE) | OpenAI |
|---------|---------------|--------|
| Cost | FREE | $0.50-$1 per 100 questions |
| Rate Limits | None | Yes (tier-based) |
| Quality | Excellent | Excellent |
| Setup | 2 minutes | 5 minutes + billing |

---

## Using Both (Fallback)

You can configure both and the system will use Gemini first, then fallback to OpenAI if needed:

```env
# .env
GEMINI_API_KEY=AIzaSy...
OPENAI_API_KEY=sk-...
AI_PROVIDER=gemini
```

---

## Troubleshooting

### "API key not valid"
- Make sure you copied the entire key
- Check for extra spaces
- Key should start with `AIza`

### "Rate limit exceeded"
- This shouldn't happen with Gemini!
- If it does, wait a minute and try again

### "No questions generated"
- Check your internet connection
- Verify API key is correct
- Try with a smaller count (10-20)

---

## Examples

```bash
# Generate 30 JavaScript questions (FREE!)
npm run questions:generate javascript beginner 30

# Generate 50 Python questions (FREE!)
npm run questions:generate python intermediate 50

# Generate 100 React questions (FREE!)
npm run questions:generate react advanced 100
```

---

## Cost Savings

With Gemini:
- 100 questions = $0 (vs $0.50-$1 with OpenAI)
- 1000 questions = $0 (vs $5-$10 with OpenAI)
- Unlimited questions = $0 (vs $$$ with OpenAI)

**Save money while building your question bank!**
