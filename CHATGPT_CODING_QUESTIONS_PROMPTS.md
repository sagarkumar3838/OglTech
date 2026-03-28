# 🤖 ChatGPT Prompts for Coding Questions

## 🎯 **MAIN PROMPT FOR CODING QUESTIONS**

Copy and paste this prompt into ChatGPT to generate coding questions:

---

```
I need you to generate coding questions for my skill evaluation platform. Please create a CSV file with coding questions following this EXACT format:

**CSV Headers (MUST be exactly these):**
question_title,question_description,problem_statement,skill_name,difficulty_level,programming_language,starter_code,correct_solution,example_input_1,example_output_1,example_explanation_1,example_input_2,example_output_2,example_explanation_2,test_case_1_input,test_case_1_output,test_case_2_input,test_case_2_output,test_case_3_input,test_case_3_output,topics,time_complexity,space_complexity,constraints,hints

**Requirements:**
- skill_name: JavaScript (exactly this spelling)
- difficulty_level: easy, medium, or hard (lowercase)
- programming_language: javascript (lowercase)
- Generate 10 questions for JavaScript Easy level
- Each question should have complete starter code and correct solution
- Include at least 2 examples and 3 test cases per question
- Topics should be comma-separated (e.g., "arrays,hash-table,two-pointers")
- Make questions practical and interview-style

**Example Row:**
"Two Sum","Find two numbers in array that add up to target","Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution.","JavaScript","easy","javascript","function twoSum(nums, target) {\n    // Write your solution here\n    return [];\n}","function twoSum(nums, target) {\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (map.has(complement)) {\n            return [map.get(complement), i];\n        }\n        map.set(nums[i], i);\n    }\n    return [];\n}","[2,7,11,15], 9","[0,1]","nums[0] + nums[1] = 2 + 7 = 9","[3,2,4], 6","[1,2]","nums[1] + nums[2] = 2 + 4 = 6","[2,7,11,15], 9","[0,1]","[3,2,4], 6","[1,2]","[3,3], 6","[0,1]","arrays,hash-table,two-pointers","O(n)","O(n)","2 <= nums.length <= 10^4","Use a hash map to store complements"

Please generate 10 JavaScript Easy questions in this exact CSV format. Make sure each question is unique and covers different programming concepts like arrays, strings, loops, conditionals, etc.
```

---

## 🔄 **VARIATIONS FOR DIFFERENT SKILLS**

### **For Python Questions:**
Replace these lines in the main prompt:
```
- skill_name: Python (exactly this spelling)
- programming_language: python (lowercase)
- Generate 10 questions for Python Easy level
```

### **For Java Questions:**
Replace these lines in the main prompt:
```
- skill_name: Java (exactly this spelling)
- programming_language: java (lowercase)
- Generate 10 questions for Java Easy level
```

### **For Different Difficulty Levels:**
Replace `Easy` with `Medium` or `Hard` and adjust:
```
- difficulty_level: medium (or hard)
- Generate 10 questions for JavaScript Medium level
```

---

## 📝 **SPECIFIC PROMPTS FOR DIFFERENT TOPICS**

### **Array Problems:**
```
Focus on array manipulation problems like:
- Finding elements in arrays
- Array sorting and searching
- Two-pointer techniques
- Sliding window problems
- Array transformations
```

### **String Problems:**
```
Focus on string manipulation problems like:
- String reversal and palindromes
- String matching and searching
- Character frequency counting
- String parsing and validation
- Regular expressions
```

### **Data Structure Problems:**
```
Focus on basic data structures like:
- Stack and queue operations
- Linked list manipulation
- Hash table usage
- Tree traversal basics
- Graph fundamentals
```

---

## 🎯 **COMPLETE EXAMPLE PROMPT FOR JAVASCRIPT MEDIUM**

```
I need you to generate 10 JavaScript Medium difficulty coding questions for my skill evaluation platform. Please create a CSV file with these EXACT headers:

question_title,question_description,problem_statement,skill_name,difficulty_level,programming_language,starter_code,correct_solution,example_input_1,example_output_1,example_explanation_1,example_input_2,example_output_2,example_explanation_2,test_case_1_input,test_case_1_output,test_case_2_input,test_case_2_output,test_case_3_input,test_case_3_output,topics,time_complexity,space_complexity,constraints,hints

Requirements:
- skill_name: JavaScript
- difficulty_level: medium
- programming_language: javascript
- Include complete starter code and correct solution for each question
- Focus on intermediate concepts like recursion, dynamic programming basics, tree/graph traversal
- Each question should have 2 examples and 3 test cases
- Make questions more challenging than basic array/string manipulation
- Include time/space complexity analysis
- Topics should be comma-separated

Generate 10 unique medium-level JavaScript questions covering topics like:
- Binary trees and traversal
- Recursion and backtracking
- Dynamic programming basics
- Graph algorithms (BFS/DFS)
- Advanced array/string problems
- Sorting and searching algorithms
```

---

## 📋 **HOW TO USE THE GENERATED CSV**

### **Step 1: Get CSV from ChatGPT**
1. Copy one of the prompts above
2. Paste into ChatGPT
3. ChatGPT will generate a CSV with 10 questions
4. Copy the CSV content

### **Step 2: Save as CSV File**
1. Create a new file: `javascript-easy.csv`
2. Paste the CSV content
3. Save the file

### **Step 3: Upload to Your System**
1. Go to your Admin Dashboard
2. Click "CSV Import" tab
3. Upload the CSV file
4. Review and approve questions
5. Process them to main database

---

## 🚀 **BATCH GENERATION STRATEGY**

### **For Complete Coverage:**
Generate questions in this order:

1. **JavaScript Easy** (10 questions)
2. **JavaScript Medium** (10 questions)  
3. **JavaScript Hard** (10 questions)
4. **Python Easy** (10 questions)
5. **Python Medium** (10 questions)
6. **Python Hard** (10 questions)
7. **Java Easy** (10 questions)
8. **Java Medium** (10 questions)
9. **Java Hard** (10 questions)

### **Quality Tips:**
- Generate 5 questions at a time for better quality
- Review each batch before generating the next
- Test a few questions manually to ensure they work
- Adjust prompts based on the quality of generated questions

---

## ✅ **VERIFICATION CHECKLIST**

Before uploading CSV files, verify:
- [ ] Headers match exactly
- [ ] All required fields are filled
- [ ] Difficulty levels are lowercase (easy/medium/hard)
- [ ] Programming language is lowercase
- [ ] Starter code compiles and runs
- [ ] Correct solution actually works
- [ ] Test cases are valid
- [ ] No special characters break CSV format
- [ ] Topics are comma-separated without spaces

---

## 🎯 **SUCCESS METRICS**

After uploading questions, you should see:
- ✅ High quality scores (4-5/5)
- ✅ All questions approved automatically
- ✅ Questions processed to main database
- ✅ Available in coding practice system
- ✅ AI evaluation working properly

This will give you a production-ready coding question bank! 🚀