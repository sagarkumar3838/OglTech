# UPSERT Solution - No More Duplicates!

## Problem Solved ✅

You wanted to:
- Add new questions → **INSERT** them
- Update existing questions → **UPDATE** them  
- **NEVER** create duplicate rows

## Solution: UPSERT Mode

I've created a new upload script that does exactly this!

### How It Works

1. **Reads your CSV file**
2. **Checks which questions already exist** (by skill + level + question_text)
3. **For existing questions**: Updates them with new data
4. **For new questions**: Inserts them
5. **Result**: No duplicates, always up-to-date!

## Usage

### Upload Single File (UPSERT):
```bash
npm run upload:upsert questions/go-intermediate.csv
```

### Upload ALL Files (UPSERT):
```bash
npm run upload:upsert
```

### Or use the batch file:
```bash
UPLOAD_UPSERT.bat
```

Or for specific file:
```bash
UPLOAD_UPSERT.bat questions/go-intermediate.csv
```

## Example Output

```
🚀 CSV Upload Tool (UPSERT Mode)

📄 go-intermediate.csv
   Skill: go | Level: intermediate
   📊 Found 136 questions in CSV
   📋 Found 100 existing questions in database
   ➕ 36 new questions to insert
   🔄 100 existing questions to update
   ✅ Inserted 36 new questions
   🔄 Updated 100 existing questions

📊 SUMMARY
➕ Inserted:  36 new questions
🔄 Updated:   100 existing questions
✨ UPSERT complete! No duplicate rows created.
```

## Benefits

✅ **No more duplicates** - Updates instead of failing  
✅ **Always current** - CSV is source of truth  
✅ **Safe** - Won't lose existing questions  
✅ **Fast** - Batch operations  
✅ **Works for ALL skills** - One solution for everything

## Comparison

### Old Way (INSERT only):
```
❌ 100 uploaded
❌ 36 failed (duplicates)
❌ Need to delete and re-upload
```

### New Way (UPSERT):
```
✅ 36 inserted (new)
✅ 100 updated (existing)
✅ No errors, no duplicates!
```

## For Go Intermediate Specifically

Run this now:
```bash
npm run upload:upsert questions/go-intermediate.csv
```

This will:
- Insert the 36 missing questions
- Update the 100 existing questions with any changes
- Give you exactly 136 questions total

## For ALL Skills

To update all your skills at once:
```bash
npm run upload:upsert
```

This processes every CSV file in the `questions/` folder with UPSERT logic.

## Technical Details

The script:
1. Fetches existing questions for the skill+level
2. Creates a map of question_text → id
3. For each CSV row:
   - If question_text exists → UPDATE by id
   - If question_text is new → INSERT
4. No unique constraint violations!

## Files Created

1. `scripts/upload-csv-upsert.ts` - The UPSERT script
2. `UPLOAD_UPSERT.bat` - Easy batch file
3. `package.json` - Added `upload:upsert` command

## Migration Guide

### From Old Script to New:

**Before:**
```bash
npm run upload:multiple-answers questions/go-intermediate.csv
# Result: 100 uploaded, 36 failed
```

**After:**
```bash
npm run upload:upsert questions/go-intermediate.csv
# Result: 36 inserted, 100 updated
```

## FAQ

**Q: Will this delete my existing questions?**  
A: No! It only updates them with new data from CSV.

**Q: What if I remove a question from CSV?**  
A: It stays in database. UPSERT only adds/updates, never deletes.

**Q: Can I still use the old script?**  
A: Yes! Both scripts work:
- `upload:multiple-answers` - INSERT only (skips duplicates)
- `upload:upsert` - INSERT + UPDATE (no duplicates)

**Q: Which should I use?**  
A: Use `upload:upsert` - it's the complete solution!

## Next Steps

1. Run for Go Intermediate:
   ```bash
   npm run upload:upsert questions/go-intermediate.csv
   ```

2. Verify in Supabase:
   ```sql
   SELECT COUNT(*) FROM practice_questions 
   WHERE skill = 'go' AND level = 'intermediate';
   -- Should show 136
   ```

3. Use for all future uploads!

## Success! 🎉

You now have a permanent solution for adding/updating questions without creating duplicates!
