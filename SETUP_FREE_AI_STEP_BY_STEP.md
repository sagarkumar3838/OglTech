# 🆓 FREE AI Setup - Step by Step Guide

## **Step 1: Get Groq API Key (Primary Provider)**

1. **Go to**: https://console.groq.com/keys
2. **Sign up** with your email (no credit card required)
3. **Click "Create API Key"**
4. **Copy the key** (starts with `gsk_`)
5. **Save it** - you'll need it in Step 3

**What you get FREE:**
- ⚡ 14,400 requests per day
- 🔄 Resets every 24 hours
- 🚀 Ultra-fast responses (0.5-2 seconds)

---

## **Step 2: Get Google Gemini API Key (Secondary Provider)**

1. **Go to**: https://aistudio.google.com/app/apikey
2. **Sign in** with your Google account
3. **Click "Create API Key"**
4. **Copy the key** (starts with `AIza`)
5. **Save it** - you'll need it in Step 3

**What you get FREE:**
- 🧠 1,500 requests per day
- 🔄 Resets every 24 hours
- 📝 Excellent for detailed explanations

---

## **Step 3: Add Keys to Your .env File**

Open your main `.env` file and add these lines:

```bash
# FREE AI Providers (No Credit Card Required)
VITE_GROQ_API_KEY=your_groq_key_here
VITE_GOOGLE_AI_API_KEY=your_gemini_key_here

# Provider Configuration
VITE_PRIMARY_PROVIDER=groq
VITE_SECONDARY_PROVIDER=gemini

# Security Settings
VITE_REQUEST_SIGNING_KEY=your_random_secret_key_here
VITE_MAX_REQUESTS_PER_HOUR=1000
VITE_MAX_REQUESTS_PER_MINUTE=50
```

---

## **Step 4: Install Required Dependencies**

Run this command in your terminal:

```bash
npm install groq-sdk @google/generative-ai
```

---

## **Step 5: Test Your Setup**

Create a test file to verify everything works:

```javascript
// test-ai-providers.js
import Groq from 'groq-sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Test Groq
const groq = new Groq({
  apiKey: process.env.VITE_GROQ_API_KEY,
});

// Test Gemini
const genAI = new GoogleGenerativeAI(process.env.VITE_GOOGLE_AI_API_KEY);

async function testProviders() {
  try {
    console.log('Testing Groq...');
    const groqResponse = await groq.chat.completions.create({
      messages: [{ role: 'user', content: 'Hello!' }],
      model: 'llama3-8b-8192',
    });
    console.log('✅ Groq working!', groqResponse.choices[0].message.content);

    console.log('Testing Gemini...');
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const geminiResponse = await model.generateContent('Hello!');
    console.log('✅ Gemini working!', geminiResponse.response.text());

    console.log('🎉 All providers working perfectly!');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testProviders();
```

---

## **Step 6: Update Your AI Service**

Your `secureAIEvaluationService.ts` is already configured! Just make sure your `.env` keys are set correctly.

---

## **🎯 What You Get FREE:**

- **15,900+ evaluations per day** (14,400 + 1,500)
- **Ultra-fast responses** for MCQ scoring
- **Detailed explanations** for learning
- **Zero costs** - no credit card required
- **Perfect for development and production**

---

## **🔧 Troubleshooting:**

**If Groq doesn't work:**
- Check your API key starts with `gsk_`
- Verify you haven't exceeded 14,400 requests today
- Try a different model: `mixtral-8x7b-32768`

**If Gemini doesn't work:**
- Check your API key starts with `AIza`
- Verify you haven't exceeded 1,500 requests today
- Make sure you're using `gemini-1.5-flash` model

---

## **🚀 Ready to Go!**

Once you complete these steps, your skill evaluation platform will have:
- ⚡ Lightning-fast AI evaluation
- 🆓 Completely free operation
- 🔄 Automatic fallbacks
- 📊 15,900+ daily evaluations

**Total setup time: 5 minutes**
**Total cost: $0.00**