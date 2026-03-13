# 🔐 Reset Supabase Service Role Key - Step by Step

## Why This Matters
The service_role key gives **FULL ADMIN ACCESS** to your database. It bypasses all security rules and can read/write/delete everything.

---

## 📋 STEP-BY-STEP GUIDE

### Step 1: Open Supabase Dashboard (1 minute)

1. Open your browser
2. Go to: https://supabase.com/dashboard/project/ksjgsgebjnpwyycnptom/settings/api
3. Log in if needed

**Direct Link:** https://supabase.com/dashboard/project/ksjgsgebjnpwyycnptom/settings/api

---

### Step 2: Find the Service Role Key Section (30 seconds)

On the API Settings page, you'll see several sections:

- ✅ Project URL (safe - already public)
- ✅ anon public (safe - already public)
- 🔴 **service_role** ← This is what we need to reset

Scroll down to the **"service_role"** section.

---

### Step 3: Reset the Key (30 seconds)

1. In the **service_role** section, look for a button that says:
   - "Reset" or
   - "Regenerate" or
   - "Revoke and create new"

2. Click that button

3. Confirm the action (it will ask "Are you sure?")

4. **IMPORTANT:** Copy the NEW key immediately
   - It will look like: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ey...`
   - Save it somewhere temporarily (notepad)

---

### Step 4: Update Your Local .env File (1 minute)

1. Open your `.env` file in the project root
2. Find this line:
   ```env
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

3. Replace the old key with the NEW key you just copied:
   ```env
   SUPABASE_SERVICE_ROLE_KEY=<paste_new_key_here>
   ```

4. Save the file

---

### Step 5: Update Render.com Environment Variables (2 minutes)

Your API server on Render.com also uses this key.

1. Go to: https://dashboard.render.com
2. Find your service (probably named something like "skilleval-api")
3. Click on it
4. Go to the **"Environment"** tab (left sidebar)
5. Find `SUPABASE_SERVICE_ROLE_KEY`
6. Click "Edit" or the pencil icon
7. Paste the NEW key
8. Click "Save Changes"

**IMPORTANT:** Render will automatically redeploy your service with the new key.

---

### Step 6: Test Everything Still Works (2 minutes)

After Render finishes redeploying (takes 2-3 minutes):

1. Open your app: https://skillevaluate.web.app
2. Try logging in
3. Try viewing questions
4. Try uploading a CSV (if you have admin access)

If everything works, you're done! ✅

---

## 🔍 VERIFICATION CHECKLIST

- [ ] Opened Supabase Dashboard
- [ ] Found service_role section
- [ ] Clicked "Reset" button
- [ ] Copied NEW key
- [ ] Updated local `.env` file
- [ ] Updated Render.com environment variables
- [ ] Waited for Render to redeploy
- [ ] Tested app still works

---

## ⚠️ TROUBLESHOOTING

### "I can't find the Reset button"

Look for these alternative names:
- "Regenerate"
- "Revoke"
- "Create new key"
- Three dots menu (⋮) → "Reset"

### "My app stopped working after reset"

Check these:
1. Did you update BOTH `.env` AND Render.com?
2. Did Render finish redeploying? (check deployment logs)
3. Did you copy the ENTIRE key? (should be very long)

### "Render is still using the old key"

1. Go to Render dashboard
2. Click your service
3. Go to "Events" tab
4. You should see "Deploy triggered by config change"
5. Wait for it to say "Deploy live"

---

## 📝 WHAT HAPPENS AFTER RESET

1. **Old key stops working immediately** - Any scripts using it will fail
2. **New key is active** - Use this in all your services
3. **Your app continues working** - Once you update the keys
4. **Database is safe** - Old key can't be used anymore

---

## 🎯 QUICK REFERENCE

**Supabase Dashboard:**
https://supabase.com/dashboard/project/ksjgsgebjnpwyycnptom/settings/api

**Render Dashboard:**
https://dashboard.render.com

**Files to Update:**
- `.env` (project root)
- Render.com → Environment Variables

**Time Required:** 5-7 minutes total

---

## ✅ AFTER YOU'RE DONE

Once completed, you can:
1. Delete the old key from any notes
2. Continue development as normal
3. Sleep better knowing your database is secure 😊

The new key is now the only way to access your database with admin privileges.
