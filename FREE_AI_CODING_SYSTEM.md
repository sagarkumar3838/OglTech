# 100% FREE AI Coding Evaluation System

## 🆓 **Complete Free Solution Architecture**

### **Editor Choice: Monaco Editor + Self-Hosted Piston + Free AI**

## 💰 **Cost Breakdown: $0/month**

| Component | Free Solution | Cost |
|-----------|---------------|------|
| **Code Editor** | Monaco Editor | $0 |
| **Code Execution** | Self-hosted Piston | $0 |
| **AI Evaluation** | Ollama (Local LLM) | $0 |
| **Database** | Supabase Free Tier | $0 |
| **Hosting** | Vercel/Netlify Free | $0 |
| **Total** | | **$0/month** |

---

## 🎯 **Free Tech Stack**

### **1. Monaco Editor (Frontend)**
- ✅ **Free**: Open source VS Code editor
- ✅ **Professional**: Full IDE experience
- ✅ **60+ Languages**: All major programming languages

### **2. Self-Hosted Piston (Code Execution)**
- ✅ **Free**: Open source code execution engine
- ✅ **45+ Languages**: Comprehensive language support
- ✅ **Secure**: Docker-based sandboxing
- ✅ **Self-Hosted**: No API costs

### **3. Ollama (Local AI)**
- ✅ **Free**: Run LLMs locally
- ✅ **Powerful**: CodeLlama, Llama2, Mistral models
- ✅ **Private**: No data sent to external APIs
- ✅ **Fast**: Local inference

### **4. Supabase Free Tier**
- ✅ **Free**: 50,000 monthly active users
- ✅ **500MB Database**: Plenty for questions/users
- ✅ **Real-time**: Live updates
- ✅ **Auth**: Built-in authentication

---

## 🚀 **Implementation Guide**

### **Step 1: Set Up Piston (Self-Hosted Code Execution)**

```bash
# Clone Piston repository
git clone https://github.com/engineer-man/piston
cd piston

# Start Piston API
docker-compose up -d api

# Install language runtimes
cd cli && npm i
./index.js ppman install python
./index.js ppman install javascript
./index.js ppman install java
./index.js ppman install cpp

# Test installation
curl -X POST http://localhost:2000/api/v2/execute \
  -H "Content-Type: application/json" \
  -d '{
    "language": "javascript",
    "version": "*",
    "files": [{"content": "console.log(\"Hello World\")"}]
  }'
```

### **Step 2: Set Up Ollama (Local AI)**

```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Pull CodeLlama model (best for code evaluation)
ollama pull codellama:7b

# Test Ollama
curl http://localhost:11434/api/generate -d '{
  "model": "codellama:7b",
  "prompt": "Evaluate this JavaScript code: const arr = [1,2,3]; arr.reverse();"
}'
```

### **Step 3: Free Code Execution Service**

```typescript
// client/src/services/freeCodeExecutionService.ts
export class FreeCodeExecutionService {
  private pistonUrl = 'http://localhost:2000'; // Your self-hosted Piston
  private ollamaUrl = 'http://localhost:11434'; // Your local Ollama

  async executeCode(code: string, language: string, testCases: any[]) {
    try {
      // Execute code using self-hosted Piston
      const response = await fetch(`${this.pistonUrl}/api/v2/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: this.mapLanguage(language),
          version: '*',
          files: [{ content: code }],
          stdin: testCases.map(tc => tc.input).join('\n')
        })
      });

      const result = await response.json();
      
      // Get AI evaluation using local Ollama
      const aiEvaluation = await this.evaluateWithOllama(code, result, language);
      
      return {
        executionResult: result,
        aiEvaluation,
        totalScore: aiEvaluation.totalScore,
        isCorrect: result.run.code === 0
      };
    } catch (error) {
      console.error('Execution error:', error);
      throw error;
    }
  }

  private async evaluateWithOllama(code: string, executionResult: any, language: string) {
    const prompt = this.buildEvaluationPrompt(code, executionResult, language);
    
    try {
      const response = await fetch(`${this.ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'codellama:7b',
          prompt,
          stream: false,
          options: {
            temperature: 0.3,
            top_p: 0.9
          }
        })
      });

      const aiResponse = await response.json();
      return this.parseAIResponse(aiResponse.response);
    } catch (error) {
      console.error('AI evaluation error:', error);
      return this.fallbackEvaluation(executionResult);
    }
  }

  private buildEvaluationPrompt(code: string, executionResult: any, language: string): string {
    return `
You are a code evaluation expert. Analyze this ${language} code and provide a JSON response.

CODE TO EVALUATE:
\`\`\`${language}
${code}
\`\`\`

EXECUTION RESULT:
- Exit Code: ${executionResult.run?.code || 'N/A'}
- Output: ${executionResult.run?.stdout || 'No output'}
- Errors: ${executionResult.run?.stderr || 'No errors'}

EVALUATION CRITERIA (Score 0-100 for each):
1. Correctness: Does the code work as expected?
2. Code Quality: Is it clean, readable, well-structured?
3. Efficiency: Time/space complexity optimization?
4. Best Practices: Follows language conventions?

REQUIRED JSON RESPONSE FORMAT:
{
  "correctness": 85,
  "codeQuality": 78,
  "efficiency": 92,
  "bestPractices": 88,
  "totalScore": 85,
  "feedback": "Your solution is correct and efficient...",
  "improvements": ["Add error handling", "Consider edge cases"],
  "complexity": "Time: O(n), Space: O(1)",
  "isCorrect": true
}

Respond ONLY with valid JSON:`;
  }

  private parseAIResponse(response: string): any {
    try {
      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          totalScore: parsed.totalScore || 70,
          breakdown: {
            correctness: parsed.correctness || 70,
            codeQuality: parsed.codeQuality || 70,
            efficiency: parsed.efficiency || 70,
            bestPractices: parsed.bestPractices || 70
          },
          feedback: parsed.feedback || 'Code evaluation completed.',
          improvements: parsed.improvements || [],
          complexity: parsed.complexity || 'Analysis unavailable',
          isCorrect: parsed.isCorrect || false
        };
      }
    } catch (error) {
      console.error('Failed to parse AI response:', error);
    }
    
    return this.fallbackEvaluation({ run: { code: 0 } });
  }

  private fallbackEvaluation(executionResult: any): any {
    const isCorrect = executionResult.run?.code === 0;
    const baseScore = isCorrect ? 75 : 40;
    
    return {
      totalScore: baseScore,
      breakdown: {
        correctness: isCorrect ? 80 : 30,
        codeQuality: 70,
        efficiency: 70,
        bestPractices: 70
      },
      feedback: isCorrect 
        ? 'Your code executed successfully. Consider reviewing for optimization.'
        : 'Your code has execution issues. Please check the logic.',
      improvements: ['Review problem requirements', 'Test with sample inputs'],
      complexity: 'Analysis unavailable',
      isCorrect
    };
  }

  private mapLanguage(language: string): string {
    const languageMap: Record<string, string> = {
      'javascript': 'javascript',
      'python': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'c',
      'csharp': 'csharp',
      'go': 'go',
      'rust': 'rust',
      'typescript': 'typescript'
    };
    
    return languageMap[language] || 'javascript';
  }
}
```

### **Step 4: Free Question Generation System**

```typescript
// client/src/services/freeQuestionService.ts
export class FreeQuestionService {
  private ollamaUrl = 'http://localhost:11434';

  async generatePersonalizedQuestions(
    skills: string[], 
    difficulty: string, 
    count: number = 5
  ): Promise<any[]> {
    
    const questions = [];
    
    for (const skill of skills) {
      const generatedQuestions = await this.generateQuestionsForSkill(skill, difficulty, count);
      questions.push(...generatedQuestions);
    }
    
    return this.shuffleAndLimit(questions, count);
  }

  private async generateQuestionsForSkill(skill: string, difficulty: string, count: number) {
    const prompt = `
Generate ${count} ${difficulty} level coding problems for ${skill}.

For each problem, provide:
1. Title
2. Description
3. Sample input/output
4. Expected approach

Format as JSON array:
[
  {
    "title": "Reverse Array",
    "description": "Write a function to reverse an array [4,56,78,2,1]",
    "input": [4,56,78,2,1],
    "expectedOutput": [1,2,78,56,4],
    "difficulty": "${difficulty}",
    "skill": "${skill}",
    "hints": ["Use built-in reverse method", "Consider in-place reversal"]
  }
]

Generate practical, real-world problems. Respond with valid JSON only:`;

    try {
      const response = await fetch(`${this.ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'codellama:7b',
          prompt,
          stream: false
        })
      });

      const result = await response.json();
      return this.parseGeneratedQuestions(result.response);
    } catch (error) {
      console.error('Question generation error:', error);
      return this.getFallbackQuestions(skill, difficulty);
    }
  }

  private parseGeneratedQuestions(response: string): any[] {
    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.error('Failed to parse generated questions:', error);
    }
    
    return [];
  }

  private getFallbackQuestions(skill: string, difficulty: string): any[] {
    // Fallback questions for each skill
    const fallbackQuestions = {
      'javascript': [
        {
          title: 'Array Reversal',
          description: 'Write a function to reverse an array [4,56,78,2,1]',
          input: [4,56,78,2,1],
          expectedOutput: [1,2,78,56,4],
          difficulty,
          skill,
          hints: ['Use array.reverse() or manual loop']
        }
      ],
      'python': [
        {
          title: 'List Comprehension',
          description: 'Create a list of squares for numbers 1-10',
          input: 10,
          expectedOutput: [1,4,9,16,25,36,49,64,81,100],
          difficulty,
          skill,
          hints: ['Use list comprehension', 'Range function helpful']
        }
      ]
    };
    
    return fallbackQuestions[skill.toLowerCase()] || [];
  }

  private shuffleAndLimit(questions: any[], limit: number): any[] {
    const shuffled = questions.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, limit);
  }
}
```

### **Step 5: Free CRI Calculation**

```typescript
// client/src/services/freeCRIService.ts
export class FreeCRIService {
  
  async calculateUserCRI(userId: string): Promise<any> {
    // Get user data from Supabase (free tier)
    const [evaluations, skillProgress] = await Promise.all([
      this.getUserEvaluations(userId),
      this.getUserSkillProgress(userId)
    ]);

    // Calculate skill-based CRI
    const skillCRI = this.calculateSkillCRI(evaluations);
    
    // Calculate career-based CRI
    const careerCRI = this.calculateCareerCRI(skillCRI);
    
    // Final CRI calculation
    const finalCRI = Math.round((
      Object.values(skillCRI).reduce((a: number, b: number) => a + b, 0) / Object.values(skillCRI).length * 0.6
    ) + (
      Object.values(careerCRI).reduce((a: number, b: number) => a + b, 0) / Object.values(careerCRI).length * 0.4
    ));

    return {
      skillCRI,
      careerCRI,
      finalCRI,
      grade: this.getCRIGrade(finalCRI),
      breakdown: this.getCRIBreakdown(skillCRI, careerCRI)
    };
  }

  private calculateSkillCRI(evaluations: any[]): Record<string, number> {
    const skillGroups = this.groupBy(evaluations, 'skill_name');
    const skillCRI: Record<string, number> = {};
    
    for (const [skill, evals] of Object.entries(skillGroups)) {
      const scores = (evals as any[]).map(e => e.total_score);
      const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
      
      // Apply improvement factor
      const improvement = this.calculateImprovement(scores);
      const consistency = this.calculateConsistency(scores);
      
      skillCRI[skill] = Math.round(
        avgScore * 0.7 +      // 70% average score
        improvement * 0.2 +   // 20% improvement
        consistency * 0.1     // 10% consistency
      );
    }
    
    return skillCRI;
  }

  private calculateCareerCRI(skillCRI: Record<string, number>): Record<string, number> {
    const careerWeights = {
      'Frontend Developer': {
        'javascript': 0.3,
        'react': 0.25,
        'css': 0.2,
        'html': 0.15,
        'typescript': 0.1
      },
      'Backend Developer': {
        'python': 0.25,
        'nodejs': 0.25,
        'java': 0.2,
        'sql': 0.15,
        'docker': 0.15
      },
      'Full Stack Developer': {
        'javascript': 0.2,
        'python': 0.15,
        'react': 0.15,
        'nodejs': 0.15,
        'sql': 0.15,
        'css': 0.1,
        'docker': 0.1
      }
    };

    const careerCRI: Record<string, number> = {};
    
    for (const [career, weights] of Object.entries(careerWeights)) {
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

  private calculateImprovement(scores: number[]): number {
    if (scores.length < 2) return 50;
    const firstHalf = scores.slice(0, Math.floor(scores.length / 2));
    const secondHalf = scores.slice(Math.floor(scores.length / 2));
    const firstAvg = firstHalf.reduce((a, b) => a + b) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b) / secondHalf.length;
    return Math.min(100, Math.max(0, 50 + (secondAvg - firstAvg)));
  }

  private calculateConsistency(scores: number[]): number {
    const mean = scores.reduce((a, b) => a + b) / scores.length;
    const variance = scores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / scores.length;
    const stdDev = Math.sqrt(variance);
    return Math.max(0, 100 - stdDev);
  }

  private getCRIBreakdown(skillCRI: any, careerCRI: any) {
    return {
      skillAverage: Object.values(skillCRI).reduce((a: number, b: number) => a + b, 0) / Object.values(skillCRI).length,
      careerAverage: Object.values(careerCRI).reduce((a: number, b: number) => a + b, 0) / Object.values(careerCRI).length,
      topSkills: Object.entries(skillCRI).sort(([,a], [,b]) => (b as number) - (a as number)).slice(0, 3),
      recommendedCareer: Object.entries(careerCRI).sort(([,a], [,b]) => (b as number) - (a as number))[0]
    };
  }

  private async getUserEvaluations(userId: string) {
    // Implementation using Supabase free tier
    return [];
  }

  private async getUserSkillProgress(userId: string) {
    // Implementation using Supabase free tier
    return [];
  }
}
```

---

## 🎯 **Complete Free Setup Guide**

### **1. Server Requirements (Minimal)**
- **VPS**: $5/month DigitalOcean droplet OR free tier AWS/GCP
- **Specs**: 2GB RAM, 1 CPU (sufficient for Piston + Ollama)
- **Alternative**: Run locally during development

### **2. Installation Script**

```bash
#!/bin/bash
# free-setup.sh - Complete free setup

echo "🚀 Setting up FREE AI Coding Platform..."

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Piston
git clone https://github.com/engineer-man/piston
cd piston
docker-compose up -d api

# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh
ollama pull codellama:7b

# Install language runtimes
cd cli && npm i
./index.js ppman install python
./index.js ppman install javascript
./index.js ppman install java

echo "✅ Setup complete! Your free AI coding platform is ready."
echo "🔗 Piston API: http://localhost:2000"
echo "🤖 Ollama API: http://localhost:11434"
```

### **3. Free Hosting Options**

#### **Frontend (Free)**
- **Vercel**: Unlimited personal projects
- **Netlify**: 100GB bandwidth/month
- **GitHub Pages**: Static hosting

#### **Backend (Free)**
- **Supabase**: 50,000 MAU, 500MB DB
- **Railway**: $5 credit monthly
- **Render**: 750 hours/month free

---

## 📊 **Free vs Paid Comparison**

| Feature | Free Solution | Paid Solution |
|---------|---------------|---------------|
| **Code Editor** | Monaco Editor | Monaco Editor |
| **Code Execution** | Self-hosted Piston | Judge0 API |
| **AI Evaluation** | Local Ollama | OpenAI GPT-4 |
| **Languages** | 45+ | 60+ |
| **Setup Complexity** | Medium | Easy |
| **Monthly Cost** | $0 | $27+ |
| **Scalability** | Manual scaling | Auto-scaling |
| **Maintenance** | Self-managed | Managed |

---

## 🎯 **Example User Flow (100% Free)**

### **1. User Question: "Reverse array [4,56,78,2,1]"**
```json
{
  "title": "Array Reversal",
  "description": "Write a function to reverse [4,56,78,2,1]",
  "input": [4,56,78,2,1],
  "expectedOutput": [1,2,78,56,4],
  "skill": "javascript"
}
```

### **2. User Code**
```javascript
function reverseArray(arr) {
  return arr.reverse();
}
```

### **3. Free Execution (Piston)**
```bash
curl -X POST http://localhost:2000/api/v2/execute \
  -d '{"language": "javascript", "files": [{"content": "console.log([4,56,78,2,1].reverse())"}]}'
```

### **4. Free AI Evaluation (Ollama)**
```json
{
  "totalScore": 88,
  "correctness": 95,
  "codeQuality": 85,
  "efficiency": 90,
  "bestPractices": 80,
  "feedback": "Excellent use of built-in reverse() method.",
  "isCorrect": true
}
```

### **5. Free CRI Calculation**
```json
{
  "skillCRI": {"javascript": 88},
  "careerCRI": {"Frontend Developer": 85},
  "finalCRI": 86,
  "grade": "B+"
}
```

---

## 🚀 **Quick Start (5 Minutes)**

```bash
# 1. Clone and setup
git clone https://github.com/engineer-man/piston
cd piston && docker-compose up -d api

# 2. Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh
ollama pull codellama:7b

# 3. Test everything
curl http://localhost:2000/api/v2/runtimes
curl http://localhost:11434/api/tags

# 4. You're ready! 🎉
```

## ✅ **Benefits of Free Solution**

- ✅ **$0 Monthly Cost**: Completely free to run
- ✅ **Full Control**: Own your data and infrastructure  
- ✅ **Privacy**: AI runs locally, no data sent externally
- ✅ **Customizable**: Modify everything to your needs
- ✅ **Learning**: Understand the full stack
- ✅ **Scalable**: Add more servers as you grow

This free solution gives you everything you need for a professional AI-powered coding evaluation platform without any monthly costs!

Would you like me to help you set up any specific part of this free system?