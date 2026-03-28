# AI-Powered Coding Evaluation System

## Complete Implementation Guide

### Example Question: "Reverse an array [4,56,78,2,1]"

## 🎯 **Editor Choice: Monaco Editor + Judge0**

**Why this combination:**
- **Monaco Editor**: Professional VS Code experience for coding
- **Judge0**: Secure code execution with 60+ languages
- **AI Integration**: Perfect for automated evaluation
- **Scalable**: Handles thousands of users simultaneously

---

## 📊 **Database Schema for AI Evaluation**

```sql
-- Enhanced coding problems table with AI evaluation
CREATE TABLE coding_problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
    skill_name VARCHAR(100) NOT NULL, -- JavaScript, Python, Java, etc.
    programming_language VARCHAR(50) NOT NULL,
    
    -- Question data
    input_data JSONB NOT NULL, -- [4,56,78,2,1]
    expected_output JSONB NOT NULL, -- [1,2,78,56,4]
    starter_code TEXT,
    solution_approaches JSONB, -- Multiple valid approaches
    
    -- AI Evaluation criteria
    evaluation_criteria JSONB NOT NULL,
    max_score INTEGER DEFAULT 100,
    time_limit INTEGER DEFAULT 300, -- 5 minutes
    
    -- Skill mapping
    skill_weight DECIMAL(3,2) DEFAULT 1.0,
    career_relevance JSONB, -- Which careers this applies to
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- AI evaluation results table
CREATE TABLE ai_code_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES code_submissions(id),
    user_id UUID REFERENCES auth.users(id),
    problem_id UUID REFERENCES coding_problems(id),
    
    -- Code analysis
    code_quality_score INTEGER, -- 0-100
    algorithm_efficiency_score INTEGER, -- 0-100
    correctness_score INTEGER, -- 0-100
    best_practices_score INTEGER, -- 0-100
    
    -- AI feedback
    ai_feedback TEXT,
    approach_analysis TEXT,
    improvement_suggestions TEXT,
    code_complexity_analysis TEXT,
    
    -- Scoring breakdown
    total_score INTEGER,
    execution_time INTEGER,
    memory_usage INTEGER,
    
    -- AI model info
    ai_model_used VARCHAR(50),
    evaluation_timestamp TIMESTAMP DEFAULT NOW()
);

-- User skill progress tracking
CREATE TABLE user_skill_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    skill_name VARCHAR(100) NOT NULL,
    
    -- Progress metrics
    problems_attempted INTEGER DEFAULT 0,
    problems_solved INTEGER DEFAULT 0,
    average_score DECIMAL(5,2) DEFAULT 0,
    best_score INTEGER DEFAULT 0,
    
    -- Skill level assessment
    current_level VARCHAR(20) DEFAULT 'beginner',
    skill_points INTEGER DEFAULT 0,
    
    -- Time tracking
    total_time_spent INTEGER DEFAULT 0, -- seconds
    last_activity TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(user_id, skill_name)
);

-- CRI calculation components
CREATE TABLE cri_calculations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    
    -- Skill-based CRI
    skill_cri JSONB, -- {"JavaScript": 85, "Python": 92, "React": 78}
    skill_cri_average DECIMAL(5,2),
    
    -- Career-based CRI
    career_cri JSONB, -- {"Frontend Developer": 88, "Full Stack": 82}
    career_cri_average DECIMAL(5,2),
    
    -- Final CRI
    final_cri DECIMAL(5,2),
    cri_grade VARCHAR(2), -- A+, A, B+, B, C+, C, D, F
    
    -- Calculation metadata
    calculation_date TIMESTAMP DEFAULT NOW(),
    factors_considered JSONB,
    
    UNIQUE(user_id)
);
```

---

## 🤖 **AI Evaluation Service Implementation**

```typescript
// client/src/services/aiCodeEvaluationService.ts
import { supabase } from '@/lib/supabase';

interface CodeEvaluationCriteria {
  correctness: number;        // 40% - Does it work?
  codeQuality: number;       // 25% - Clean, readable code?
  efficiency: number;        // 20% - Time/space complexity?
  bestPractices: number;     // 15% - Follows conventions?
}

interface AIEvaluationResult {
  totalScore: number;
  breakdown: CodeEvaluationCriteria;
  feedback: string;
  approachAnalysis: string;
  improvements: string[];
  complexity: string;
  isCorrect: boolean;
}

export class AICodeEvaluationService {
  private openaiApiKey = process.env.VITE_OPENAI_API_KEY;

  async evaluateCode(
    code: string,
    problem: CodingProblem,
    executionResult: any
  ): Promise<AIEvaluationResult> {
    
    const evaluationPrompt = this.buildEvaluationPrompt(code, problem, executionResult);
    
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: 'You are an expert code reviewer and programming instructor. Evaluate code submissions with detailed feedback.'
            },
            {
              role: 'user',
              content: evaluationPrompt
            }
          ],
          temperature: 0.3,
          max_tokens: 1500
        })
      });

      const aiResponse = await response.json();
      return this.parseAIResponse(aiResponse.choices[0].message.content);
      
    } catch (error) {
      console.error('AI evaluation error:', error);
      return this.fallbackEvaluation(executionResult);
    }
  }

  private buildEvaluationPrompt(
    code: string, 
    problem: CodingProblem, 
    executionResult: any
  ): string {
    return `
CODING PROBLEM EVALUATION

**Problem**: ${problem.title}
**Description**: ${problem.description}
**Input**: ${JSON.stringify(problem.input_data)}
**Expected Output**: ${JSON.stringify(problem.expected_output)}
**Language**: ${problem.programming_language}

**User's Code**:
\`\`\`${problem.programming_language}
${code}
\`\`\`

**Execution Results**:
- Status: ${executionResult.status}
- Output: ${executionResult.output}
- Execution Time: ${executionResult.time}ms
- Memory Used: ${executionResult.memory}KB

**Evaluation Criteria** (Score 0-100 for each):
1. **Correctness (40%)**: Does the code produce the correct output?
2. **Code Quality (25%)**: Is the code clean, readable, and well-structured?
3. **Efficiency (20%)**: What's the time/space complexity? Is it optimal?
4. **Best Practices (15%)**: Does it follow language conventions and best practices?

**Required Response Format** (JSON):
{
  "correctness": 85,
  "codeQuality": 78,
  "efficiency": 92,
  "bestPractices": 88,
  "totalScore": 85,
  "feedback": "Your solution correctly reverses the array using the built-in reverse() method...",
  "approachAnalysis": "You used the built-in reverse() method which is efficient and clean...",
  "improvements": ["Consider handling edge cases like empty arrays", "Add input validation"],
  "complexity": "Time: O(n), Space: O(1)",
  "isCorrect": true
}

Provide detailed, constructive feedback that helps the user improve their coding skills.
`;
  }

  private parseAIResponse(response: string): AIEvaluationResult {
    try {
      const parsed = JSON.parse(response);
      return {
        totalScore: parsed.totalScore,
        breakdown: {
          correctness: parsed.correctness,
          codeQuality: parsed.codeQuality,
          efficiency: parsed.efficiency,
          bestPractices: parsed.bestPractices
        },
        feedback: parsed.feedback,
        approachAnalysis: parsed.approachAnalysis,
        improvements: parsed.improvements || [],
        complexity: parsed.complexity,
        isCorrect: parsed.isCorrect
      };
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      return this.fallbackEvaluation({ status: 'error' });
    }
  }

  private fallbackEvaluation(executionResult: any): AIEvaluationResult {
    const isCorrect = executionResult.status === 'success';
    const baseScore = isCorrect ? 70 : 30;
    
    return {
      totalScore: baseScore,
      breakdown: {
        correctness: isCorrect ? 80 : 20,
        codeQuality: 60,
        efficiency: 60,
        bestPractices: 60
      },
      feedback: isCorrect 
        ? 'Your code produces the correct output. Consider reviewing for optimization opportunities.'
        : 'Your code has some issues. Please check the logic and try again.',
      approachAnalysis: 'Unable to perform detailed analysis at this time.',
      improvements: ['Review the problem requirements', 'Test with different inputs'],
      complexity: 'Analysis unavailable',
      isCorrect
    };
  }
}
```

---

## 🎲 **Personalized Question Selection System**

```typescript
// client/src/services/questionSelectionService.ts
export class QuestionSelectionService {
  
  async getPersonalizedQuestions(
    userId: string,
    selectedSkills: string[],
    difficulty: 'easy' | 'medium' | 'hard' = 'medium',
    count: number = 5
  ): Promise<CodingProblem[]> {
    
    // Get user's skill levels and progress
    const userProgress = await this.getUserSkillProgress(userId);
    
    // Get questions based on skills and adaptive difficulty
    const questions = await supabase
      .from('coding_problems')
      .select('*')
      .in('skill_name', selectedSkills)
      .eq('difficulty', this.getAdaptiveDifficulty(userProgress, difficulty))
      .limit(count * 2); // Get more to filter from
    
    if (questions.error) throw questions.error;
    
    // Apply intelligent filtering
    return this.filterAndRankQuestions(questions.data, userProgress, count);
  }

  private async getUserSkillProgress(userId: string) {
    const { data, error } = await supabase
      .from('user_skill_progress')
      .select('*')
      .eq('user_id', userId);
    
    if (error) throw error;
    return data || [];
  }

  private getAdaptiveDifficulty(
    userProgress: any[], 
    requestedDifficulty: string
  ): string {
    // Adaptive difficulty based on user performance
    const avgScore = userProgress.reduce((sum, p) => sum + p.average_score, 0) / userProgress.length;
    
    if (avgScore > 85) return 'hard';
    if (avgScore > 65) return 'medium';
    return 'easy';
  }

  private filterAndRankQuestions(
    questions: CodingProblem[],
    userProgress: any[],
    count: number
  ): CodingProblem[] {
    
    // Score each question based on:
    // 1. User hasn't seen it recently
    // 2. Matches skill level
    // 3. Variety in problem types
    
    const scoredQuestions = questions.map(q => ({
      ...q,
      selectionScore: this.calculateSelectionScore(q, userProgress)
    }));

    // Sort by score and return top questions
    return scoredQuestions
      .sort((a, b) => b.selectionScore - a.selectionScore)
      .slice(0, count);
  }

  private calculateSelectionScore(question: CodingProblem, userProgress: any[]): number {
    let score = 100;
    
    // Reduce score if user attempted recently
    const recentAttempt = userProgress.find(p => 
      p.skill_name === question.skill_name && 
      new Date(p.last_activity) > new Date(Date.now() - 24 * 60 * 60 * 1000)
    );
    
    if (recentAttempt) score -= 30;
    
    // Boost score for skills user is learning
    const skillProgress = userProgress.find(p => p.skill_name === question.skill_name);
    if (skillProgress && skillProgress.current_level === 'learning') {
      score += 20;
    }
    
    return score;
  }
}
```

---

## 📈 **CRI Calculation System**

```typescript
// client/src/services/criCalculationService.ts
export class CRICalculationService {
  
  async calculateUserCRI(userId: string): Promise<CRIResult> {
    // Get all user evaluations and progress
    const [evaluations, skillProgress, userProfile] = await Promise.all([
      this.getUserEvaluations(userId),
      this.getUserSkillProgress(userId),
      this.getUserProfile(userId)
    ]);

    // Calculate skill-based CRI
    const skillCRI = this.calculateSkillBasedCRI(evaluations, skillProgress);
    
    // Calculate career-based CRI
    const careerCRI = this.calculateCareerBasedCRI(skillCRI, userProfile.target_career);
    
    // Calculate final CRI
    const finalCRI = this.calculateFinalCRI(skillCRI, careerCRI);
    
    // Save to database
    await this.saveCRICalculation(userId, {
      skillCRI,
      careerCRI,
      finalCRI
    });
    
    return {
      skillCRI,
      careerCRI,
      finalCRI,
      grade: this.getCRIGrade(finalCRI),
      breakdown: this.getCRIBreakdown(skillCRI, careerCRI)
    };
  }

  private calculateSkillBasedCRI(
    evaluations: any[], 
    skillProgress: any[]
  ): Record<string, number> {
    const skillCRI: Record<string, number> = {};
    
    // Group evaluations by skill
    const skillGroups = this.groupBy(evaluations, 'skill_name');
    
    for (const [skill, evals] of Object.entries(skillGroups)) {
      const scores = evals.map((e: any) => e.total_score);
      const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
      
      // Apply weighting factors
      const consistency = this.calculateConsistency(scores);
      const improvement = this.calculateImprovement(scores);
      const recency = this.calculateRecencyFactor(evals);
      
      skillCRI[skill] = Math.round(
        avgScore * 0.6 +           // 60% average score
        consistency * 0.2 +       // 20% consistency
        improvement * 0.1 +       // 10% improvement trend
        recency * 0.1             // 10% recent performance
      );
    }
    
    return skillCRI;
  }

  private calculateCareerBasedCRI(
    skillCRI: Record<string, number>,
    targetCareer: string
  ): Record<string, number> {
    
    // Career skill requirements mapping
    const careerSkillWeights = {
      'Frontend Developer': {
        'JavaScript': 0.3,
        'React': 0.25,
        'CSS': 0.2,
        'HTML': 0.15,
        'TypeScript': 0.1
      },
      'Backend Developer': {
        'Node.js': 0.25,
        'Python': 0.25,
        'SQL': 0.2,
        'Java': 0.15,
        'Docker': 0.15
      },
      'Full Stack Developer': {
        'JavaScript': 0.2,
        'React': 0.15,
        'Node.js': 0.15,
        'Python': 0.15,
        'SQL': 0.15,
        'CSS': 0.1,
        'Docker': 0.1
      }
    };

    const careerCRI: Record<string, number> = {};
    
    for (const [career, weights] of Object.entries(careerSkillWeights)) {
      let weightedScore = 0;
      let totalWeight = 0;
      
      for (const [skill, weight] of Object.entries(weights)) {
        if (skillCRI[skill]) {
          weightedScore += skillCRI[skill] * weight;
          totalWeight += weight;
        }
      }
      
      careerCRI[career] = totalWeight > 0 ? Math.round(weightedScore / totalWeight) : 0;
    }
    
    return careerCRI;
  }

  private calculateFinalCRI(
    skillCRI: Record<string, number>,
    careerCRI: Record<string, number>
  ): number {
    
    const skillAvg = Object.values(skillCRI).reduce((a, b) => a + b, 0) / Object.values(skillCRI).length;
    const careerAvg = Object.values(careerCRI).reduce((a, b) => a + b, 0) / Object.values(careerCRI).length;
    
    // Weighted combination: 60% skill-based, 40% career-based
    return Math.round(skillAvg * 0.6 + careerAvg * 0.4);
  }

  private getCRIGrade(cri: number): string {
    if (cri >= 95) return 'A+';
    if (cri >= 90) return 'A';
    if (cri >= 85) return 'B+';
    if (cri >= 80) return 'B';
    if (cri >= 75) return 'C+';
    if (cri >= 70) return 'C';
    if (cri >= 60) return 'D';
    return 'F';
  }

  // Helper methods
  private groupBy(array: any[], key: string) {
    return array.reduce((groups, item) => {
      const group = item[key];
      groups[group] = groups[group] || [];
      groups[group].push(item);
      return groups;
    }, {});
  }

  private calculateConsistency(scores: number[]): number {
    const mean = scores.reduce((a, b) => a + b) / scores.length;
    const variance = scores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / scores.length;
    const stdDev = Math.sqrt(variance);
    return Math.max(0, 100 - stdDev); // Lower std dev = higher consistency
  }

  private calculateImprovement(scores: number[]): number {
    if (scores.length < 2) return 50;
    const firstHalf = scores.slice(0, Math.floor(scores.length / 2));
    const secondHalf = scores.slice(Math.floor(scores.length / 2));
    const firstAvg = firstHalf.reduce((a, b) => a + b) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b) / secondHalf.length;
    return Math.min(100, Math.max(0, 50 + (secondAvg - firstAvg)));
  }

  private calculateRecencyFactor(evaluations: any[]): number {
    const recent = evaluations.filter(e => 
      new Date(e.evaluation_timestamp) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    );
    if (recent.length === 0) return 50;
    return recent.reduce((sum, e) => sum + e.total_score, 0) / recent.length;
  }
}
```

---

## 🎯 **Complete User Flow**

### 1. **User Selects Skills**
```typescript
// User chooses: JavaScript, React, Node.js
const selectedSkills = ['JavaScript', 'React', 'Node.js'];
```

### 2. **System Generates Personalized Questions**
```typescript
const questions = await questionSelectionService.getPersonalizedQuestions(
  userId, 
  selectedSkills, 
  'medium', 
  5
);
```

### 3. **User Codes Solution**
```typescript
// Monaco Editor provides coding interface
// User writes: 
const reverseArray = (arr) => arr.reverse();
```

### 4. **Code Execution (Judge0)**
```typescript
const executionResult = await judge0Service.execute(code, 'javascript', testCases);
```

### 5. **AI Evaluation**
```typescript
const aiEvaluation = await aiEvaluationService.evaluateCode(
  code, 
  problem, 
  executionResult
);
```

### 6. **CRI Calculation**
```typescript
const criResult = await criCalculationService.calculateUserCRI(userId);
```

---

## 📊 **Sample Database Records**

### Question Storage:
```json
{
  "id": "uuid-123",
  "title": "Reverse Array",
  "description": "Write a function to reverse the array [4,56,78,2,1]",
  "skill_name": "JavaScript",
  "input_data": [4, 56, 78, 2, 1],
  "expected_output": [1, 2, 78, 56, 4],
  "evaluation_criteria": {
    "correctness_weight": 0.4,
    "quality_weight": 0.25,
    "efficiency_weight": 0.2,
    "practices_weight": 0.15
  }
}
```

### AI Evaluation Result:
```json
{
  "total_score": 88,
  "correctness_score": 95,
  "code_quality_score": 85,
  "efficiency_score": 90,
  "best_practices_score": 80,
  "ai_feedback": "Excellent use of built-in reverse() method. Code is clean and efficient.",
  "improvements": ["Add input validation", "Consider edge cases"]
}
```

### CRI Calculation:
```json
{
  "skill_cri": {
    "JavaScript": 88,
    "React": 82,
    "Node.js": 79
  },
  "career_cri": {
    "Frontend Developer": 85,
    "Full Stack Developer": 83
  },
  "final_cri": 84,
  "cri_grade": "B+"
}
```

---

## 🚀 **Implementation Summary**

**Editor Choice**: **Monaco Editor + Judge0** ✅
- Professional coding experience
- Secure code execution
- AI-friendly evaluation
- Scalable architecture

**Key Features**:
- ✅ AI-powered code evaluation
- ✅ Personalized question selection
- ✅ Dual CRI calculation (Skills + Career)
- ✅ Real-time feedback
- ✅ Progress tracking
- ✅ Adaptive difficulty

**Cost**: ~€27/month for Judge0 + OpenAI API costs
**Scalability**: Handles thousands of concurrent users
**Security**: Professional-grade sandboxing

This system provides a complete AI-powered coding evaluation platform with personalized learning and comprehensive skill assessment!