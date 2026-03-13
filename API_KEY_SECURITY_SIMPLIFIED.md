# 🔒 API Key Security - Simplified Guide

## Your Current Situation

You mentioned using **free API keys** for OpenAI. Here's what you need to know:

---

## 🎯 PRIORITY LEVELS

### 🔴 CRITICAL - Protect Immediately

**1. Supabase Service Role Key**
```
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Why Critical:**
- Full admin access to your database
- Can read/write/delete ALL data
- Bypasses all security rules (RLS)
- If exposed, attacker can destroy your entire database

**Action Required:**
1. Go to: https://supabase.com/dashboard/project/ksjgsgebjnpwyycnptom/settings/api
2. Click "Reset service_role key"
3. Update your `.env` file locally
4. Update Render.com environment variables

---

### 🟡 MEDIUM - Monitor Usage

**2. OpenAI API Key (Free Tier)**
```
OPENAI_API_KEY=sk-proj-bsm9y80q...
```

**Why Medium Priority:**
- Free tier has limited credits ($5-$18 typically)
- Once credits are used, key stops working
- Worst case: Someone uses up your free credits
- No financial risk beyond free credits

**Action:**
- Check usage: https://platform.openai.com/usage
- Set hard limit: https://platform.openai.com/account/limits
  - Set to $5 or $10 to prevent any charges
- If you see unusual usage, rotate the key

**3. Groq API Key (Free Tier)**
```
GROQ_API_KEY=gsk_jRrQmKvMT5pSoTYj58tp...
```

**Why Medium Priority:**
- Free tier with rate limits
- No billing attached
- Worst case: Rate limit exhausted

**Action:**
- Monitor usage: https://console.groq.com/usage
- Rotate if you see suspicious activity

**4. DeepSeek API Key**
```
DEEPSEEK_API_KEY=sk-3671732db37f4c77...
```

**Why Medium Priority:**
- Very cheap ($0.14 per 1M tokens)
- Low financial risk
- But still should be protected

**Action:**
- Check billing: https://platform.deepseek.com/usage
- Set spending alerts if available

**5. AssemblyAI API Key**
```
ASSEMBLYAI_API_KEY=b89fc23a649842fd...
```

**Why Medium Priority:**
- Free tier available
- Limited transcription hours
- Low financial risk

**Action:**
- Check usage: https://www.assemblyai.com/dashboard

---

### 🟢 LOW RISK - Already Public

**6. Firebase API Key**
```
VITE_FIREBASE_API_KEY=AIzaSyAi_Qp0ec8GMYupt4q17L6y4VbZvFnjp_o
```

**Why Low Risk:**
- Designed to be public (exposed in frontend)
- Protected by domain restrictions
- Not a secret key

**Action:**
- Add authorized domains in Firebase Console
- Enable App Check for extra security

**7. Supabase Anon Key**
```
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Why Low Risk:**
- Designed to be public (exposed in frontend)
- Protected by Row Level Security (RLS)
- Limited permissions

**Action:**
- Ensure RLS is enabled on all tables
- Never expose service_role key

---

## ✅ MINIMUM ACTIONS REQUIRED

Since you're using free tiers, here's the bare minimum:

### 1. Protect Supabase Service Role Key (5 minutes)
```bash
# This is the ONLY critical one
1. Reset it in Supabase Dashboard
2. Update your local .env
3. Update Render.com environment variables
```

### 2. Set OpenAI Spending Limit (2 minutes)
```bash
# Prevent any surprise charges
1. Go to: https://platform.openai.com/account/limits
2. Set "Hard limit" to $5 or $10
3. Enable email alerts
```

### 3. Verify .gitignore (1 minute)
```bash
# Make sure .env files aren't tracked
git ls-files | grep ".env"

# Should only show .env.example files, not .env
```

---

## 🛡️ BEST PRACTICES (For Future)

### 1. Keep .env Files Local
```
✅ GOOD: .env files only on your computer
❌ BAD: Committing .env to git
❌ BAD: Sharing .env in screenshots/videos
```

### 2. Use Environment Variables in Production
```
✅ Render.com: Use Environment Variables tab
✅ Vercel: Use Environment Variables in settings
✅ Netlify: Use Environment Variables in site settings
```

### 3. Separate Dev/Prod Keys
```env
# Development .env (local)
OPENAI_API_KEY=sk-proj-dev-key-here

# Production (Render.com)
OPENAI_API_KEY=sk-proj-prod-key-here
```

---

## 📊 RISK ASSESSMENT

| Key | Risk Level | Max Loss | Action |
|-----|-----------|----------|--------|
| Supabase Service Role | 🔴 Critical | Entire database | Reset NOW |
| OpenAI (Free) | 🟡 Medium | $5-$18 | Set limit |
| Groq (Free) | 🟢 Low | $0 | Monitor |
| DeepSeek | 🟡 Medium | ~$1-5 | Monitor |
| AssemblyAI (Free) | 🟢 Low | $0 | Monitor |
| Firebase API | 🟢 Low | $0 | Already public |
| Supabase Anon | 🟢 Low | $0 | Already public |

---

## 🎯 YOUR ACTION PLAN (10 minutes total)

### Step 1: Reset Supabase Service Role Key (5 min)
```
1. Visit: https://supabase.com/dashboard/project/ksjgsgebjnpwyycnptom/settings/api
2. Scroll to "service_role" section
3. Click "Reset" button
4. Copy new key
5. Update .env file locally
6. Update Render.com environment variables
7. Redeploy your API
```

### Step 2: Set OpenAI Spending Limit (2 min)
```
1. Visit: https://platform.openai.com/account/limits
2. Set "Hard limit": $10
3. Set "Soft limit": $8
4. Enable email alerts
5. Save changes
```

### Step 3: Verify Git Ignore (1 min)
```powershell
# Run this command
git ls-files | Select-String ".env"

# Should NOT show:
# .env
# client/.env

# Should ONLY show:
# .env.example
# client/.env.example
```

### Step 4: Check Current Usage (2 min)
```
OpenAI: https://platform.openai.com/usage
Groq: https://console.groq.com/usage
DeepSeek: https://platform.deepseek.com/usage
AssemblyAI: https://www.assemblyai.com/dashboard
```

---

## 💡 WHEN TO WORRY

**Rotate keys immediately if:**
- You see usage you didn't make
- You shared your screen during development
- You posted code snippets with keys online
- Your computer was compromised
- You're moving from free to paid tier

**You're probably fine if:**
- .env files are in .gitignore ✅
- You haven't shared your screen ✅
- Keys are only on your local machine ✅
- Using free tiers with no billing ✅

---

## 🔍 QUICK SECURITY CHECK

Run these commands to verify your setup:

```powershell
# 1. Check if .env is tracked by git (should be empty)
git ls-files | Select-String "\.env$"

# 2. Check if .env is in .gitignore (should show matches)
Get-Content .gitignore | Select-String "\.env"

# 3. Check if .env exists locally (should show files)
Get-ChildItem -Recurse -Filter ".env" -File
```

**Expected Results:**
- Command 1: No output (good!)
- Command 2: Shows `.env` entries (good!)
- Command 3: Shows `.env` files in your folders (good!)

---

## 📞 SUMMARY

**For Free Tier Users:**
1. ✅ Your .env files are NOT in git (verified)
2. 🔴 Reset Supabase service_role key (critical)
3. 🟡 Set OpenAI spending limit (recommended)
4. 🟢 Monitor usage occasionally (optional)

**You're mostly safe!** The main risk is the Supabase service_role key. Everything else is low risk since you're on free tiers.

**Total time needed: 10 minutes**
**Priority: Reset Supabase key first, then set OpenAI limit**
