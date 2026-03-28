# Multi-Question Type System Guide

## 🎯 Overview

Your admin dashboard now supports **three different question types** with dedicated upload interfaces:

1. **MCQ Questions** (Multiple Choice) - Traditional practice questions
2. **Coding Questions** - Programming challenges with code evaluation  
3. **Scenario Questions** - Real-world problem-solving scenarios (Coming Soon)

## 🔄 How It Works

### Enhanced Admin Dashboard
- **Single CSV Import Tab** with **three upload options**
- **Question Type Detection** based on CSV format
- **Separate Processing** for each question type
- **Upload History** tracking with type identification

### Question Type Differentiation

#### 1. MCQ Questions (Blue)
- **Icon**: List icon
- **Target Table**: `practice_questions`
- **Format**: Traditional multiple choice with 4 options
- **Template**: `mcq-questions-template.csv`

#### 2. Coding Questions (Green)  
- **Icon**: Code icon
- **Target Table**: `coding_questions_csv_import` → `coding_questions_bank`
- **Format**: Programming challenges with solutions
- **Template**: `coding-questions-template.csv`

#### 3. Scenario Questions (Purple)
- **Icon**: File-text icon
- **Target Table**: `scenario_questions` (Future)
- **Format**: Real-world problem scenarios
- **Template**: `scenario-questions-template.csv`
- **Status**: Coming Soon

## 📋 CSV Format Requirements

### MCQ Questions Format
```csv
skill,level,type,question,option_a,option_b,option_c,option_d,correct_answer,explanation
HTML,easy,Multiple Choice,What does HTML stand for?,HyperText Markup Language,High Tech Modern Language,Home Tool Markup Language,Hyperlinks and Text Markup Language,HyperText Markup Language,HTML stands for HyperText Markup Language
```

**Required Columns:**
- `skill` - Technology/skill name
- `level` - Difficulty: "easy", "medium", "hard"  
- `question` - The question text
- `option_a`, `option_b`, `option_c`, `option_d` - Four answer options
- `correct_answer` - The correct answer (must match one of the options)
- `explanation` - Explanation of the correct answer

### Coding Questions Format
```csv
question_title,problem_statement,skill_name,difficulty_level,programming_language,starter_code,correct_solution
"Two Sum","Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.","JavaScript","easy","javascript","function twoSum(nums, target) {\n    // Write your solution here\n    return [];\n}","function twoSum(nums, target) {\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (map.has(complement)) {\n            return [map.get(complement), i];\n        }\n        map.set(nums[i], i);\n    }\n    return [];\n}"
```

**Required Columns:**
- `question_title` - Title of the coding problem
- `problem_statement` - Full problem description
- `skill_name` - Programming skill/technology
- `difficulty_level` - "easy", "medium", "hard"
- `programming_language` - Language for the code
- `correct_solution` - Working solution code

### Scenario Questions Format (Future)
```csv
question_title,scenario_description,context,problem_statement,skill_name,difficulty_level,solution_approach,expected_outcome
"E-commerce Cart Bug","You are a frontend developer at an online store","Customer reports cart items disappearing","Identify and fix the cart persistence issue","JavaScript","medium","Investigate localStorage, implement error handling","Cart items persist across navigation"
```

## 🚀 How to Use

### Step 1: Access Enhanced CSV Import
1. Go to **Admin Dashboard**
2. Click **CSV Import** tab
3. You'll see **three upload cards** for different question types

### Step 2: Choose Question Type
- **Blue Card**: MCQ Questions (multiple choice)
- **Green Card**: Coding Questions (programming challenges)  
- **Purple Card**: Scenario Questions (coming soon)

### Step 3: Upload CSV File
1. **Click the appropriate upload button**
2. **Select your CSV file** (must match the format)
3. **Wait for processing** - you'll see success/error results
4. **Check Upload History** tab for details

### Step 4: Verify Upload
- **MCQ Questions**: Check Practice page or Questions tab
- **Coding Questions**: Go to CSV Import → Review → Process workflow
- **Upload History**: See all uploads with type identification

## 🎨 Visual Differences

### Upload Cards
- **MCQ**: Blue theme with list icon
- **Coding**: Green theme with code icon  
- **Scenario**: Purple theme with document icon (disabled)

### Upload History
- **Type badges** with color coding
- **Icons** for easy identification
- **Success/error counts** per upload
- **Timestamp** for each upload

## 🔧 Technical Implementation

### Database Tables
```sql
-- MCQ Questions
practice_questions (skill, level, question, option_a, option_b, option_c, option_d, correct_answer, explanation)

-- Coding Questions  
coding_questions_csv_import → coding_questions_bank (question_title, problem_statement, starter_code, correct_solution, etc.)

-- Scenario Questions (Future)
scenario_questions (question_title, scenario_description, context, problem_statement, solution_approach, etc.)
```

### Processing Flow
1. **File Upload** → Type detection based on user selection
2. **CSV Parsing** → Format validation for selected type
3. **Data Processing** → Insert into appropriate table
4. **Result Display** → Success/error feedback with type identification
5. **History Tracking** → Store upload results with metadata

## 📁 File Templates

### Available Templates
- `mcq-questions-template.csv` - Multiple choice questions
- `coding-questions-template.csv` - Programming challenges
- `scenario-questions-template.csv` - Scenario-based problems (future)

### Download Templates
Templates are available in the admin dashboard under "CSV Templates & Guides" section.

## 🔮 Future Enhancements

### Scenario Questions (Coming Soon)
- **Real-world problem scenarios**
- **Context-based evaluation**
- **Multi-step solution approaches**
- **Time-limited assessments**
- **Resource constraints**

### Additional Features
- **Bulk question management**
- **Question type conversion**
- **Advanced filtering and search**
- **Export functionality**
- **Question analytics by type**

## 🎯 Benefits

### For Admins
- **Clear separation** of question types
- **Appropriate workflows** for each type
- **Better organization** and management
- **Type-specific validation** and error handling

### For Users
- **Diverse question formats** for comprehensive evaluation
- **Appropriate interfaces** for each question type
- **Better learning experience** with varied assessment methods

### For System
- **Scalable architecture** for adding new question types
- **Proper data modeling** for different question formats
- **Flexible processing** workflows
- **Maintainable codebase** with clear separation of concerns

Your enhanced CSV import system is now ready to handle multiple question types with a clear, intuitive interface!