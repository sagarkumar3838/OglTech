# Complete CSV Upload Guide for Coding Questions

## 🎯 How to Upload Coding Questions via Admin Dashboard

### Step 1: Access the CSV Import Manager
1. **Go to Admin Dashboard** → **CSV Import** tab (you're already there!)
2. **Click "Upload CSV"** tab in the CSV Import Manager

### Step 2: Prepare Your CSV File

#### Required CSV Format for Coding Questions:
Use the file `coding-questions-template.csv` as your template.

#### Required Columns:
- `question_title` - Title of the coding problem
- `problem_statement` - Full description of the problem
- `skill_name` - Programming skill (e.g., "JavaScript", "Python", "React")
- `difficulty_level` - Must be: "easy", "medium", or "hard"
- `programming_language` - Language for the code (e.g., "javascript", "python")
- `correct_solution` - Working solution code

#### Optional but Recommended Columns:
- `starter_code` - Template code for users to start with
- `example_input_1`, `example_output_1`, `example_explanation_1` - First example
- `example_input_2`, `example_output_2`, `example_explanation_2` - Second example
- `test_case_1_input`, `test_case_1_output` - Test case 1
- `test_case_2_input`, `test_case_2_output` - Test case 2
- `test_case_3_input`, `test_case_3_output` - Test case 3
- `topics` - Comma-separated topics (e.g., "arrays,hash-table,two-pointers")
- `time_complexity` - Big O notation (e.g., "O(n)")
- `space_complexity` - Space complexity (e.g., "O(1)")
- `constraints` - Problem constraints
- `hints` - Helpful hints for solving

### Step 3: Upload Process

1. **Click "Choose File"** in the upload area
2. **Select your CSV file** (must be .csv extension)
3. **Wait for upload** - you'll see a success message with import results
4. **Check for errors** - any formatting issues will be shown

### Step 4: Review Questions

1. **Go to "Review" tab** - see all pending questions
2. **Review each question**:
   - Check quality score (1-5 stars)
   - Verify starter code, solution, and test cases
   - Click "View" to see full details
3. **Approve or Reject**:
   - Individual: Click "Approve" or "Reject" on each question
   - Bulk: Select multiple questions and use bulk actions

### Step 5: Process to Main Database

1. **Go to "Process" tab** - see approved questions ready to process
2. **Click "Process All"** - moves questions to main coding questions bank
3. **Questions are now live** - available for users to solve

## 📝 CSV Format Example

```csv
question_title,problem_statement,skill_name,difficulty_level,programming_language,starter_code,correct_solution
"Two Sum","Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.","JavaScript","easy","javascript","function twoSum(nums, target) {\n    // Write your solution here\n    return [];\n}","function twoSum(nums, target) {\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (map.has(complement)) {\n            return [map.get(complement), i];\n        }\n        map.set(nums[i], i);\n    }\n    return [];\n}"
```

## ⚠️ Important CSV Rules

### 1. Difficulty Levels (Case Sensitive)
- ✅ "easy", "medium", "hard"
- ❌ "Easy", "EASY", "beginner", "intermediate", "advanced"

### 2. Programming Languages
- Use lowercase: "javascript", "python", "java", "cpp", "csharp"
- Must match supported languages in your system

### 3. Code Formatting
- **Multi-line code**: Use `\n` for line breaks
- **Quotes in code**: Escape with `\"`
- **Commas in code**: Wrap entire field in quotes

### 4. CSV Structure
- **Headers**: First row must contain column names
- **Quotes**: Wrap fields containing commas, quotes, or newlines in double quotes
- **Encoding**: Save as UTF-8

## 🚀 Quick Start: Add Your First Question

1. **Copy the template**: Use `coding-questions-template.csv`
2. **Edit in Excel/Google Sheets**: Add your questions
3. **Save as CSV**: Make sure it's .csv format
4. **Upload**: Use the admin dashboard upload feature
5. **Review & Approve**: Check quality and approve
6. **Process**: Move to main database

## 🔧 Troubleshooting

### Common Upload Errors:
- **"Invalid difficulty level"**: Use only "easy", "medium", "hard"
- **"Missing required fields"**: Ensure all required columns have values
- **"CSV parsing error"**: Check for unescaped quotes or malformed CSV

### Quality Score Factors:
- ✅ Has starter code (+1 point)
- ✅ Has correct solution (+1 point)  
- ✅ Has test cases (+1 point)
- ✅ Has examples (+1 point)
- ✅ Complete problem statement (+1 point)

## 📊 Workflow Summary

```
CSV File → Upload → Review → Approve → Process → Live Questions
```

1. **Upload**: CSV imported to staging table
2. **Review**: Manual quality check and approval
3. **Process**: Approved questions moved to main database
4. **Live**: Questions available for coding challenges

## 💡 Pro Tips

1. **Start Small**: Upload 5-10 questions first to test the process
2. **Use Templates**: Copy from `coding-questions-template.csv`
3. **Quality First**: Better to have fewer high-quality questions
4. **Test Solutions**: Make sure your correct_solution actually works
5. **Consistent Naming**: Use consistent skill_name values

Your CSV import system is now ready to use! The 403 errors are resolved and you can start uploading coding questions immediately.