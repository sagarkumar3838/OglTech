# 🔐 Reset Supabase Service Role Key - DETAILED VISUAL GUIDE

## STEP 1: Open Supabase Dashboard

1. Open your web browser (Chrome, Edge, Firefox, etc.)
2. Copy and paste this URL into the address bar:
   ```
   https://supabase.com/dashboard
   ```
3. Press Enter
4. Log in with your Supabase account if asked

---

## STEP 2: Find Your Project

After logging in, you'll see a list of your projects.

1. Look for a project named something like:
   - "skillevaluate" or
   - "ksjgsgebjnpwyycnptom" or
   - Your project name

2. Click on that project to open it

---

## STEP 3: Navigate to Settings

Once inside your project:

1. Look at the LEFT SIDEBAR (the menu on the left side)
2. Scroll down to the bottom
3. You'll see an icon that looks like a gear ⚙️ or says "Settings"
4. Click on "Settings"

---

## STEP 4: Go to API Settings

After clicking Settings, you'll see a submenu:

1. Look for "API" in the submenu (should be near the top)
2. Click on "API"

**Alternative path if you can't find it:**
- Just paste this URL directly:
  ```
  https://supabase.com/dashboard/project/ksjgsgebjnpwyycnptom/settings/api
  ```

---

## STEP 5: Find the Service Role Key Section

On the API page, you'll see several sections. Scroll down until you see:

### What You're Looking For:

You'll see boxes with titles like:
- ✅ "Project URL" (at the top)
- ✅ "anon public" (has a key that starts with `eyJhbGci...`)
- 🔴 **"service_role"** ← THIS IS WHAT YOU NEED

The **service_role** section will have:
- A title that says "service_role" or "Service Role Key"
- A long key that starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- The key will be hidden with dots like: `eyJh••••••••••••••••••••`

---

## STEP 6: Look for the Reset/Regenerate Option

In the **service_role** section, look for ONE of these:

### Option A: Eye Icon Method
1. Look for an EYE icon (👁️) next to the hidden key
2. Click the eye to reveal the full key
3. Look for a CIRCULAR ARROW icon (🔄) or "Reset" button
4. Click that icon/button

### Option B: Three Dots Menu
1. Look for three dots (⋮) or (•••) in the service_role section
2. Click the three dots
3. A menu will appear with options like:
   - "Copy"
   - "Reveal"
   - **"Reset"** or **"Regenerate"** ← Click this

### Option C: Direct Reset Button
1. Some versions have a button that says "Reset service_role key"
2. Click that button directly

---

## STEP 7: Confirm the Reset

After clicking Reset/Regenerate:

1. A popup will appear asking: **"Are you sure?"**
2. It might say something like:
   - "This will invalidate the old key"
   - "Applications using the old key will stop working"
3. Click **"Confirm"** or **"Yes, reset"** or **"Regenerate"**

---

## STEP 8: Copy the NEW Key

After confirming:

1. The page will show you the NEW service_role key
2. It will be fully visible (not hidden with dots)
3. Look for a COPY button (📋) next to the key
4. Click the copy button

**OR manually copy it:**
1. Click and drag to select the entire key
2. Right-click → Copy
3. Or press Ctrl+C (Windows) / Cmd+C (Mac)

**IMPORTANT:** The key is VERY long (about 200+ characters). Make sure you copy ALL of it!

---

## STEP 9: Save the Key Temporarily

1. Open Notepad (Windows) or TextEdit (Mac)
2. Paste the key (Ctrl+V or Cmd+V)
3. Keep this window open - you'll need it in the next steps

---

## STEP 10: Update Your Local .env File

1. Go back to your project folder: `C:\Users\death\Desktop\oglTech`
2. Find the file named `.env` (in the root folder)
3. Open it with a text editor (Notepad, VS Code, etc.)
4. Find this line:
   ```env
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
5. Delete the OLD key (everything after the `=` sign)
6. Paste the NEW key you copied
7. It should look like:
   ```env
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtzamdzZ2Viam5wd3l5Y25wdG9tIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTAzMzk0MSwiZXhwIjoyMDg0NjA5OTQxfQ.NEW_KEY_HERE
   ```
8. Save the file (Ctrl+S or Cmd+S)

---

## STEP 11: Update Render.com (If You Use It)

If your API is deployed on Render.com:

1. Go to: https://dashboard.render.com
2. Log in
3. Find your service (probably named "skilleval-api" or similar)
4. Click on it
5. Look for "Environment" in the left sidebar
6. Click "Environment"
7. Find `SUPABASE_SERVICE_ROLE_KEY` in the list
8. Click the pencil/edit icon next to it
9. Delete the old value
10. Paste the NEW key
11. Click "Save Changes"
12. Render will automatically redeploy (takes 2-3 minutes)

---

## ✅ YOU'RE DONE!

Wait 2-3 minutes for Render to finish deploying, then test your app.

---

## 🆘 STILL CAN'T FIND IT?

If you still can't find the service_role section, try this:

### Alternative Method: Use Supabase CLI

1. Open PowerShell or Command Prompt
2. Run this command:
   ```bash
   # This will show you where to find it
   echo "Go to: https://supabase.com/dashboard/project/ksjgsgebjnpwyycnptom/settings/api"
   echo "Scroll down to 'service_role' section"
   echo "Look for a key that starts with: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"
   ```

### Or Take a Screenshot

If you're still stuck:
1. Go to: https://supabase.com/dashboard/project/ksjgsgebjnpwyycnptom/settings/api
2. Take a screenshot of the page
3. Look for any section that says "service_role" or "Service Role"
4. That's where the reset button should be

---

## 📸 WHAT IT LOOKS LIKE

The page should have sections that look like this:

```
┌─────────────────────────────────────┐
│ Project URL                         │
│ https://ksjgsgebjnpwyycnptom...    │
│ [Copy]                              │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ anon public                         │
│ eyJhbGci••••••••••••••••••••       │
│ [👁️ Show] [📋 Copy]                │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ service_role                        │  ← THIS ONE!
│ eyJhbGci••••••••••••••••••••       │
│ [👁️ Show] [📋 Copy] [🔄 Reset]    │  ← CLICK RESET
└─────────────────────────────────────┘
```

The Reset button might be:
- A circular arrow icon (🔄)
- Text that says "Reset"
- Inside a three-dots menu (⋮)
- A button that says "Regenerate"

---

## 💡 QUICK TIP

If you see the key but can't find the reset button:
1. Try clicking the three dots (⋮) next to the key
2. Or right-click on the key area
3. Or look for a small icon near the copy button

The reset option is ALWAYS there, it's just sometimes hidden in a menu!
