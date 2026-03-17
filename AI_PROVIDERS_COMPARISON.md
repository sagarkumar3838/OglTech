# 🤖 AI Providers Comparison

## Quick Recommendation

**Use Gemini** - It's free, unlimited, and works great!

---

## Detailed Comparison

| Feature | Gemini (Google) | OpenAI |
|---------|-----------------|--------|
| **Cost** | 🆓 FREE | 💰 Paid ($0.50-$1 per 100 questions) |
| **Rate Limits** | ✅ None | ⚠️ Yes (tier-based) |
| **Quality** | ⭐⭐⭐⭐⭐ Excellent | ⭐⭐⭐⭐⭐ Excellent |
| **Speed** | ⚡ Fast | ⚡ Fast |
| **Setup Time** | 2 minutes | 5 minutes + billing |
| **API Key** | Free, instant | Requires credit card |
| **Best For** | Everyone! | Enterprise with budget |

---

## Setup Instructions

### Gemini (Recommended)

1. Visit: https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy key (starts with `AIza...`)
4. Add to `.env`:
   ```
   GEMINI_API_KEY=AIzaSy...
   AI_PROVIDER=gemini
   ```

### OpenAI

1. Visit: https://platform.openai.com/api-keys
2. Create account + add billing
3. Create API key (starts with `sk-...`)
4. Add to `.env`:
   ```
   OPENAI_API_KEY=sk-...
   AI_PROVIDER=openai
   ```

---

## Usage Examples

Both providers use the same commands:

```bash
# Generate 20 questions
npm run questions:generate javascript intermediate 20

# Generate 50 questions with topics
npm run questions:generate python beginner 50 variables loops functions

# Generate 100 questions
npm run questions:generate react advanced 100
```

---

## Cost Analysis

### Scenario: Building Question Bank (1000 questions)

**With Gemini:**
- Cost: $0
- Time: ~30 minutes
- Rate limits: None

**With OpenAI:**
- Cost: $5-$10
- Time: ~30 minutes
- Rate limits: May hit limits

### Scenario: Maintaining Platform (100 questions/month)

**With Gemini:**
- Monthly cost: $0
- Annual cost: $0
- Total savings: $60-$120/year

**With OpenAI:**
- Monthly cost: $0.50-$1
- Annual cost: $6-$12
- Total savings: $0

---

## Quality Comparison

Both providers generate high-quality questions with:
- ✅ Accurate technical content
- ✅ Clear explanations
- ✅ Multiple choice options
- ✅ Learning resources
- ✅ Proper formatting

**Winner:** Tie - Both are excellent!

---

## Rate Limiting

### Gemini
- No rate limits
- Generate unlimited questions
- No waiting between requests

### OpenAI
- Free tier: 3 requests/minute
- Paid tier: 60-3500 requests/minute
- May need to wait between batches

**Winner:** Gemini - No limits!

---

## Fallback Strategy

Configure both for maximum reliability:

```env
# .env
GEMINI_API_KEY=AIzaSy...
OPENAI_API_KEY=sk-...
AI_PROVIDER=gemini
```

The system will:
1. Try Gemini first (free)
2. Fallback to OpenAI if Gemini fails
3. Best of both worlds!

---

## When to Use Each

### Use Gemini When:
- ✅ You want free generation
- ✅ You need unlimited questions
- ✅ You're building a question bank
- ✅ You don't want rate limits
- ✅ You're on a budget

### Use OpenAI When:
- You already have OpenAI credits
- You need specific GPT-4 features
- Your company requires OpenAI
- You have enterprise support

---

## Migration Guide

### Switching from OpenAI to Gemini

1. Get Gemini API key
2. Update `.env`:
   ```
   GEMINI_API_KEY=AIzaSy...
   AI_PROVIDER=gemini
   ```
3. Done! Same commands work

### Using Both

Keep both keys in `.env`:
```
GEMINI_API_KEY=AIzaSy...
OPENAI_API_KEY=sk-...
AI_PROVIDER=gemini
```

System uses Gemini first, OpenAI as backup.

---

## Troubleshooting

### Gemini Issues
- **"Invalid API key"** → Check key starts with `AIza`
- **"Quota exceeded"** → Rare, wait 1 minute
- **"Network error"** → Check internet connection

### OpenAI Issues
- **"Rate limit"** → Wait or upgrade tier
- **"Insufficient quota"** → Add billing credits
- **"Invalid key"** → Check key starts with `sk-`

---

## Conclusion

**Recommendation: Use Gemini**

Why?
- 🆓 Completely free
- ⚡ No rate limits
- ⭐ Same quality as OpenAI
- 🚀 Easy setup

Save money and generate unlimited questions!

---

## Quick Start

```bash
# 1. Get Gemini key (FREE)
# Visit: https://makersuite.google.com/app/apikey

# 2. Add to .env
echo "GEMINI_API_KEY=AIzaSy..." >> .env
echo "AI_PROVIDER=gemini" >> .env

# 3. Generate questions
npm run questions:generate javascript beginner 10

# Done! FREE forever!
```
