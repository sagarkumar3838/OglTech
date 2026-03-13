# 🔒 SECURE YOUR API KEYS - ACTION PLAN

## ✅ GOOD NEWS
Your `.env` files are **NOT tracked by git** - they're properly ignored!

## ⚠️ REMAINING RISKS

Even though your .env files aren't in git, they could still be exposed if:
1. You shared your screen during development
2. You copied code snippets with keys to forums/chat
3. Your local machine is compromised
4. You deployed without using environment variables

---

## 🎯 IMMEDIATE ACTIONS (Priority Order)

### 1. Rotate API Keys (DO THIS FIRST) ⏰ 5 minutes

**Why:** If keys were ever exposed (screenshot, screen share, etc.), they need to be rotated.

#### OpenAI (Most Expensive)
```
1. Visit: https://platform.openai.com/api-keys
2. Find key starting with: sk-proj-bsm9y80q...
3. Click "Revoke" or "Delete"
4. Click "Create new secret key"
5. Copy new key to your LOCAL .env file
6. Set usage limits: https://platform.openai.com/account/limits
   - Recommended: $50/month hard limit
```

#### Groq (Free Tier - Less Critical)
```
1. Visit: https://console.groq.com/keys
2. Delete key: gsk_jRrQmKvMT5pSoTYj58tp...
3. Create new key
4. Update LOCAL .env file
```

#### DeepSeek (Cheap - Medium Priority)
```
1. Visit: https://platform.deepseek.com/api_keys
2. Delete key: sk-3671732db37f4c77...
3. Create new key
4. Update LOCAL .env file
```

#### AssemblyAI
```
1. Visit: https://www.assemblyai.com/dashboard
2. Go to API Keys section
3. Revoke key: b89fc23a649842fd...
4. Generate new key
5. Update LOCAL .env file
```

#### Supabase Service Role Key (CRITICAL)
```
1. Visit: https://supabase.com/dashboard/project/ksjgsgebjnpwyycnptom/settings/api
2. Click "Reset service_role key"
3. Confirm reset
4. Copy new key to LOCAL .env file
5. Update any deployed services using this key
```

---

### 2. Set Up API Key Restrictions ⏰ 10 minutes

#### OpenAI
```bash
# Set spending limits
1. Go to: https://platform.openai.com/account/limits
2. Set "Hard limit": $50/month
3. Set "Soft limit": $40/month
4. Enable email alerts
```

#### Supabase
```sql
-- Verify RLS is enabled on all tables
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND rowsecurity = false;

-- If any tables show rowsecurity = false, enable RLS:
ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;
```

#### Firebase
```
1. Go to: Firebase Console → Authentication → Settings
2. Add authorized domains:
   - skillevaluate.web.app
   - skillevaluate.firebaseapp.com
   - your-custom-domain.com
3. Remove any suspicious domains
```

---

### 3. Secure Your Deployment ⏰ 15 minutes

#### For Render.com (Your API Server)
```
1. Go to: https://dashboard.render.com
2. Select your service
3. Go to "Environment" tab
4. Add these variables (use NEW rotated keys):
   - OPENAI_API_KEY
   - GROQ_API_KEY
   - DEEPSEEK_API_KEY
   - ASSEMBLYAI_API_KEY
   - SUPABASE_SERVICE_ROLE_KEY
   - VITE_SUPABASE_URL
   - VITE_SUPABASE_ANON_KEY
5. Click "Save Changes"
6. Redeploy your service
```

#### For Firebase Hosting (Your Frontend)
```
1. Go to: Firebase Console → Hosting
2. Verify only these environment variables are exposed to frontend:
   - VITE_FIREBASE_API_KEY (safe - public)
   - VITE_FIREBASE_AUTH_DOMAIN (safe - public)
   - VITE_FIREBASE_PROJECT_ID (safe - public)
   - VITE_SUPABASE_URL (safe - public)
   - VITE_SUPABASE_ANON_KEY (safe - public with RLS)
   - VITE_API_URL (safe - public)

⚠️ NEVER expose these to frontend:
   - SUPABASE_SERVICE_ROLE_KEY
   - OPENAI_API_KEY
   - Any other API keys
```

---

### 4. Install Security Tools ⏰ 10 minutes

#### Git Secrets (Prevent Future Leaks)
```powershell
# Install git-secrets
# Download from: https://github.com/awslabs/git-secrets/releases

# After installation, run in your repo:
cd C:\Users\death\Desktop\oglTech
git secrets --install
git secrets --register-aws

# Add custom patterns for your API keys
git secrets --add 'sk-proj-[a-zA-Z0-9\-_]{32,}'  # OpenAI
git secrets --add 'gsk_[a-zA-Z0-9]{32,}'         # Groq
git secrets --add 'sk-[a-f0-9]{32}'              # DeepSeek
git secrets --add 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[a-zA-Z0-9\-_]+\.[a-zA-Z0-9\-_]+' # JWT tokens
```

#### Pre-commit Hook (Automatic Check)
Create `.git/hooks/pre-commit`:
```bash
#!/bin/sh
# Check for potential secrets before committing

if git diff --cached --name-only | grep -E '\.(env|key|pem|p12)$'; then
    echo "❌ ERROR: Attempting to commit sensitive files!"
    echo "Files detected:"
    git diff --cached --name-only | grep -E '\.(env|key|pem|p12)$'
    exit 1
fi

# Check for API key patterns in staged files
if git diff --cached | grep -E '(sk-proj-|gsk_|SUPABASE_SERVICE_ROLE_KEY|eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9)'; then
    echo "❌ ERROR: Potential API key detected in staged changes!"
    echo "Please remove sensitive data before committing."
    exit 1
fi

exit 0
```

---

### 5. Monitor Your Usage ⏰ 5 minutes

#### OpenAI
```
1. Visit: https://platform.openai.com/usage
2. Check for unusual spikes
3. Set up email alerts
```

#### Supabase
```
1. Visit: https://supabase.com/dashboard/project/ksjgsgebjnpwyycnptom/settings/billing
2. Check "Usage" tab
3. Look for unusual database queries or API calls
```

#### Firebase
```
1. Visit: Firebase Console → Usage and billing
2. Check authentication usage
3. Look for unusual patterns
```

---

## 🔐 BEST PRACTICES GOING FORWARD

### 1. Never Hardcode Secrets
```typescript
// ❌ BAD
const apiKey = "sk-proj-abc123...";

// ✅ GOOD
const apiKey = import.meta.env.VITE_API_KEY;
```

### 2. Use Different Keys for Dev/Prod
```env
# Development .env
OPENAI_API_KEY=sk-proj-dev-key-here

# Production (Render.com environment variables)
OPENAI_API_KEY=sk-proj-prod-key-here
```

### 3. Regular Key Rotation
- Rotate API keys every 90 days
- Set calendar reminders
- Document rotation process

### 4. Principle of Least Privilege
- Use `anon` key for frontend (Supabase)
- Use `service_role` key ONLY on backend
- Never expose admin keys to client

---

## 📋 COMPLETION CHECKLIST

### Immediate (Do Now)
- [ ] Rotate OpenAI API key
- [ ] Rotate Groq API key  
- [ ] Rotate DeepSeek API key
- [ ] Rotate AssemblyAI API key
- [ ] Reset Supabase service_role key
- [ ] Update Render.com environment variables
- [ ] Test application with new keys

### This Week
- [ ] Set OpenAI spending limits
- [ ] Enable Supabase RLS on all tables
- [ ] Add Firebase authorized domains
- [ ] Install git-secrets
- [ ] Create pre-commit hook
- [ ] Set up usage monitoring alerts

### Monthly
- [ ] Review API usage patterns
- [ ] Check for unusual activity
- [ ] Audit access logs
- [ ] Review and update security practices

---

## 🆘 IF YOU SUSPECT A BREACH

1. **Immediately revoke ALL API keys**
2. **Check usage dashboards for unusual activity**
3. **Review Supabase database logs**
4. **Change all passwords**
5. **Enable 2FA on all accounts**
6. **Contact support if you see unauthorized charges**

---

## 💡 QUICK REFERENCE

### Safe to Expose (Frontend)
✅ Firebase API Key (with domain restrictions)
✅ Supabase URL
✅ Supabase Anon Key (with RLS enabled)
✅ Public API endpoints

### NEVER Expose (Backend Only)
❌ Supabase Service Role Key
❌ OpenAI API Key
❌ Groq API Key
❌ DeepSeek API Key
❌ AssemblyAI API Key
❌ Any admin/service keys

---

## 📞 SUPPORT LINKS

- **OpenAI Support**: https://help.openai.com/
- **Supabase Support**: https://supabase.com/support
- **Firebase Support**: https://firebase.google.com/support
- **Render Support**: https://render.com/docs/support

**Remember:** Security is not a one-time task. Make it a habit!
