# AI Evaluation System Design Document

## Overview

The AI Evaluation System is a comprehensive, isolated assessment platform that provides premium technical evaluation through MCQ, coding, and scenario-based questions. Built with a zero-cost constraint using exclusively free and open-source tools, the system features a sophisticated AI agent architecture, real-time evaluation, and comprehensive anti-cheat measures.

### Key Design Principles

- **Complete Isolation**: Separate module architecture with dedicated database schema (ai_eval_ prefix)
- **Zero-Cost Operation**: 100% free and open-source tools with no recurring costs
- **Professional Interface**: LeetCode-style dark theme with modern React TypeScript frontend
- **AI-Powered Evaluation**: 8 specialized MCP agents orchestrated through LangChain/LangGraph
- **Security-First**: Comprehensive anti-cheat measures and secure code execution
- **Scalability**: Support for 50+ concurrent users with sub-200ms response times

### System Boundaries

The AI Evaluation System operates as a completely isolated module within the existing application:
- Dedicated database tables with `ai_eval_` prefix
- Separate API routes under `/api/ai-eval/`
- Independent frontend components in `/ai-evaluation/` routes
- Isolated Docker services for AI components
- Premium access control through admin-managed boolean flags

## Architecture

### High-Level System Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React TypeScript UI]
        Monaco[Monaco Code Editor]
        RTE[Rich Text Editor]
        Dashboard[Analytics Dashboard]
    end
    
    subgraph "API Layer"
        FastAPI[FastAPI Backend]
        Auth[Premium Access Control]
        Session[Session Manager]
        AntiCheat[Anti-Cheat Monitor]
    end
    
    subgraph "AI Agent Layer"
        Orchestrator[AI Agent Orchestrator]
        Agent1[MCQ Generator Agent]
        Agent2[Code Evaluator Agent]
        Agent3[Scenario Analyzer Agent]
        Agent4[Resume Parser Agent]
        Agent5[Job Matcher Agent]
        Agent6[News Curator Agent]
        Agent7[Performance Analyzer Agent]
        Agent8[Report Generator Agent]
    end
    
    subgraph "Execution Layer"
        Judge0[Judge0 CE]
        Ollama[Ollama Service]
        ChromaDB[ChromaDB Vector Store]
    end
    
    subgraph "Data Layer"
        Supabase[(Supabase PostgreSQL)]
        RLS[Row Level Security]
    end
    
    UI --> FastAPI
    Monaco --> FastAPI
    RTE --> FastAPI
    Dashboard --> FastAPI
    
    FastAPI --> Auth
    FastAPI --> Session
    FastAPI --> AntiCheat
    FastAPI --> Orchestrator
    
    Orchestrator --> Agent1
    Orchestrator --> Agent2
    Orchestrator --> Agent3
    Orchestrator --> Agent4
    Orchestrator --> Agent5
    Orchestrator --> Agent6
    Orchestrator --> Agent7
    Orchestrator --> Agent8
    
    Agent2 --> Judge0
    Orchestrator --> Ollama
    Orchestrator --> ChromaDB
    
    FastAPI --> Supabase
    Supabase --> RLS
```

### Component Isolation Strategy

The system maintains complete isolation through:

1. **Database Isolation**: All tables use `ai_eval_` prefix with dedicated RLS policies
2. **API Isolation**: Separate route namespace `/api/ai-eval/` with premium access middleware
3. **Frontend Isolation**: Dedicated React components under `/ai-evaluation/` routes
4. **Service Isolation**: Docker containers for AI services with network isolation
5. **Data Isolation**: Separate ChromaDB collections and Ollama model instances
## Components and Interfaces

### AI Agent Architecture

The system employs 8 specialized MCP (Model Context Protocol) agents orchestrated through LangChain and LangGraph:

#### Agent Specifications

1. **MCQ Generator Agent**
   - **Purpose**: Generate contextually relevant multiple-choice questions
   - **Input**: Skill area, difficulty level, candidate profile
   - **Output**: 20 MCQ questions with 4 options each
   - **LLM Model**: Mistral 7B via Ollama
   - **Specialization**: Question generation, distractor creation, difficulty calibration

2. **Code Evaluator Agent**
   - **Purpose**: Analyze code submissions for quality, efficiency, and correctness
   - **Input**: Source code, problem statement, execution results
   - **Output**: Structured evaluation with scores and feedback
   - **LLM Model**: LLaMA 3.1 via Ollama
   - **Specialization**: Code analysis, performance evaluation, best practices assessment

3. **Scenario Analyzer Agent**
   - **Purpose**: Evaluate long-form responses to scenario-based questions
   - **Input**: Scenario description, candidate response, evaluation criteria
   - **Output**: Depth, relevance, and technical accuracy scores
   - **LLM Model**: Mistral 7B via Ollama
   - **Specialization**: Natural language analysis, technical reasoning assessment

4. **Resume Parser Agent**
   - **Purpose**: Extract structured data from uploaded resumes
   - **Input**: Resume document (PDF/DOCX), parsing templates
   - **Output**: Skills, experience levels, technical competencies
   - **LLM Model**: LLaMA 3.1 via Ollama
   - **Specialization**: Document parsing, skill extraction, experience quantification

5. **Job Matcher Agent**
   - **Purpose**: Match candidates with relevant job opportunities
   - **Input**: Candidate profile, job requirements, skill embeddings
   - **Output**: Ranked job matches with similarity scores
   - **LLM Model**: Mistral 7B via Ollama
   - **Specialization**: Semantic matching, requirement analysis, skill gap identification

6. **News Curator Agent**
   - **Purpose**: Filter and personalize tech news based on user interests
   - **Input**: RSS feeds, user skill profile, reading history
   - **Output**: Personalized news recommendations with relevance scores
   - **LLM Model**: LLaMA 3.1 via Ollama
   - **Specialization**: Content analysis, personalization, trend identification

7. **Performance Analyzer Agent**
   - **Purpose**: Analyze assessment performance and generate insights
   - **Input**: Assessment results, historical data, peer comparisons
   - **Output**: Performance metrics, improvement recommendations
   - **LLM Model**: Mistral 7B via Ollama
   - **Specialization**: Statistical analysis, pattern recognition, recommendation generation

8. **Report Generator Agent**
   - **Purpose**: Create comprehensive evaluation reports
   - **Input**: All assessment data, agent evaluations, scoring results
   - **Output**: Formatted reports for candidates and administrators
   - **LLM Model**: LLaMA 3.1 via Ollama
   - **Specialization**: Report formatting, data visualization, executive summaries

#### Agent Communication Protocol

```typescript
interface MCPMessage {
  agent_id: string;
  task_type: 'generate' | 'evaluate' | 'analyze' | 'match' | 'report';
  input_data: any;
  context: {
    session_id: string;
    user_id: string;
    timestamp: string;
  };
  priority: 'high' | 'medium' | 'low';
}

interface MCPResponse {
  agent_id: string;
  task_id: string;
  status: 'completed' | 'failed' | 'partial';
  output_data: any;
  confidence_score: number;
  processing_time_ms: number;
  error_details?: string;
}
```

### Assessment Engine Components

#### MCQ Assessment Module

```typescript
interface MCQSession {
  session_id: string;
  user_id: string;
  skill_area: string;
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  questions: MCQQuestion[];
  time_limit_minutes: 20;
  start_time: Date;
  end_time?: Date;
  auto_submit: boolean;
}

interface MCQQuestion {
  question_id: string;
  question_text: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  difficulty_score: number;
  topic_tags: string[];
}
```

#### Coding Assessment Module

```typescript
interface CodingSession {
  session_id: string;
  user_id: string;
  problems: CodingProblem[];
  time_limit_minutes: 60;
  supported_languages: string[];
  start_time: Date;
  end_time?: Date;
}

interface CodingProblem {
  problem_id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  test_cases: TestCase[];
  constraints: string[];
  starter_code: Record<string, string>; // language -> code
}

interface TestCase {
  input: string;
  expected_output: string;
  is_hidden: boolean;
  weight: number;
}
```

#### Scenario Assessment Module

```typescript
interface ScenarioSession {
  session_id: string;
  user_id: string;
  scenarios: ScenarioQuestion[];
  time_limit_minutes: 40;
  start_time: Date;
  end_time?: Date;
}

interface ScenarioQuestion {
  scenario_id: string;
  title: string;
  description: string;
  context: string;
  media_attachments?: MediaAttachment[];
  evaluation_criteria: EvaluationCriteria[];
  max_response_length: number;
}

interface MediaAttachment {
  type: 'image' | 'diagram' | 'video';
  url: string;
  caption?: string;
}
```

### Anti-Cheat System Components

#### Violation Detection Engine

```typescript
interface AntiCheatMonitor {
  detectTabSwitch(session_id: string): Promise<ViolationEvent>;
  detectCopyPaste(session_id: string, content: string): Promise<ViolationEvent>;
  trackKeystrokes(session_id: string): Promise<void>;
  monitorScreenCapture(session_id: string): Promise<ViolationEvent>;
  validateSessionIntegrity(session_id: string): Promise<boolean>;
}

interface ViolationEvent {
  violation_id: string;
  session_id: string;
  user_id: string;
  violation_type: 'tab_switch' | 'copy_paste' | 'screen_capture' | 'suspicious_activity';
  timestamp: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
  evidence: any;
  action_taken: 'warning' | 'session_reset' | 'session_terminate';
}
```

#### Session Management

```typescript
interface SessionManager {
  createSession(user_id: string, assessment_type: string): Promise<AssessmentSession>;
  validateSession(session_id: string): Promise<boolean>;
  resetSession(session_id: string, reason: string): Promise<void>;
  terminateSession(session_id: string, reason: string): Promise<void>;
  trackViolation(session_id: string, violation: ViolationEvent): Promise<void>;
}

interface AssessmentSession {
  session_id: string;
  user_id: string;
  assessment_type: 'mcq' | 'coding' | 'scenario';
  status: 'active' | 'paused' | 'completed' | 'terminated';
  start_time: Date;
  end_time?: Date;
  violations: ViolationEvent[];
  integrity_score: number;
}
```

### Code Execution Security

#### Judge0 CE Integration

```typescript
interface CodeExecutionService {
  executeCode(submission: CodeSubmission): Promise<ExecutionResult>;
  validateSubmission(code: string, language: string): Promise<ValidationResult>;
  getLanguageConfig(language: string): LanguageConfig;
  cleanupExecution(execution_id: string): Promise<void>;
}

interface CodeSubmission {
  source_code: string;
  language_id: number;
  stdin?: string;
  expected_output?: string;
  cpu_time_limit: number; // seconds
  memory_limit: number; // KB
  wall_time_limit: number; // seconds
}

interface ExecutionResult {
  stdout: string;
  stderr: string;
  compile_output: string;
  status: ExecutionStatus;
  time: number;
  memory: number;
  exit_code: number;
}

interface ExecutionStatus {
  id: number;
  description: string;
}
```

#### Security Constraints

- **Container Isolation**: Each code execution runs in a separate Docker container
- **Resource Limits**: CPU (1 core), Memory (128MB), Time (10 seconds)
- **Network Isolation**: No external network access from execution containers
- **File System**: Read-only file system with temporary write access only
- **Input Sanitization**: All code inputs sanitized to prevent injection attacks
- **Output Filtering**: Execution outputs filtered for sensitive information
## Data Models

### Database Schema Design

The AI Evaluation System uses 12 dedicated tables with the `ai_eval_` prefix for complete isolation:

#### Core Assessment Tables

```sql
-- Assessment Sessions
CREATE TABLE ai_eval_sessions (
    session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    assessment_type VARCHAR(20) NOT NULL CHECK (assessment_type IN ('mcq', 'coding', 'scenario')),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'terminated')),
    start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    end_time TIMESTAMPTZ,
    time_limit_minutes INTEGER NOT NULL,
    integrity_score DECIMAL(3,2) DEFAULT 1.0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- MCQ Questions and Responses
CREATE TABLE ai_eval_mcq_questions (
    question_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id),
    question_text TEXT NOT NULL,
    options JSONB NOT NULL, -- Array of 4 options
    correct_answer INTEGER NOT NULL CHECK (correct_answer BETWEEN 0 AND 3),
    explanation TEXT,
    difficulty_score DECIMAL(3,2),
    topic_tags TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_eval_mcq_responses (
    response_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES ai_eval_mcq_questions(question_id),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    selected_answer INTEGER CHECK (selected_answer BETWEEN 0 AND 3),
    is_correct BOOLEAN,
    response_time_seconds INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Coding Problems and Submissions
CREATE TABLE ai_eval_coding_problems (
    problem_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    test_cases JSONB NOT NULL,
    constraints TEXT[],
    starter_code JSONB, -- language -> code mapping
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_eval_code_submissions (
    submission_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID NOT NULL REFERENCES ai_eval_coding_problems(problem_id),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    source_code TEXT NOT NULL,
    language VARCHAR(50) NOT NULL,
    execution_result JSONB,
    ai_evaluation JSONB,
    score DECIMAL(5,2),
    submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scenario Questions and Responses
CREATE TABLE ai_eval_scenarios (
    scenario_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    context TEXT,
    media_attachments JSONB,
    evaluation_criteria JSONB NOT NULL,
    max_response_length INTEGER DEFAULT 5000,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_eval_scenario_responses (
    response_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scenario_id UUID NOT NULL REFERENCES ai_eval_scenarios(scenario_id),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    response_text TEXT NOT NULL,
    ai_evaluation JSONB,
    score DECIMAL(5,2),
    submitted_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Security and Monitoring Tables

```sql
-- Anti-Cheat Violations
CREATE TABLE ai_eval_warnings (
    warning_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    violation_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    evidence JSONB,
    action_taken VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Premium Access Control
CREATE TABLE ai_eval_access (
    access_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) UNIQUE,
    has_premium_access BOOLEAN NOT NULL DEFAULT FALSE,
    granted_by UUID REFERENCES auth.users(id),
    granted_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### AI and Analytics Tables

```sql
-- CRI Scoring Configuration
CREATE TABLE ai_eval_scoring_config (
    config_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_name VARCHAR(100) NOT NULL UNIQUE,
    mf_factor DECIMAL(3,2) NOT NULL DEFAULT 1.0,
    balance_factor DECIMAL(3,2) NOT NULL DEFAULT 1.0,
    mcq_weight DECIMAL(3,2) NOT NULL DEFAULT 0.33,
    coding_weight DECIMAL(3,2) NOT NULL DEFAULT 0.34,
    scenario_weight DECIMAL(3,2) NOT NULL DEFAULT 0.33,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Assessment Results and Scores
CREATE TABLE ai_eval_results (
    result_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES ai_eval_sessions(session_id),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    mcq_score DECIMAL(5,2),
    coding_score DECIMAL(5,2),
    scenario_score DECIMAL(5,2),
    composite_score DECIMAL(5,2),
    cri_score DECIMAL(5,2),
    scoring_config_id UUID REFERENCES ai_eval_scoring_config(config_id),
    performance_percentile DECIMAL(5,2),
    completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Resume Processing
CREATE TABLE ai_eval_resumes (
    resume_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    parsed_data JSONB,
    skills_extracted TEXT[],
    experience_level VARCHAR(50),
    ai_analysis JSONB,
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- News and Job Integration
CREATE TABLE ai_eval_news_jobs (
    item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_type VARCHAR(20) NOT NULL CHECK (item_type IN ('news', 'job')),
    title VARCHAR(500) NOT NULL,
    description TEXT,
    url TEXT NOT NULL,
    source VARCHAR(100),
    skills_required TEXT[],
    embeddings VECTOR(1536), -- For semantic search
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Data Relationships

```mermaid
erDiagram
    ai_eval_sessions ||--o{ ai_eval_mcq_questions : contains
    ai_eval_sessions ||--o{ ai_eval_coding_problems : contains
    ai_eval_sessions ||--o{ ai_eval_scenarios : contains
    ai_eval_sessions ||--|| ai_eval_results : produces
    ai_eval_sessions ||--o{ ai_eval_warnings : tracks
    
    ai_eval_mcq_questions ||--|| ai_eval_mcq_responses : answered_by
    ai_eval_coding_problems ||--o{ ai_eval_code_submissions : submitted_to
    ai_eval_scenarios ||--|| ai_eval_scenario_responses : responded_to
    
    ai_eval_access ||--|| auth.users : controls
    ai_eval_resumes ||--|| auth.users : belongs_to
    ai_eval_results ||--|| ai_eval_scoring_config : uses
```

### Vector Embeddings Schema

ChromaDB collections for semantic search and AI operations:

```python
# ChromaDB Collections
collections = {
    "ai_eval_questions": {
        "description": "MCQ and scenario question embeddings",
        "metadata": ["skill_area", "difficulty", "topic_tags"],
        "embedding_model": "sentence-transformers/all-MiniLM-L6-v2"
    },
    "ai_eval_resumes": {
        "description": "Resume content embeddings for matching",
        "metadata": ["user_id", "experience_level", "skills"],
        "embedding_model": "sentence-transformers/all-MiniLM-L6-v2"
    },
    "ai_eval_jobs": {
        "description": "Job requirement embeddings",
        "metadata": ["source", "skills_required", "experience_level"],
        "embedding_model": "sentence-transformers/all-MiniLM-L6-v2"
    },
    "ai_eval_news": {
        "description": "Tech news content embeddings",
        "metadata": ["source", "category", "skills_related"],
        "embedding_model": "sentence-transformers/all-MiniLM-L6-v2"
    }
}
```

### Row Level Security (RLS) Policies

```sql
-- Enable RLS on all ai_eval tables
ALTER TABLE ai_eval_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_mcq_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_mcq_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_coding_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_code_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_scenario_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_warnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_eval_resumes ENABLE ROW LEVEL SECURITY;

-- User access policies (users can only see their own data)
CREATE POLICY "Users can view own sessions" ON ai_eval_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" ON ai_eval_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own responses" ON ai_eval_mcq_responses
    FOR SELECT USING (auth.uid() = user_id);

-- Premium access policy
CREATE POLICY "Premium users only" ON ai_eval_sessions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM ai_eval_access 
            WHERE user_id = auth.uid() 
            AND has_premium_access = TRUE
            AND (expires_at IS NULL OR expires_at > NOW())
        )
    );

-- Admin access policies
CREATE POLICY "Admins can view all data" ON ai_eval_sessions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_id = auth.uid() 
            AND role = 'admin'
        )
    );
```
## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the prework analysis, I've identified properties that can be combined to eliminate redundancy and provide comprehensive validation coverage. The following properties represent the essential behaviors that must hold across all system operations.

### Property 1: Assessment Type Routing and Question Count Consistency

*For any* assessment session of type MCQ, coding, or scenario, the system should route to the correct assessment module and return exactly the specified number of questions (20 for MCQ, 3 for coding, 3 for scenario).

**Validates: Requirements 1.1, 2.1, 3.1, 4.1**

### Property 2: Premium Access Control

*For any* user attempting to access the AI evaluation system, access should be granted if and only if their premium access flag is set to true and not expired.

**Validates: Requirements 1.2**

### Property 3: Assessment Timer Enforcement

*For any* assessment session, the system should automatically terminate the session when the specified time limit is reached (20 minutes for MCQ, 60 minutes for coding, 40 minutes for scenario).

**Validates: Requirements 2.2, 2.3, 3.2, 4.2**

### Property 4: Code Execution Language Support

*For any* supported programming language (Python, JavaScript, Java, C++, Go), the system should successfully execute valid code submissions and return execution results.

**Validates: Requirements 3.5**

### Property 5: Anti-Cheat Violation Detection and Response

*For any* detected violation (tab switch, copy-paste), the system should log the violation to ai_eval_warnings table and take appropriate action (warning or session reset) based on violation severity and count.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.6**

### Property 6: AI Agent Management and Communication

*For any* AI orchestrator instance, exactly 8 specialized MCP agents should be initialized and able to communicate through standardized MCP protocols.

**Validates: Requirements 6.1, 6.4**

### Property 7: CRI Scoring Configuration and Calculation

*For any* set of assessment scores and CRI configuration parameters (mf_factor, balance_factor), the composite score calculation should be deterministic and produce consistent results for identical inputs.

**Validates: Requirements 7.1, 7.2, 7.3, 7.5, 7.6**

### Property 8: Real-time Dashboard Updates

*For any* assessment completion or performance data change, the dashboard analytics should update within the specified time limit (1 second) and reflect the new data accurately.

**Validates: Requirements 7.4, 8.1, 8.5, 15.6**

### Property 9: Leaderboard Ranking and Anonymization

*For any* set of user scores, the leaderboard should rank users correctly by composite score and ensure all displayed candidate information is properly anonymized.

**Validates: Requirements 8.2**

### Property 10: Performance Comparison Accuracy

*For any* user's performance data, comparisons against peer groups should be calculated correctly using the same scoring criteria and time periods.

**Validates: Requirements 8.3, 8.4**

### Property 11: Admin Access Control and Bulk Operations

*For any* admin user, all system management operations (user access control, bulk updates, configuration changes) should be accessible and execute successfully, while non-admin users should be denied access.

**Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.6**

### Property 12: Resume Parsing and Data Extraction

*For any* valid resume document, the AI agent should extract structured data including skills, experience levels, and technical competencies, and store the results in a consistent format.

**Validates: Requirements 10.1, 10.2, 10.4**

### Property 13: Assessment Difficulty Recommendation

*For any* parsed resume profile, the system should generate appropriate assessment difficulty recommendations based on extracted experience levels and skills.

**Validates: Requirements 10.3, 10.5**

### Property 14: News and Job Integration Processing

*For any* RSS feed or job board data, the system should parse content correctly, extract relevant information, and update the database with proper embeddings for semantic matching.

**Validates: Requirements 11.1, 11.2, 11.4, 11.6**

### Property 15: Semantic Job Matching

*For any* user skill profile and job requirements, the semantic similarity matching should produce higher scores for jobs that better match the user's skills and experience.

**Validates: Requirements 11.3, 11.5**

### Property 16: Database Schema Isolation and RLS

*For any* database operation, the system should enforce complete isolation through ai_eval_ table prefixes and Row Level Security policies should properly restrict access based on user roles and premium status.

**Validates: Requirements 12.1, 12.2, 12.4, 12.5, 12.6**

### Property 17: Code Execution Security and Resource Limits

*For any* code submission, Judge0 CE should execute the code in an isolated container with enforced resource limits (CPU, memory, time) and prevent network access.

**Validates: Requirements 14.1, 14.2, 14.3, 14.4, 14.5, 14.6**

### Property 18: Performance and Concurrency Requirements

*For any* system load up to 50 concurrent users, API responses should complete within 200ms for 95th percentile, AI evaluations within 30 seconds, and code execution within 10 seconds.

**Validates: Requirements 15.1, 15.2, 15.3, 15.4, 15.5**

### Property 19: Assessment Data Serialization Round-trip

*For any* valid Assessment object, parsing then printing then parsing should produce an equivalent object, ensuring data integrity throughout the system.

**Validates: Requirements 16.1, 16.3, 16.4**

### Property 20: AI Response Processing and Error Handling

*For any* AI agent response or invalid input data, the system should parse valid responses correctly and return descriptive validation errors for invalid inputs.

**Validates: Requirements 16.2, 16.5, 16.6**
## Error Handling

### Error Classification and Response Strategy

The AI Evaluation System implements comprehensive error handling across all layers with specific strategies for different error types:

#### API Layer Error Handling

```typescript
enum ErrorType {
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR = 'AUTHORIZATION_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  RATE_LIMIT_ERROR = 'RATE_LIMIT_ERROR',
  SYSTEM_ERROR = 'SYSTEM_ERROR',
  AI_SERVICE_ERROR = 'AI_SERVICE_ERROR',
  CODE_EXECUTION_ERROR = 'CODE_EXECUTION_ERROR'
}

interface APIError {
  error_type: ErrorType;
  error_code: string;
  message: string;
  details?: any;
  timestamp: string;
  request_id: string;
}
```

**Error Response Patterns:**

1. **Authentication Errors (401)**
   - Invalid JWT tokens
   - Expired authentication
   - Missing authentication headers
   - Response: Redirect to login with error context

2. **Authorization Errors (403)**
   - Premium access required but not granted
   - Admin privileges required for operation
   - Session integrity violations
   - Response: Clear error message with upgrade/contact options

3. **Validation Errors (400)**
   - Invalid assessment data format
   - Code submission validation failures
   - Missing required fields
   - Response: Detailed field-level validation messages

4. **Rate Limiting (429)**
   - Too many API requests
   - Concurrent session limits exceeded
   - Response: Retry-after headers with backoff strategy

5. **System Errors (500)**
   - Database connection failures
   - AI service unavailability
   - Unexpected application errors
   - Response: Generic error message with incident tracking

#### AI Service Error Handling

```python
class AIServiceErrorHandler:
    def handle_ollama_error(self, error: Exception) -> AIServiceResponse:
        if isinstance(error, ConnectionError):
            return self.fallback_to_cached_response()
        elif isinstance(error, TimeoutError):
            return self.retry_with_backoff()
        else:
            return self.log_and_return_error()
    
    def handle_chromadb_error(self, error: Exception) -> VectorSearchResponse:
        if isinstance(error, CollectionNotFoundError):
            return self.initialize_collection_and_retry()
        elif isinstance(error, EmbeddingError):
            return self.fallback_to_keyword_search()
        else:
            return self.return_empty_results()
```

#### Code Execution Error Handling

```typescript
interface CodeExecutionError {
  error_type: 'compilation' | 'runtime' | 'timeout' | 'memory_limit' | 'security';
  error_message: string;
  line_number?: number;
  suggestion?: string;
}

class CodeExecutionHandler {
  handleExecutionError(result: Judge0Result): CodeExecutionError {
    switch (result.status.id) {
      case 6: // Compilation Error
        return {
          error_type: 'compilation',
          error_message: result.compile_output,
          suggestion: 'Check syntax and fix compilation errors'
        };
      case 5: // Time Limit Exceeded
        return {
          error_type: 'timeout',
          error_message: 'Code execution timed out',
          suggestion: 'Optimize your algorithm for better performance'
        };
      case 4: // Wrong Answer
        return {
          error_type: 'runtime',
          error_message: 'Output does not match expected result',
          suggestion: 'Review your logic and test with sample inputs'
        };
      default:
        return this.handleUnknownError(result);
    }
  }
}
```

#### Session Management Error Recovery

```typescript
class SessionErrorRecovery {
  async recoverFromViolation(sessionId: string, violation: ViolationEvent): Promise<void> {
    switch (violation.severity) {
      case 'low':
        await this.issueWarning(sessionId, violation);
        break;
      case 'medium':
        await this.pauseSession(sessionId, violation);
        break;
      case 'high':
        await this.resetSession(sessionId, violation);
        break;
      case 'critical':
        await this.terminateSession(sessionId, violation);
        break;
    }
  }
  
  async handleSessionTimeout(sessionId: string): Promise<void> {
    // Auto-submit current progress
    await this.autoSubmitAssessment(sessionId);
    // Update session status
    await this.markSessionCompleted(sessionId, 'timeout');
    // Notify user of auto-submission
    await this.notifyUserOfAutoSubmit(sessionId);
  }
}
```

### Graceful Degradation Strategies

#### AI Service Fallbacks

1. **Ollama Service Unavailable**
   - Fallback to cached question templates
   - Use pre-generated question pools
   - Reduce AI evaluation complexity
   - Notify users of limited AI features

2. **ChromaDB Vector Search Failure**
   - Fallback to keyword-based search
   - Use SQL-based similarity matching
   - Reduce recommendation accuracy gracefully
   - Log degradation for monitoring

3. **Judge0 Code Execution Failure**
   - Fallback to syntax validation only
   - Use alternative execution environments
   - Allow manual code review submission
   - Provide clear execution status to users

#### Database Connection Handling

```python
class DatabaseErrorHandler:
    def __init__(self):
        self.connection_pool = ConnectionPool(max_connections=10)
        self.retry_config = RetryConfig(max_attempts=3, backoff_factor=2)
    
    async def execute_with_retry(self, query: str, params: dict):
        for attempt in range(self.retry_config.max_attempts):
            try:
                return await self.connection_pool.execute(query, params)
            except ConnectionError as e:
                if attempt == self.retry_config.max_attempts - 1:
                    raise DatabaseUnavailableError("Database connection failed after retries")
                await asyncio.sleep(self.retry_config.backoff_factor ** attempt)
```

### Monitoring and Alerting

#### Error Tracking Integration

```typescript
interface ErrorMetrics {
  error_count: number;
  error_rate: number;
  avg_response_time: number;
  success_rate: number;
  last_error_time: Date;
}

class ErrorMonitoring {
  trackError(error: APIError): void {
    // Log to structured logging system
    this.logger.error({
      error_type: error.error_type,
      error_code: error.error_code,
      message: error.message,
      request_id: error.request_id,
      timestamp: error.timestamp,
      stack_trace: error.details?.stack
    });
    
    // Update metrics
    this.metrics.incrementErrorCount(error.error_type);
    
    // Trigger alerts for critical errors
    if (this.isCriticalError(error)) {
      this.alerting.sendAlert(error);
    }
  }
}
```

#### Health Check Endpoints

```python
@app.get("/api/ai-eval/health")
async def health_check():
    health_status = {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "services": {
            "database": await check_database_health(),
            "ollama": await check_ollama_health(),
            "chromadb": await check_chromadb_health(),
            "judge0": await check_judge0_health()
        }
    }
    
    # Determine overall health
    if any(service["status"] != "healthy" for service in health_status["services"].values()):
        health_status["status"] = "degraded"
        return JSONResponse(content=health_status, status_code=503)
    
    return health_status
```

### User Experience Error Handling

#### Frontend Error Boundaries

```typescript
class AssessmentErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorInfo: null };
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  
  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    
    // Log error to monitoring service
    ErrorService.logError({
      error: error.toString(),
      errorInfo: errorInfo.componentStack,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString()
    });
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallbackComponent 
          error={this.state.errorInfo}
          onRetry={() => this.setState({ hasError: false, errorInfo: null })}
        />
      );
    }
    
    return this.props.children;
  }
}
```

#### Progressive Error Recovery

```typescript
class AssessmentRecovery {
  async recoverFromNetworkError(assessmentData: any): Promise<void> {
    // Save current progress to localStorage
    localStorage.setItem('assessment_backup', JSON.stringify(assessmentData));
    
    // Attempt to reconnect
    const reconnected = await this.attemptReconnection();
    
    if (reconnected) {
      // Restore from backup and sync
      await this.syncBackupData();
    } else {
      // Show offline mode with local storage
      this.enableOfflineMode();
    }
  }
  
  async handleSessionExpiry(): Promise<void> {
    // Show session expired modal
    const userChoice = await this.showSessionExpiredModal();
    
    if (userChoice === 'extend') {
      await this.requestSessionExtension();
    } else {
      await this.saveProgressAndRedirect();
    }
  }
}
```
## Testing Strategy

### Dual Testing Approach

The AI Evaluation System employs a comprehensive testing strategy that combines unit testing for specific scenarios with property-based testing for universal behaviors. This dual approach ensures both concrete bug detection and general correctness validation across all possible inputs.

#### Unit Testing Focus Areas

Unit tests target specific examples, edge cases, and integration points:

**Specific Examples:**
- MCQ session creation with exactly 20 questions
- Coding session timeout after 60 minutes
- Premium access verification for known user states
- Monaco Editor initialization with syntax highlighting
- Rich text editor setup for scenario responses
- Database table creation with ai_eval_ prefix
- Judge0 CE running in Docker containers
- Ollama service startup with Mistral 7B model
- ChromaDB embedded database initialization

**Edge Cases:**
- Empty assessment responses
- Network failures during AI evaluation
- Resource limit violations in code execution
- Concurrent session limit exceeded
- Invalid resume file formats
- Malformed RSS feed data

**Integration Points:**
- FastAPI route authentication middleware
- Supabase RLS policy enforcement
- Judge0 CE container communication
- Ollama model loading and inference
- ChromaDB vector similarity search
- Real-time dashboard WebSocket updates

#### Property-Based Testing Configuration

Property tests verify universal behaviors across randomized inputs using **Hypothesis** (Python) and **fast-check** (TypeScript):

**Configuration Requirements:**
- **Minimum 100 iterations** per property test (due to randomization)
- **Timeout: 30 seconds** per property test execution
- **Shrinking enabled** to find minimal failing examples
- **Seed preservation** for reproducible test failures

**Property Test Implementation Pattern:**

```python
# Python property test example
from hypothesis import given, strategies as st
import pytest

@given(
    assessment_type=st.sampled_from(['mcq', 'coding', 'scenario']),
    user_id=st.uuids(),
    premium_status=st.booleans()
)
def test_assessment_type_routing_property(assessment_type, user_id, premium_status):
    """
    Feature: ai-evaluation-system, Property 1: Assessment Type Routing and Question Count Consistency
    For any assessment session of type MCQ, coding, or scenario, the system should route 
    to the correct assessment module and return exactly the specified number of questions.
    """
    # Setup user with premium status
    setup_user_premium_access(user_id, premium_status)
    
    if premium_status:
        session = create_assessment_session(user_id, assessment_type)
        questions = get_session_questions(session.session_id)
        
        expected_count = {
            'mcq': 20,
            'coding': 3,
            'scenario': 3
        }
        
        assert len(questions) == expected_count[assessment_type]
        assert session.assessment_type == assessment_type
    else:
        with pytest.raises(AuthorizationError):
            create_assessment_session(user_id, assessment_type)
```

```typescript
// TypeScript property test example
import fc from 'fast-check';

describe('CRI Scoring System Properties', () => {
  it('should calculate deterministic composite scores', () => {
    /**
     * Feature: ai-evaluation-system, Property 7: CRI Scoring Configuration and Calculation
     * For any set of assessment scores and CRI configuration parameters, 
     * the composite score calculation should be deterministic.
     */
    fc.assert(fc.property(
      fc.record({
        mcqScore: fc.float({ min: 0, max: 100 }),
        codingScore: fc.float({ min: 0, max: 100 }),
        scenarioScore: fc.float({ min: 0, max: 100 }),
        mfFactor: fc.float({ min: 0.1, max: 2.0 }),
        balanceFactor: fc.float({ min: 0.1, max: 2.0 })
      }),
      (scores) => {
        const result1 = calculateCRIScore(scores);
        const result2 = calculateCRIScore(scores);
        
        expect(result1.compositeScore).toBeCloseTo(result2.compositeScore, 5);
        expect(result1.criScore).toBeCloseTo(result2.criScore, 5);
      }
    ), { numRuns: 100 });
  });
});
```

### Property Test Coverage Matrix

| Property | Test Library | Iterations | Focus Area |
|----------|-------------|------------|------------|
| Assessment Type Routing | Hypothesis | 100 | Session Management |
| Premium Access Control | fast-check | 100 | Authentication |
| Timer Enforcement | Hypothesis | 100 | Session Lifecycle |
| Code Language Support | fast-check | 100 | Execution Engine |
| Anti-Cheat Detection | Hypothesis | 100 | Security Monitoring |
| AI Agent Communication | fast-check | 100 | Agent Orchestration |
| CRI Score Calculation | Hypothesis | 100 | Scoring Algorithm |
| Dashboard Updates | fast-check | 100 | Real-time Systems |
| Leaderboard Ranking | Hypothesis | 100 | Analytics Engine |
| Performance Comparison | fast-check | 100 | Metrics Calculation |
| Admin Access Control | Hypothesis | 100 | Authorization |
| Resume Data Extraction | fast-check | 100 | AI Processing |
| Difficulty Recommendation | Hypothesis | 100 | ML Algorithms |
| News/Job Processing | fast-check | 100 | Data Integration |
| Semantic Job Matching | Hypothesis | 100 | Vector Search |
| Database RLS Enforcement | fast-check | 100 | Security Policies |
| Code Execution Security | Hypothesis | 100 | Container Isolation |
| Performance Requirements | fast-check | 100 | System Performance |
| Data Serialization | Hypothesis | 100 | Data Integrity |
| AI Response Processing | fast-check | 100 | Error Handling |

### Test Environment Configuration

#### Local Development Testing

```yaml
# docker-compose.test.yml
version: '3.8'
services:
  test-database:
    image: supabase/postgres:15.1.0.117
    environment:
      POSTGRES_PASSWORD: test_password
      POSTGRES_DB: ai_eval_test
    ports:
      - "5433:5432"
  
  test-ollama:
    image: ollama/ollama:latest
    volumes:
      - ./test-models:/root/.ollama
    ports:
      - "11435:11434"
  
  test-judge0:
    image: judge0/judge0:1.13.0
    environment:
      REDIS_URL: redis://test-redis:6379
      POSTGRES_HOST: test-database
    ports:
      - "2359:2358"
  
  test-chromadb:
    image: chromadb/chroma:latest
    ports:
      - "8001:8000"
    volumes:
      - ./test-chroma-data:/chroma/chroma
```

#### Continuous Integration Pipeline

```yaml
# .github/workflows/ai-eval-tests.yml
name: AI Evaluation System Tests

on:
  push:
    paths:
      - 'ai-evaluation/**'
      - 'tests/ai-evaluation/**'
  pull_request:
    paths:
      - 'ai-evaluation/**'

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'
      - name: Install dependencies
        run: |
          pip install -r ai-evaluation/requirements.txt
          pip install pytest hypothesis
      - name: Run unit tests
        run: pytest tests/ai-evaluation/unit/ -v
  
  property-tests:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: test_password
          POSTGRES_DB: ai_eval_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    steps:
      - uses: actions/checkout@v3
      - name: Setup test environment
        run: docker-compose -f docker-compose.test.yml up -d
      - name: Run property tests
        run: |
          pytest tests/ai-evaluation/properties/ -v --hypothesis-show-statistics
          npm test -- --testPathPattern=properties
      - name: Cleanup
        run: docker-compose -f docker-compose.test.yml down
  
  integration-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup full test environment
        run: docker-compose -f docker-compose.test.yml up -d
      - name: Wait for services
        run: ./scripts/wait-for-services.sh
      - name: Run integration tests
        run: pytest tests/ai-evaluation/integration/ -v
      - name: Run E2E tests
        run: npm run test:e2e:ai-evaluation
```

### Performance Testing Strategy

#### Load Testing Configuration

```python
# locust_ai_eval.py
from locust import HttpUser, task, between

class AIEvaluationUser(HttpUser):
    wait_time = between(1, 3)
    
    def on_start(self):
        # Login and get premium access
        self.login_response = self.client.post("/api/auth/login", json={
            "email": "test@example.com",
            "password": "test_password"
        })
        self.token = self.login_response.json()["access_token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    @task(3)
    def start_mcq_assessment(self):
        """Test MCQ assessment creation and question loading"""
        response = self.client.post(
            "/api/ai-eval/sessions",
            json={"assessment_type": "mcq", "skill_area": "javascript"},
            headers=self.headers
        )
        if response.status_code == 201:
            session_id = response.json()["session_id"]
            self.client.get(
                f"/api/ai-eval/sessions/{session_id}/questions",
                headers=self.headers
            )
    
    @task(2)
    def submit_code_solution(self):
        """Test code submission and execution"""
        code_submission = {
            "source_code": "def hello_world():\n    return 'Hello, World!'",
            "language": "python",
            "problem_id": "test-problem-1"
        }
        self.client.post(
            "/api/ai-eval/code/submit",
            json=code_submission,
            headers=self.headers
        )
    
    @task(1)
    def view_dashboard(self):
        """Test dashboard analytics loading"""
        self.client.get("/api/ai-eval/dashboard", headers=self.headers)
```

#### Performance Benchmarks

```python
# Performance test requirements
PERFORMANCE_REQUIREMENTS = {
    "api_response_time_95th_percentile": 200,  # milliseconds
    "ai_evaluation_completion_time": 30,       # seconds
    "code_execution_time": 10,                 # seconds
    "vector_search_time": 100,                 # milliseconds
    "dashboard_update_time": 1,                # seconds
    "concurrent_users_supported": 50,          # users
    "database_query_time_95th": 50,           # milliseconds
}

@pytest.mark.performance
def test_api_response_times():
    """Verify API response times meet requirements"""
    response_times = []
    
    for _ in range(100):
        start_time = time.time()
        response = client.get("/api/ai-eval/health")
        end_time = time.time()
        
        response_times.append((end_time - start_time) * 1000)
    
    p95_time = np.percentile(response_times, 95)
    assert p95_time < PERFORMANCE_REQUIREMENTS["api_response_time_95th_percentile"]
```

### Test Data Management

#### Test Data Generation

```python
# test_data_factory.py
import factory
from factory import fuzzy
from datetime import datetime, timedelta

class UserFactory(factory.Factory):
    class Meta:
        model = dict
    
    user_id = factory.Faker('uuid4')
    email = factory.Faker('email')
    has_premium_access = fuzzy.FuzzyChoice([True, False])
    created_at = factory.Faker('date_time_between', 
                              start_date='-1y', 
                              end_date='now')

class AssessmentSessionFactory(factory.Factory):
    class Meta:
        model = dict
    
    session_id = factory.Faker('uuid4')
    user_id = factory.Faker('uuid4')
    assessment_type = fuzzy.FuzzyChoice(['mcq', 'coding', 'scenario'])
    status = fuzzy.FuzzyChoice(['active', 'completed', 'terminated'])
    start_time = factory.Faker('date_time_between', 
                              start_date='-1d', 
                              end_date='now')
    time_limit_minutes = factory.LazyAttribute(
        lambda obj: {'mcq': 20, 'coding': 60, 'scenario': 40}[obj.assessment_type]
    )

class MCQQuestionFactory(factory.Factory):
    class Meta:
        model = dict
    
    question_id = factory.Faker('uuid4')
    question_text = factory.Faker('sentence', nb_words=10)
    options = factory.LazyFunction(
        lambda: [factory.Faker('sentence', nb_words=5).generate() for _ in range(4)]
    )
    correct_answer = fuzzy.FuzzyInteger(0, 3)
    difficulty_score = fuzzy.FuzzyFloat(0.1, 1.0)
    topic_tags = factory.LazyFunction(
        lambda: [factory.Faker('word').generate() for _ in range(3)]
    )
```

This comprehensive testing strategy ensures the AI Evaluation System maintains high quality, performance, and reliability while supporting the zero-cost constraint and premium user experience requirements.