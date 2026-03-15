# 📝 Git Workflow Guide for Beginners

> **Purpose**: Learn how to use Git to track your documentation changes  
> **For**: Developers new to Git  
> **Time to read**: 5 minutes

---

## 🎯 What is Git?

Git is like a **time machine for your code**. It:
- Saves snapshots of your work (called "commits")
- Lets you go back to previous versions
- Helps multiple people work together
- Shows who changed what and when

---

## 🚀 Basic Workflow (4 Steps)

### Step 1: Check What Changed

```bash
git status
```

**What it shows**:
- Files you modified (in red)
- Files ready to commit (in green)
- New files Git doesn't know about

**Example output**:
```
Changes not staged for commit:
  modified:   docs/architecture/README.md
  
Untracked files:
  docs/architecture/01-context/system-context.md
```

---

### Step 2: Add Files to Staging

```bash
# Add specific file
git add docs/architecture/README.md

# Add entire folder
git add docs/architecture/

# Add all changed files
git add .
```

**What this does**: Tells Git "I want to save these changes"

**Think of it like**: Putting items in a shopping cart before checkout

---

### Step 3: Commit Your Changes

```bash
git commit -m "Add system context documentation"
```

**What this does**: Saves a snapshot of your changes with a message

**The message should**:
- ✅ Be clear and descriptive
- ✅ Start with a verb (Add, Update, Fix, Remove)
- ✅ Explain WHAT changed, not HOW

**Good examples**:
```bash
git commit -m "Add authentication flow diagram"
git commit -m "Update database schema with new tables"
git commit -m "Fix broken links in API documentation"
git commit -m "Remove outdated deployment instructions"
```

**Bad examples**:
```bash
git commit -m "changes"          # Too vague
git commit -m "asdf"             # Not descriptive
git commit -m "stuff"            # What stuff?
git commit -m "WIP"              # Work in progress - finish first!
```

---

### Step 4: Push to GitHub

```bash
git push origin main
```

**What this does**: Uploads your commits to GitHub so others can see them

**Think of it like**: Publishing your changes online

---

## 🔄 Complete Example Workflow

Let's say you just created the database documentation:

```bash
# 1. Check what changed
git status
# Output: modified: docs/architecture/05-database/schema-overview.md

# 2. Add the file
git add docs/architecture/05-database/

# 3. Commit with a message
git commit -m "Add database schema overview documentation"

# 4. Push to GitHub
git push origin main
```

Done! Your changes are now on GitHub.

---

## 🌿 Working with Branches

### Why Use Branches?

Branches let you work on features without affecting the main code. Think of it like:
- **main branch** = The published book
- **feature branch** = Your draft chapter

### Creating a Branch

```bash
# Create and switch to new branch
git checkout -b add-api-docs

# Now you're on the "add-api-docs" branch
# Any commits you make stay on this branch
```

### Working on Your Branch

```bash
# Make your changes
# ... edit files ...

# Commit as usual
git add docs/architecture/06-api/
git commit -m "Add API endpoint documentation"

# Push your branch
git push origin add-api-docs
```

### Merging Your Branch

After your work is reviewed:

```bash
# Switch back to main
git checkout main

# Pull latest changes
git pull origin main

# Merge your branch
git merge add-api-docs

# Push the merged changes
git push origin main

# Delete the branch (optional)
git branch -d add-api-docs
```

---

## 🚫 What NOT to Commit

### Never Commit These Files:

```
.env                    # API keys and secrets
.env.local              # Local environment variables
.env.production         # Production secrets
node_modules/           # Dependencies (too large)
dist/                   # Build output
build/                  # Build output
.DS_Store               # Mac system files
Thumbs.db               # Windows system files
*.log                   # Log files
```

### Why?

1. **Security**: `.env` files contain API keys that hackers can steal
2. **Size**: `node_modules/` can be 100+ MB
3. **Regenerated**: Build files are created automatically
4. **System-specific**: `.DS_Store` only works on Mac

### How to Prevent This?

Check your `.gitignore` file:

```bash
# View .gitignore
cat .gitignore
```

It should include:
```
# Environment variables
.env
.env.local
.env.*.local

# Dependencies
node_modules/

# Build output
dist/
build/

# System files
.DS_Store
Thumbs.db

# Logs
*.log
```

---

## 🔍 Useful Git Commands

### View Changes

```bash
# See what you changed (before committing)
git diff

# See what you changed in a specific file
git diff docs/architecture/README.md

# See changes that are staged
git diff --staged
```

### View History

```bash
# See commit history (one line per commit)
git log --oneline

# See last 5 commits
git log --oneline -5

# See who changed a file
git blame docs/architecture/README.md
```

### Undo Changes

```bash
# Undo changes to a file (before staging)
git checkout -- docs/architecture/README.md

# Unstage a file (keep changes)
git reset HEAD docs/architecture/README.md

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes) - CAREFUL!
git reset --hard HEAD~1
```

### Update from GitHub

```bash
# Get latest changes from GitHub
git pull origin main

# See what branches exist
git branch -a

# Switch to a different branch
git checkout branch-name
```

---

## 🆘 Common Problems and Solutions

### Problem 1: "I committed to the wrong branch!"

**Solution**:
```bash
# Move the commit to a new branch
git branch new-branch-name
git reset --hard HEAD~1
git checkout new-branch-name
```

### Problem 2: "I need to undo my last commit!"

**Solution**:
```bash
# Undo commit but keep changes
git reset --soft HEAD~1

# Now you can edit and commit again
```

### Problem 3: "Git says there's a merge conflict!"

**Solution**:
```bash
# 1. Open the conflicted file
# 2. Look for these markers:
#    <<<<<<< HEAD
#    Your changes
#    =======
#    Their changes
#    >>>>>>> branch-name
# 3. Edit the file to keep what you want
# 4. Remove the markers
# 5. Add and commit:
git add conflicted-file.md
git commit -m "Resolve merge conflict"
```

### Problem 4: "I accidentally committed a secret!"

**Solution**:
```bash
# 1. Remove the file
git rm --cached .env

# 2. Add to .gitignore
echo ".env" >> .gitignore

# 3. Commit the removal
git add .gitignore
git commit -m "Remove .env from tracking"

# 4. IMPORTANT: Rotate the secret (change API key)
#    The old key is still in Git history!
```

---

## ✅ Best Practices

### 1. Commit Often

```bash
# ✅ Good: Small, focused commits
git commit -m "Add users table documentation"
git commit -m "Add evaluations table documentation"

# ❌ Bad: One huge commit
git commit -m "Add all database documentation"
```

### 2. Write Clear Messages

```bash
# ✅ Good: Clear and specific
git commit -m "Fix broken link to API documentation"

# ❌ Bad: Vague
git commit -m "Fix stuff"
```

### 3. Pull Before You Push

```bash
# Always pull first to get latest changes
git pull origin main

# Then push your changes
git push origin main
```

### 4. Review Before Committing

```bash
# Check what you're about to commit
git status
git diff

# Then commit
git add .
git commit -m "Your message"
```

---

## 📚 Quick Reference Card

```bash
# Check status
git status

# Add files
git add <file>              # Add specific file
git add .                   # Add all files

# Commit
git commit -m "message"     # Commit with message

# Push/Pull
git push origin main        # Upload to GitHub
git pull origin main        # Download from GitHub

# Branches
git branch                  # List branches
git checkout -b <name>      # Create new branch
git checkout <name>         # Switch branch
git merge <name>            # Merge branch

# View
git log --oneline           # See history
git diff                    # See changes

# Undo
git checkout -- <file>      # Undo file changes
git reset HEAD <file>       # Unstage file
```

---

## 🎓 Next Steps

1. **Practice**: Try the basic workflow with a test file
2. **Read**: Check out the [Git Handbook](https://guides.github.com/introduction/git-handbook/)
3. **Experiment**: Create a test branch and play around
4. **Ask**: Don't hesitate to ask for help!

---

**Remember**: Git is a tool to help you, not scare you. Everyone makes mistakes - that's why Git has undo! 🔄
