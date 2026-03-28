# CRI Calculation Breakdown - Complete Data Flow

## 📊 **Data Sources (Your Existing Tables)**

The CRI system uses data from these existing tables in your database:

### 1. `user_progress` Table
```sql
-- This table contains user's answers to practice questions
SELECT 
    user_id,           -- Which user answered
    question_id,       -- Which question was answered  
    is_correct,        -- Whether the answer was correct (TRUE/FALSE)
    created_at         -- When the question was answered
FROM user_progress;
```

### 2. `practice_questions` Table  
```sql
-- This table contains the questions and their skill categories
SELECT 
    id,                -- Question ID
    skill_name,        -- Which skill this question tests (e.g., 'javascript', 'react')
    level,             -- Difficulty level ('easy', 'medium', 'hard')
    question_text,     -- The actual question
    correct_answer     -- The correct answer
FROM practice_questions;
```

### 3. `career_skill_requirements` Table (Optional)
```sql
-- This table links careers to required skills
SELECT 
    career_id,         -- Which career path
    skill_name         -- Which skills are needed for this career
FROM career_skill_requirements;
```

## 🧮 **CRI Calculation Process**

### **STEP 1: Data Collection**
The system joins your existing tables to get user performance data:

```sql
-- This is what happens inside the calculate_user_cri() function
WITH user_performance AS (
    SELECT 
        pq.skill_name,                                    -- Which skill (javascript, react, etc.)
        COUNT(*) as total_questions,                      -- How many questions attempted
        SUM(CASE WHEN up.is_correct THEN 1 ELSE 0 END) as correct_answers,  -- How many correct
        AVG(CASE WHEN up.is_correct THEN 1.0 ELSE 0.0 END) * 100 as accuracy_percentage  -- Accuracy %
    FROM user_progress up
    JOIN practice_questions pq ON up.question_id = pq.id
    WHERE up.user_id = 'your-user-id'
    GROUP BY pq.skill_name
)
```

**Example Result:**
```
skill_name    | total_questions | correct_answers | accuracy_percentage
------------- | --------------- | --------------- | ------------------
javascript    | 20              | 16              | 80.0
react         | 15              | 12              | 80.0
html          | 10              | 9               | 90.0
css           | 8               | 6               | 75.0
```

### **STEP 2: Dimension Mapping**
The system maps your skills to CRI dimensions using this logic:

```sql
-- Each skill contributes to multiple dimensions
-- This is currently simplified - all skills contribute equally to all dimensions
-- YOU CAN CUSTOMIZE THIS MAPPING!

FOR each dimension (Problem Solving, Applied Execution, Communication, etc.)
    -- Calculate dimension score based on ALL user's skill performance
    dimension_raw_score = AVG(all_skill_accuracy_percentages)
    dimension_weighted_score = dimension_raw_score × dimension_weight
```

**Example Calculation:**
```
User's overall accuracy across all skills: (80 + 80 + 90 + 75) / 4 = 81.25%

Dimension Scores:
- Problem Solving (25% weight):    81.25 × 0.25 = 20.31 points
- Applied Execution (20% weight):  81.25 × 0.20 = 16.25 points  
- Communication (20% weight):      81.25 × 0.20 = 16.25 points
- Learning Agility (15% weight):   81.25 × 0.15 = 12.19 points
- Attention to Detail (10% weight): 81.25 × 0.10 = 8.13 points
- AI Collaboration (10% weight):   81.25 × 0.10 = 8.13 points
```

### **STEP 3: Three-Formula Pipeline**

#### **Formula 1: Raw CRI**
```sql
Raw CRI = Sum of all weighted dimension scores
Raw CRI = 20.31 + 16.25 + 16.25 + 12.19 + 8.13 + 8.13 = 81.26
```

#### **Formula 2: Balanced CRI** 
```sql
-- This adjusts for skill balance (from your flowchart)
Balance Factor = 0.15  -- You can change this
Balanced CRI = Raw CRI × (0.85 + Balance Factor)
Balanced CRI = 81.26 × (0.85 + 0.15) = 81.26 × 1.0 = 81.26
```

#### **Formula 3: Final CRI**
```sql
-- This adjusts for confidence based on question volume
Total Questions Attempted = 53  -- From example above
Confidence = MIN(100, (53 / 50) * 100) = 100%  -- 50 questions = full confidence

Final CRI = Balanced CRI × (0.9 + 0.1 × (Confidence / 100))
Final CRI = 81.26 × (0.9 + 0.1 × 1.0) = 81.26 × 1.0 = 81.26
```

## 🎯 **Where the "Magic" Happens**

### **Current Limitation: Simplified Skill-to-Dimension Mapping**

Right now, the system uses a **simplified approach** where:
- All skills contribute equally to all dimensions
- Your overall accuracy across all skills becomes your score for each dimension

### **What You Can Customize:**

#### **1. Skill-to-Dimension Mapping**
You can create specific mappings like:

```sql
-- Example: Map specific skills to specific dimensions
CASE 
    WHEN pq.skill_name IN ('javascript', 'python', 'java') THEN 
        -- Programming skills contribute more to Problem Solving
        CASE dimension_record.dimension_name
            WHEN 'Problem Solving' THEN accuracy_percentage * 1.2  -- 20% bonus
            WHEN 'Applied Execution' THEN accuracy_percentage * 1.1 -- 10% bonus
            ELSE accuracy_percentage
        END
    WHEN pq.skill_name IN ('html', 'css', 'design') THEN
        -- Design skills contribute more to Attention to Detail
        CASE dimension_record.dimension_name
            WHEN 'Attention to Detail' THEN accuracy_percentage * 1.3
            ELSE accuracy_percentage * 0.9  -- Slight penalty for other dimensions
        END
END
```

#### **2. Question Difficulty Weighting**
```sql
-- Weight questions by difficulty level
CASE pq.level
    WHEN 'hard' THEN 
        CASE WHEN up.is_correct THEN 1.5 ELSE 0 END  -- Hard questions worth more
    WHEN 'medium' THEN 
        CASE WHEN up.is_correct THEN 1.2 ELSE 0 END
    WHEN 'easy' THEN 
        CASE WHEN up.is_correct THEN 1.0 ELSE 0 END
END
```

## 🔧 **How to See Your Current Data**

Run these queries to see what data the CRI system is working with:

```sql
-- 1. See your user's question performance
SELECT 
    pq.skill_name,
    pq.level,
    COUNT(*) as questions_attempted,
    SUM(CASE WHEN up.is_correct THEN 1 ELSE 0 END) as correct_answers,
    ROUND(AVG(CASE WHEN up.is_correct THEN 1.0 ELSE 0.0 END) * 100, 2) as accuracy_percent
FROM user_progress up
JOIN practice_questions pq ON up.question_id = pq.id
WHERE up.user_id = 'your-user-id'  -- Replace with actual user ID
GROUP BY pq.skill_name, pq.level
ORDER BY pq.skill_name, pq.level;

-- 2. See current CRI dimensions and weights
SELECT * FROM cri_config ORDER BY weight DESC;

-- 3. Test the CRI calculation
SELECT * FROM calculate_user_cri('your-user-id');
```

## 🎨 **Customization Examples**

### **Example 1: Skill-Specific Dimension Mapping**
```sql
-- In the calculate_user_cri function, replace the simple accuracy calculation with:
WITH skill_dimension_mapping AS (
    SELECT 
        pq.skill_name,
        CASE 
            -- Programming skills excel in Problem Solving
            WHEN pq.skill_name IN ('javascript', 'python', 'java', 'cpp', 'csharp') 
                 AND dimension_record.dimension_name = 'Problem Solving' 
            THEN accuracy_percentage * 1.3
            
            -- Frontend skills excel in Applied Execution  
            WHEN pq.skill_name IN ('html', 'css', 'react', 'vue', 'angular')
                 AND dimension_record.dimension_name = 'Applied Execution'
            THEN accuracy_percentage * 1.2
            
            -- Communication skills from documentation/writing related questions
            WHEN pq.skill_name IN ('git', 'devtools') 
                 AND dimension_record.dimension_name = 'Communication'
            THEN accuracy_percentage * 1.1
            
            ELSE accuracy_percentage
        END as adjusted_score
    FROM user_performance
)
```

### **Example 2: Career-Specific Weighting**
```sql
-- Adjust dimension weights based on target career
CASE 
    WHEN p_career_id = 'frontend-developer-id' THEN
        CASE dimension_record.dimension_name
            WHEN 'Applied Execution' THEN dimension_record.weight * 1.5  -- More important for frontend
            WHEN 'Attention to Detail' THEN dimension_record.weight * 1.3
            ELSE dimension_record.weight
        END
    WHEN p_career_id = 'backend-developer-id' THEN
        CASE dimension_record.dimension_name
            WHEN 'Problem Solving' THEN dimension_record.weight * 1.4  -- More important for backend
            ELSE dimension_record.weight
        END
END
```

## 🚀 **Next Steps to Improve CRI Accuracy**

1. **Create Skill-Dimension Mapping Table**
2. **Add Question Difficulty Weighting**  
3. **Implement Career-Specific Calculations**
4. **Add Time-Based Performance Tracking**
5. **Include Question Complexity Scoring**

The current system gives you a solid foundation that works with your existing data, and you can enhance it step by step to make it more sophisticated and accurate for your specific use case!