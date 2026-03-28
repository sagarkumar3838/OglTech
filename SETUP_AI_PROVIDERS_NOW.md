# 🔑 AI Provider Setup - Get Your Free API Keys

## **Step 1: Get Free API Keys**

### **1. Claude 3.5 Haiku (Anthropic) - FREE**
- Go to: https://console.anthropic.com/
- Sign up for free account
- Get 25,000 tokens/month free
- Copy your API key

### **2. Gemini 1.5 Flash (Google) - FREE**  
- Go to: https://aistudio.google.com/app/apikey
- Sign in with Google account
- Create new API key
- Get 15 requests/minute free

### **3. Groq - FREE**
- Go to: https://console.groq.com/keys
- Sign up for free account  
- Get 14,400 requests/day free
- Copy your API key

### **4. Ollama - FREE & UNLIMITED Options**

**Option A: Local Installation (Recommended)**
```bash
# Install Ollama locally
curl -fsSL https://ollama.ai/install.sh | sh

# Pull the code evaluation model
ollama pull codellama:7b

# Test it works
ollama run codellama:7b "Hello world"
```

**Option B: Remote API (No Installation Required)**
Choose one of these providers:

1. **Replicate** - Go to: https://replicate.com/account/api-tokens
2. **Together AI** - Go to: https://api.together.xyz/settings/api-keys  
3. **Anyscale** - Go to: https://console.anyscale.com/credentials

Get your API key and use their Ollama-compatible endpoints.

## **Step 2: Add Keys to Your .env File**

Add these to your main `.env` file:

```bash
# AI Provider API Keys
VITE_ANTHROPIC_API_KEY=your_claude_api_key_here
VITE_GOOGLE_AI_API_KEY=your_gemini_api_key_here  
VITE_GROQ_API_KEY=your_groq_api_key_here

# Security Configuration
VITE_REQUEST_SIGNING_KEY=your_secret_signing_key_here
VITE_MAX_REQUESTS_PER_HOUR=1000
VITE_MAX_REQUESTS_PER_MINUTE=50
VITE_ENABLE_IP_BLOCKING=true
VITE_ENABLE_CONTENT_MODERATION=true

# Ollama Configuration
# Option A: Local (FREE & UNLIMITED)
# VITE_OLLAMA_BASE_URL=http://localhost:11434

# Option B: Remote API (No installation required)
VITE_OLLAMA_BASE_URL=https://api.replicate.com/v1
VITE_OLLAMA_API_KEY=your_ollama_api_key_here
VITE_OLLAMA_MODEL=codellama:7b
```

## **Step 3: Install Required Dependencies**

```bash
# Install AI provider SDKs
npm install @anthropic-ai/sdk @google/generative-ai groq-sdk

# Install security dependencies  
npm install crypto-js rate-limiter-flexible helmet express-rate-limit
```

## **Step 4: Test Your Setup**

Run this test in Supabase SQL Editor:

```sql
-- Test the security system
INSERT INTO security_events (event_type, severity, details)
VALUES ('setup_test', 'low', '{"message": "Testing AI provider setup"}');

-- Check if it worked
SELECT * FROM security_events WHERE event_type = 'setup_test';

-- Clean up
DELETE FROM security_events WHERE event_type = 'setup_test';

SELECT 'AI Provider setup ready! ✅' as status;
```

You're now ready to use the secure AI evaluation system!