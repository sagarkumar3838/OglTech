# Scenario-Based Questions - Implementation Guide

## Branch: feature/scenario-based-questions

## Overview
This branch implements real-world scenario-based questions with AI-powered evaluation, supporting various question types and rich media content.

## Core Features

### 1. Scenario Question System
**Component**: `ScenarioViewer.tsx`

```typescript
interface ScenarioQuestion {
  id: string;
  title: string;
  scenarioDescription: string;
  questionText: string;
  questionType: 'essay' | 'multiple_choice' | 'case_study' | 'simulation';
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  mediaUrls: MediaFile[];
  evaluationRubric: EvaluationRubric;
  maxScore: number;
  timeLimit: number;
}

interface MediaFile {
  type: 'image' | 'video' | 'audio' | 'document';
  url: string;
  caption?: string;
  duration?: number;
}

interface EvaluationRubric {
  criteria: RubricCriterion[];
  weightings: Record<string, number>;
  scoringGuide: string;
}
```

### 2. AI Evaluation Engine
**Service**: `scenarioEvaluationService.ts`

```typescript
export class ScenarioEvaluationService {
  async evaluateResponse(response: ScenarioResponse, rubric: EvaluationRubric) {
    // Natural language processing
    // Context-aware scoring
    // Rubric-based evaluation
    // Feedback generation
  }
  
  async detectBias(response: string, question: ScenarioQuestion) {
    // Bias detection algorithms
    // Fairness assessment
    // Demographic analysis
  }
  
  async generateFeedback(score: number, response: string, rubric: EvaluationRubric) {
    // Constructive feedback
    // Improvement suggestions
    // Strength identification
  }
}
```

### 3. Rich Response Editor
**Component**: `ResponseEditor.tsx`

```typescript
interface ResponseEditorProps {
  questionType: string;
  initialValue?: string;
  onChange: (value: string) => void;
  timeLimit?: number;
  mediaSupport?: boolean;
}

export const ResponseEditor: React.FC<ResponseEditorProps> = ({
  questionType,
  initialValue,
  onChange,
  timeLimit,
  mediaSupport
}) => {
  // Rich text editor implementation
  // Media upload support
  // Auto-save functionality
  // Time tracking
};
```

## Database Schema

```sql
-- Create scenario questions table
CREATE TABLE scenario_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    scenario_description TEXT NOT NULL,
    question_text TEXT NOT NULL,
    question_type VARCHAR(50) NOT NULL CHECK (
        question_type IN ('essay', 'multiple_choice', 'case_study', 'simulation')
    ),
    category VARCHAR(100) NOT NULL,
    subcategory VARCHAR(100),
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
    industry VARCHAR(100),
    role_level VARCHAR(50),
    media_urls JSONB DEFAULT '[]',
    evaluation_rubric JSONB NOT NULL,
    max_score INTEGER DEFAULT 100,
    time_limit INTEGER DEFAULT 1800, -- 30 minutes
    tags TEXT[],
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create scenario responses table
CREATE TABLE scenario_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    question_id UUID REFERENCES scenario_questions(id),
    response_text TEXT,
    response_data JSONB, -- for structured responses
    ai_score INTEGER,
    ai_feedback TEXT,
    ai_evaluation_details JSONB,
    human_score INTEGER, -- optional human review
    human_feedback TEXT,
    time_spent INTEGER, -- seconds
    word_count INTEGER,
    submission_metadata JSONB,
    submitted_at TIMESTAMP DEFAULT NOW()
);

-- Create evaluation rubrics table
CREATE TABLE evaluation_rubrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    criteria JSONB NOT NULL,
    scoring_guide TEXT,
    category VARCHAR(100),
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create scenario categories table
CREATE TABLE scenario_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    parent_category_id UUID REFERENCES scenario_categories(id),
    icon VARCHAR(50),
    color VARCHAR(7), -- hex color
    created_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE scenario_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenario_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluation_rubrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenario_categories ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view all scenario questions" ON scenario_questions
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own responses" ON scenario_responses
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own responses" ON scenario_responses
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view all categories" ON scenario_categories
    FOR SELECT USING (true);
```

## Component Structure

```
client/src/components/scenarios/
├── ScenarioViewer.tsx       # Display scenario with media
├── ResponseEditor.tsx       # Rich text response editor
├── MediaPlayer.tsx          # Handle videos/images/audio
├── EvaluationDisplay.tsx    # Show AI evaluation results
├── ScenarioDashboard.tsx    # Overview dashboard
├── CategoryFilter.tsx       # Filter by category/industry
├── TimerComponent.tsx       # Track response time
├── ProgressTracker.tsx      # Show completion progress
├── FeedbackViewer.tsx       # Display detailed feedback
└── ScenarioCard.tsx         # Scenario preview card
```

## Services Structure

```
client/src/services/scenarios/
├── scenarioService.ts           # CRUD for scenarios
├── responseService.ts           # Handle responses
├── evaluationService.ts         # AI evaluation
├── mediaService.ts              # Media upload/management
├── rubricService.ts             # Evaluation rubrics
└── analyticsService.ts          # Performance analytics
```

## Scenario Categories

### 1. Business & Leadership
- **Strategic Decision Making**: Market entry, resource allocation
- **Team Management**: Conflict resolution, performance management
- **Crisis Management**: PR disasters, operational failures
- **Negotiation**: Contract negotiations, stakeholder management

### 2. Technical & Engineering
- **System Design**: Architecture decisions, scalability planning
- **Troubleshooting**: Production issues, performance problems
- **Code Review**: Quality assessment, security vulnerabilities
- **Project Management**: Timeline conflicts, resource constraints

### 3. Customer Service & Sales
- **Difficult Customers**: Complaint handling, service recovery
- **Sales Scenarios**: Objection handling, closing techniques
- **Product Demos**: Feature presentation, competitive positioning
- **Account Management**: Relationship building, upselling

### 4. Ethics & Compliance
- **Ethical Dilemmas**: Whistleblowing, conflicts of interest
- **Regulatory Compliance**: Data privacy, financial regulations
- **Workplace Issues**: Harassment, discrimination
- **Corporate Responsibility**: Environmental impact, social issues

## AI Evaluation Framework

### 1. Content Analysis
```typescript
interface ContentAnalysis {
  relevance: number;        // How well does response address the scenario
  depth: number;           // Level of analysis and insight
  structure: number;       // Organization and clarity
  evidence: number;        // Use of supporting information
  creativity: number;      // Innovative thinking and solutions
}
```

### 2. Communication Skills
```typescript
interface CommunicationAssessment {
  clarity: number;         // Clear and understandable writing
  persuasiveness: number;  // Ability to convince and influence
  professionalism: number; // Appropriate tone and language
  empathy: number;         // Understanding of stakeholder perspectives
  conciseness: number;     // Efficient use of words
}
```

### 3. Problem-Solving Approach
```typescript
interface ProblemSolvingEvaluation {
  problemIdentification: number;  // Correctly identifies key issues
  alternativeGeneration: number;  // Considers multiple solutions
  consequenceAnalysis: number;    // Evaluates potential outcomes
  decisionRationale: number;      // Justifies chosen approach
  implementationPlan: number;     // Practical execution steps
}
```

## Sample Scenarios

### Business Leadership Scenario
```markdown
**Title**: "Declining Team Performance"

**Scenario**: 
You are a team lead at a software company. Over the past two months, you've noticed that your team's productivity has dropped by 30%. Two key developers have been arriving late, missing deadlines, and seem disengaged during meetings. The rest of the team is starting to show signs of frustration. Your manager has asked you to address this situation before it affects the upcoming product launch.

**Question**: 
How would you approach this situation? Outline your strategy for identifying the root causes and implementing solutions. Consider both immediate actions and long-term improvements.

**Evaluation Criteria**:
- Problem analysis and root cause identification (25%)
- Communication and interpersonal approach (25%)
- Solution development and implementation plan (25%)
- Leadership and team management skills (25%)
```

### Technical Troubleshooting Scenario
```markdown
**Title**: "Production System Outage"

**Scenario**:
It's 2 AM and you receive an alert that your company's main e-commerce website is down. Initial investigation shows that the database is responding slowly, and users are experiencing timeout errors. The site handles $50,000 in sales per hour, and every minute of downtime costs the company money. You have access to monitoring tools, logs, and a small on-call team.

**Question**:
Walk through your troubleshooting process step by step. What would you investigate first, and how would you prioritize your actions? Include your communication strategy with stakeholders.

**Evaluation Criteria**:
- Systematic troubleshooting approach (30%)
- Technical knowledge and problem-solving (30%)
- Crisis management and communication (20%)
- Risk assessment and mitigation (20%)
```

## Implementation Steps

### Step 1: Core Infrastructure (Week 1)
1. Create database schema
2. Set up basic CRUD operations
3. Implement authentication and authorization
4. Create scenario categories and tagging system
5. Build basic UI components

### Step 2: Rich Editor and Media (Week 1)
1. Integrate rich text editor (Quill.js or TinyMCE)
2. Implement media upload and management
3. Add auto-save functionality
4. Create timer and progress tracking
5. Build responsive design

### Step 3: AI Evaluation Engine (Week 2)
1. Integrate OpenAI/Claude API
2. Implement evaluation rubrics
3. Build scoring algorithms
4. Add bias detection
5. Create feedback generation system

### Step 4: Advanced Features (Week 2)
1. Add simulation-type questions
2. Implement peer review system
3. Create analytics dashboard
4. Build reporting features
5. Add export functionality

### Step 5: Testing and Optimization (Week 3)
1. Comprehensive testing
2. Performance optimization
3. Security audit
4. User experience improvements
5. Documentation and training

## AI Prompt Engineering

### Evaluation Prompt Template
```typescript
const evaluationPrompt = `
You are an expert evaluator assessing a response to a business scenario question.

SCENARIO: ${scenario.description}
QUESTION: ${scenario.questionText}
RESPONSE: ${userResponse}

EVALUATION RUBRIC:
${JSON.stringify(rubric, null, 2)}

Please evaluate this response on a scale of 0-100 and provide:
1. Overall score with breakdown by criteria
2. Specific strengths identified
3. Areas for improvement
4. Actionable feedback for the candidate
5. Comparison to expected expert-level responses

Format your response as JSON with the following structure:
{
  "overallScore": number,
  "criteriaScores": {...},
  "strengths": [...],
  "improvements": [...],
  "feedback": "detailed feedback text",
  "expertComparison": "comparison text"
}
`;
```

### Bias Detection Prompt
```typescript
const biasDetectionPrompt = `
Analyze the following response for potential bias, discrimination, or inappropriate content:

RESPONSE: ${userResponse}

Check for:
1. Gender, racial, or cultural bias
2. Age discrimination
3. Inappropriate assumptions
4. Offensive language or concepts
5. Ethical concerns

Provide a bias score (0-10, where 0 is no bias) and specific concerns if any.
`;
```

## Security and Privacy

### Data Protection
- Encrypt sensitive response data
- Implement data retention policies
- Ensure GDPR compliance
- Secure media file storage
- Audit trail for all evaluations

### AI Safety
- Content filtering for inappropriate responses
- Bias monitoring and mitigation
- Prompt injection prevention
- Response validation
- Human oversight for sensitive evaluations

## Analytics and Reporting

### Individual Performance
- Response quality trends
- Time management analysis
- Skill development tracking
- Comparative performance
- Improvement recommendations

### Organizational Insights
- Team performance metrics
- Skill gap analysis
- Training effectiveness
- Scenario difficulty calibration
- Evaluation accuracy monitoring

This implementation provides a comprehensive scenario-based evaluation system with advanced AI capabilities and robust security measures.