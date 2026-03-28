# Coding Case Problems - Implementation Guide

## Branch: feature/coding-case-problems

## Overview
This branch implements an online coding environment with programming challenges, real-time code execution, and AI-powered evaluation.

## Core Features

### 1. Online Code Editor
**Component**: `CodeEditor.tsx`
**Technology**: Monaco Editor (VS Code engine)

```typescript
import * as monaco from 'monaco-editor';
import { useEffect, useRef } from 'react';

interface CodeEditorProps {
  language: string;
  value: string;
  onChange: (value: string) => void;
  theme?: 'vs-dark' | 'vs-light';
  readOnly?: boolean;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  language,
  value,
  onChange,
  theme = 'vs-dark',
  readOnly = false
}) => {
  // Monaco editor implementation
};
```

### 2. Problem Management System
**Component**: `ProblemViewer.tsx`

```typescript
interface CodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  language: string;
  starterCode: string;
  testCases: TestCase[];
  timeLimit: number;
  memoryLimit: number;
}

interface TestCase {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
}
```

### 3. Code Execution Service
**Service**: `codeExecutionService.ts`

```typescript
export class CodeExecutionService {
  async executeCode(code: string, language: string, testCases: TestCase[]) {
    // Docker-based code execution
    // Security sandboxing
    // Resource monitoring
    // Result compilation
  }
  
  async evaluateSubmission(submission: CodeSubmission) {
    // AI-powered code review
    // Performance analysis
    // Quality assessment
    // Score calculation
  }
}
```

## Database Schema

```sql
-- Create coding problems table
CREATE TABLE coding_problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
    programming_language VARCHAR(50) NOT NULL,
    starter_code TEXT,
    solution_code TEXT,
    test_cases JSONB NOT NULL,
    time_limit INTEGER DEFAULT 3600,
    memory_limit INTEGER DEFAULT 256,
    tags TEXT[],
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create code submissions table
CREATE TABLE code_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    problem_id UUID REFERENCES coding_problems(id),
    code TEXT NOT NULL,
    language VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    score INTEGER DEFAULT 0,
    execution_time INTEGER,
    memory_used INTEGER,
    test_results JSONB,
    ai_feedback TEXT,
    plagiarism_score DECIMAL(3,2),
    submitted_at TIMESTAMP DEFAULT NOW()
);

-- Create execution logs table
CREATE TABLE execution_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES code_submissions(id),
    stdout TEXT,
    stderr TEXT,
    exit_code INTEGER,
    execution_time INTEGER,
    memory_peak INTEGER,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE coding_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE code_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE execution_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view all problems" ON coding_problems
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own submissions" ON code_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own submissions" ON code_submissions
    FOR SELECT USING (auth.uid() = user_id);
```

## Component Structure

```
client/src/components/coding/
├── CodeEditor.tsx           # Monaco editor wrapper
├── ProblemViewer.tsx        # Display problem statement
├── TestCaseRunner.tsx       # Execute and test code
├── SubmissionHistory.tsx    # View past submissions
├── CodingDashboard.tsx      # Overview dashboard
├── ProblemList.tsx          # Browse problems
├── DifficultyBadge.tsx      # Difficulty indicator
└── LanguageSelector.tsx     # Programming language picker
```

## Services Structure

```
client/src/services/coding/
├── codeExecutionService.ts  # Execute code safely
├── problemService.ts        # CRUD for problems
├── submissionService.ts     # Handle submissions
├── aiEvaluationService.ts   # AI code review
└── plagiarismService.ts     # Detect code copying
```

## Implementation Steps

### Step 1: Basic Code Editor (Week 1)
1. Install Monaco Editor dependencies
2. Create CodeEditor component
3. Add language support (JavaScript, Python, Java, C++)
4. Implement syntax highlighting and auto-completion
5. Add basic file management

### Step 2: Problem Management (Week 1)
1. Create database schema
2. Build ProblemViewer component
3. Implement problem CRUD operations
4. Add difficulty and category filtering
5. Create problem creation interface for admins

### Step 3: Code Execution (Week 2)
1. Set up Docker execution environment
2. Implement secure code execution
3. Add resource monitoring and limits
4. Create test case runner
5. Handle multiple programming languages

### Step 4: AI Evaluation (Week 2)
1. Integrate OpenAI/Claude API
2. Implement code quality analysis
3. Add performance evaluation
4. Create feedback generation
5. Build plagiarism detection

### Step 5: User Interface (Week 3)
1. Create coding dashboard
2. Build submission history
3. Add progress tracking
4. Implement leaderboards
5. Create mobile-responsive design

## Security Measures

### Code Execution Security
```typescript
// Docker container configuration
const dockerConfig = {
  image: 'secure-runner:latest',
  memory: '256m',
  cpus: '0.5',
  networkMode: 'none',
  readOnly: true,
  timeout: 30000,
  user: 'nobody'
};

// Input sanitization
const sanitizeCode = (code: string): string => {
  // Remove dangerous imports/commands
  // Validate code structure
  // Check for malicious patterns
  return cleanCode;
};
```

### Resource Limits
```typescript
const executionLimits = {
  timeLimit: 30, // seconds
  memoryLimit: 256, // MB
  outputLimit: 1024, // KB
  fileSystemLimit: 10 // MB
};
```

## AI Evaluation Criteria

### Code Quality (40%)
- Code structure and organization
- Variable naming and conventions
- Comments and documentation
- Error handling

### Correctness (30%)
- Test case pass rate
- Edge case handling
- Algorithm correctness
- Output accuracy

### Performance (20%)
- Time complexity
- Space complexity
- Execution efficiency
- Resource usage

### Best Practices (10%)
- Language-specific conventions
- Security considerations
- Maintainability
- Scalability

## Sample Problems

### Easy: Two Sum
```javascript
// Problem: Find two numbers that add up to target
function twoSum(nums, target) {
    // Your solution here
}

// Test cases
console.log(twoSum([2,7,11,15], 9)); // [0,1]
console.log(twoSum([3,2,4], 6));     // [1,2]
```

### Medium: Binary Tree Traversal
```python
# Problem: Implement inorder traversal
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def inorderTraversal(root):
    # Your solution here
    pass
```

### Hard: Merge K Sorted Lists
```java
// Problem: Merge k sorted linked lists
public class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
}

public ListNode mergeKLists(ListNode[] lists) {
    // Your solution here
}
```

## Testing Strategy

### Unit Tests
- Component rendering
- Service functions
- Utility methods
- Error handling

### Integration Tests
- Code execution flow
- Database operations
- API endpoints
- Authentication

### End-to-End Tests
- Complete coding session
- Submission process
- Evaluation pipeline
- User experience

## Deployment Considerations

### Docker Setup
```dockerfile
FROM node:18-alpine
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001
COPY --chown=nextjs:nodejs . .
USER nextjs
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Variables
```env
DOCKER_HOST=unix:///var/run/docker.sock
CODE_EXECUTION_TIMEOUT=30000
MAX_CONCURRENT_EXECUTIONS=10
AI_API_KEY=your_openai_key
PLAGIARISM_THRESHOLD=0.8
```

This implementation provides a comprehensive coding challenge platform with security, scalability, and user experience in mind.