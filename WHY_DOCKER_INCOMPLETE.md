# Why Docker Shows as INCOMPLETE

## 🔍 The Problem

Your database has **TWO separate entries** for Docker:

1. **docker** (lowercase) - 125 beginner questions
2. **Docker** (capitalized) - 220 questions (0 beginner, 106 intermediate, 114 advanced)

SQL treats these as **different skills** because it's case-sensitive!

## 📊 Current State

```
docker (lowercase):
  - Beginner: 125
  - Intermediate: 0
  - Advanced: 0
  - Total: 125
  - Status: INCOMPLETE (missing intermediate & advanced)

Docker (capitalized):
  - Beginner: 0
  - Intermediate: 106
  - Advanced: 114
  - Total: 220
  - Status: NEEDS MORE (missing beginner)
```

## ✅ The Solution

Merge them into one skill with consistent capitalization:

```
Docker (standardized):
  - Beginner: 125
  - Intermediate: 106
  - Advanced: 114
  - Total: 345
  - Status: COMPLETE ✅
```

## 🚀 How to Fix

### Option 1: Fix Just Docker
Run this in Supabase SQL Editor:
```
FIX_DOCKER_CASE_MERGE.sql
```

### Option 2: Fix ALL Skills (Recommended)
Run this to standardize all skill names:
```
FIX_ALL_SKILL_NAMES_CASE.sql
```

This will:
- Merge "docker" → "Docker"
- Merge "react" → "React"
- Merge "python" → "Python"
- And all other skills with case issues

## 🎯 Why This Happened

When you uploaded `docker-beginner.csv`, the CSV had:
```csv
skill,level,question_text,...
docker,beginner,...
```

But your existing questions had:
```csv
skill,level,question_text,...
Docker,intermediate,...
```

The upload script preserved the exact case from the CSV file.

## 🛡️ Prevention

Going forward, always use consistent capitalization in your CSV files:
- ✅ Docker, React, Python (Title Case)
- ❌ docker, react, python (lowercase)

## 📝 After Running the Fix

Your dashboard will show:
```
Docker: 345 questions ✅ COMPLETE
  - Beginner: 125
  - Intermediate: 106
  - Advanced: 114
```

---

**Quick Fix**: Run `FIX_ALL_SKILL_NAMES_CASE.sql` to fix everything at once!
