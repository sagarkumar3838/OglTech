# AI Evaluation System Requirements Document

## Introduction

The AI Evaluation System is a premium, isolated assessment platform that provides comprehensive technical evaluation through MCQ, coding, and scenario-based questions. The system leverages 100% free and open-source AI tools including Ollama with Mistral/LLaMA models, ChromaDB for vector storage, and Judge0 CE for code execution. The platform features a LeetCode-style dark interface with real-time AI-powered evaluation, strict anti-cheat measures, and comprehensive analytics dashboards.

## Glossary

- **AI_Evaluation_System**: The complete premium assessment platform with isolated architecture
- **Assessment_Engine**: Core evaluation system handling MCQ, coding, and scenario questions
- **AI_Agent_Orchestrator**: LangChain/LangGraph system managing 8 specialized MCP agents
- **CRI_Scoring_System**: Configurable scoring algorithm with mf_factor and balance_factor parameters
- **Judge0_CE**: Self-hosted code execution engine for programming assessments
- **Ollama_Service**: Local LLM service running Mistral 7B or LLaMA 3.1 models
- **ChromaDB**: Vector database for AI embeddings and semantic search
- **Anti_Cheat_Monitor**: Tab switch and copy-paste detection system
- **Premium_Access_Controller**: Admin-managed boolean flag system for user access
- **Session_Manager**: Assessment session lifecycle and violation tracking system
- **News_Job_Integrator**: RSS feed parser and job matching system
- **Dashboard_Analytics**: Real-time user performance and leaderboard system

## Requirements

### Requirement 1: Premium Assessment Platform

**User Story:** As a premium user, I want access to an AI-powered evaluation system, so that I can receive comprehensive technical assessments with real-time feedback.

#### Acceptance Criteria

1. THE AI_Evaluation_System SHALL provide three distinct assessment types: MCQ, coding, and scenario-based questions
2. WHEN a premium user accesses the system, THE AI_Evaluation_System SHALL verify premium access status through admin-controlled boolean flag
3. THE AI_Evaluation_System SHALL maintain complete isolation from the main application with separate module architecture
4. THE AI_Evaluation_System SHALL use exclusively free and open-source tools with zero recurring costs
5. THE AI_Evaluation_System SHALL implement LeetCode-style dark theme interface with professional design

### Requirement 2: MCQ Assessment Module

**User Story:** As a candidate, I want to complete timed multiple-choice assessments, so that I can demonstrate my theoretical knowledge.

#### Acceptance Criteria

1. THE Assessment_Engine SHALL present exactly 20 multiple-choice questions per MCQ session
2. THE Assessment_Engine SHALL enforce a strict 20-minute time limit for MCQ assessments
3. WHEN the 20-minute timer expires, THE Assessment_Engine SHALL automatically submit the assessment
4. THE Assessment_Engine SHALL prevent question navigation after time expiry
5. THE AI_Agent_Orchestrator SHALL generate contextually relevant MCQ questions using local LLM models

### Requirement 3: Coding Assessment Module

**User Story:** As a developer candidate, I want to solve programming challenges in a professional environment, so that I can showcase my coding abilities.

#### Acceptance Criteria

1. THE Assessment_Engine SHALL present exactly 3 coding problems per coding session
2. THE Assessment_Engine SHALL enforce a strict 60-minute time limit for coding assessments
3. THE Assessment_Engine SHALL provide Monaco Editor with syntax highlighting and code completion
4. THE Judge0_CE SHALL execute submitted code solutions in isolated containers
5. THE Assessment_Engine SHALL support multiple programming languages (Python, JavaScript, Java, C++, Go)
6. THE AI_Agent_Orchestrator SHALL evaluate code quality, efficiency, and correctness using local LLM analysis

### Requirement 4: Scenario Assessment Module

**User Story:** As a candidate, I want to respond to real-world scenario questions, so that I can demonstrate my problem-solving and analytical thinking.

#### Acceptance Criteria

1. THE Assessment_Engine SHALL present exactly 3 scenario-based questions per scenario session
2. THE Assessment_Engine SHALL enforce a strict 40-minute time limit for scenario assessments
3. THE Assessment_Engine SHALL provide rich text editor for long-form responses
4. THE AI_Agent_Orchestrator SHALL analyze scenario responses for depth, relevance, and technical accuracy
5. THE Assessment_Engine SHALL support multimedia scenario presentations (text, images, diagrams)

### Requirement 5: Anti-Cheat Security System

**User Story:** As an administrator, I want comprehensive anti-cheat measures, so that I can ensure assessment integrity and fair evaluation.

#### Acceptance Criteria

1. WHEN a user switches browser tabs during assessment, THE Anti_Cheat_Monitor SHALL detect the violation and log it to ai_eval_warnings table
2. IF tab switching occurs during assessment, THEN THE Session_Manager SHALL immediately wipe the session and force restart
3. WHEN copy-paste operations are detected in coding assessments, THE Anti_Cheat_Monitor SHALL issue warnings
4. IF multiple copy-paste violations occur, THEN THE Session_Manager SHALL restart the coding assessment
5. THE Anti_Cheat_Monitor SHALL track all violation attempts with timestamps and user identification
6. THE Session_Manager SHALL maintain violation history for administrative review

### Requirement 6: AI Agent Architecture

**User Story:** As a system administrator, I want a sophisticated AI agent system, so that I can provide intelligent, contextual assessment evaluation.

#### Acceptance Criteria

1. THE AI_Agent_Orchestrator SHALL manage exactly 8 specialized MCP agents using LangChain and LangGraph
2. THE Ollama_Service SHALL run locally with Mistral 7B or LLaMA 3.1 models for zero-cost operation
3. THE ChromaDB SHALL store vector embeddings for semantic question matching and candidate profiling
4. THE AI_Agent_Orchestrator SHALL coordinate agent communication through standardized MCP protocols
5. WHEN assessment responses are submitted, THE AI_Agent_Orchestrator SHALL distribute evaluation tasks across specialized agents
6. THE AI_Agent_Orchestrator SHALL aggregate agent evaluations into comprehensive candidate profiles

### Requirement 7: CRI Scoring System

**User Story:** As an administrator, I want configurable scoring algorithms, so that I can customize evaluation criteria based on role requirements.

#### Acceptance Criteria

1. THE CRI_Scoring_System SHALL implement configurable mf_factor (mastery factor) parameter for skill weighting
2. THE CRI_Scoring_System SHALL implement configurable balance_factor parameter for assessment type weighting
3. THE CRI_Scoring_System SHALL calculate composite scores across MCQ, coding, and scenario assessments
4. THE CRI_Scoring_System SHALL provide real-time score updates during assessment completion
5. THE CRI_Scoring_System SHALL generate detailed scoring breakdowns with factor explanations
6. WHERE custom scoring profiles are defined, THE CRI_Scoring_System SHALL apply role-specific evaluation criteria

### Requirement 8: Real-time Dashboard Analytics

**User Story:** As a user, I want comprehensive performance dashboards, so that I can track my progress and compare with other candidates.

#### Acceptance Criteria

1. THE Dashboard_Analytics SHALL display real-time user performance metrics across all assessment types
2. THE Dashboard_Analytics SHALL provide interactive leaderboards with anonymized candidate rankings
3. THE Dashboard_Analytics SHALL show skill progression tracking with visual progress indicators
4. THE Dashboard_Analytics SHALL generate performance comparison charts against peer groups
5. THE Dashboard_Analytics SHALL update metrics immediately upon assessment completion
6. THE Dashboard_Analytics SHALL provide exportable performance reports in PDF format

### Requirement 9: Admin Management System

**User Story:** As an administrator, I want comprehensive management tools, so that I can control user access, review assessments, and manage system configuration.

#### Acceptance Criteria

1. THE Premium_Access_Controller SHALL provide admin interface for managing user premium access flags
2. THE Premium_Access_Controller SHALL support bulk user access management operations
3. THE Assessment_Engine SHALL provide admin review interface for completed assessments
4. THE AI_Agent_Orchestrator SHALL provide admin configuration panel for AI model parameters
5. THE CRI_Scoring_System SHALL provide admin interface for scoring factor configuration
6. THE Dashboard_Analytics SHALL provide admin-only system performance and usage analytics

### Requirement 10: Resume Pipeline Integration

**User Story:** As an administrator, I want automated resume processing, so that I can efficiently match candidates with relevant assessments.

#### Acceptance Criteria

1. THE AI_Agent_Orchestrator SHALL parse uploaded resumes using local LLM models
2. THE AI_Agent_Orchestrator SHALL extract skills, experience levels, and technical competencies from resumes
3. THE Assessment_Engine SHALL recommend appropriate assessment difficulty based on resume analysis
4. THE ChromaDB SHALL store resume embeddings for candidate matching and skill clustering
5. THE AI_Agent_Orchestrator SHALL generate assessment customization suggestions based on candidate profiles

### Requirement 11: News and Job Integration System

**User Story:** As a user, I want relevant industry news and job recommendations, so that I can stay informed about opportunities matching my skills.

#### Acceptance Criteria

1. THE News_Job_Integrator SHALL parse RSS feeds from major tech news sources using BeautifulSoup
2. THE News_Job_Integrator SHALL perform web scraping of job boards using DuckDuckGo search integration
3. THE AI_Agent_Orchestrator SHALL match job requirements with user skill profiles using semantic similarity
4. THE News_Job_Integrator SHALL update news and job feeds every 6 hours automatically
5. THE Dashboard_Analytics SHALL display personalized news and job recommendations on user dashboard
6. THE ChromaDB SHALL store job requirement embeddings for improved matching accuracy

### Requirement 12: Database Architecture

**User Story:** As a system architect, I want a robust database schema, so that I can support all system features with proper data isolation and security.

#### Acceptance Criteria

1. THE AI_Evaluation_System SHALL create 12 new database tables with ai_eval_ prefix for complete isolation
2. THE AI_Evaluation_System SHALL implement comprehensive Row Level Security (RLS) policies for all tables
3. THE AI_Evaluation_System SHALL use Supabase free tier with optimized query patterns
4. THE Session_Manager SHALL store assessment sessions with complete audit trails
5. THE Anti_Cheat_Monitor SHALL log all violations to dedicated ai_eval_warnings table
6. THE CRI_Scoring_System SHALL store scoring configurations and historical score data

### Requirement 13: Technical Stack Implementation

**User Story:** As a developer, I want a modern, maintainable technical stack, so that I can build and extend the system efficiently.

#### Acceptance Criteria

1. THE AI_Evaluation_System SHALL use Python FastAPI for backend API development
2. THE AI_Evaluation_System SHALL use React TypeScript with shadcn/ui components for frontend
3. THE AI_Evaluation_System SHALL implement Tailwind CSS with Framer Motion for animations
4. THE Judge0_CE SHALL run in Docker containers for secure code execution
5. THE Ollama_Service SHALL run locally with automatic model management
6. THE ChromaDB SHALL run as embedded database for zero-configuration vector storage

### Requirement 14: Code Execution Security

**User Story:** As a security administrator, I want secure code execution, so that I can prevent malicious code from affecting the system.

#### Acceptance Criteria

1. THE Judge0_CE SHALL execute all submitted code in isolated Docker containers
2. THE Judge0_CE SHALL enforce strict resource limits (CPU, memory, execution time)
3. THE Judge0_CE SHALL prevent network access from executing code
4. THE Judge0_CE SHALL sanitize all code inputs and outputs
5. THE Assessment_Engine SHALL validate code submissions before sending to Judge0_CE
6. THE Judge0_CE SHALL automatically clean up containers after code execution

### Requirement 15: Performance and Scalability

**User Story:** As a system administrator, I want optimal performance, so that I can support multiple concurrent assessments without degradation.

#### Acceptance Criteria

1. THE AI_Evaluation_System SHALL support minimum 50 concurrent assessment sessions
2. THE Assessment_Engine SHALL respond to user interactions within 200ms for 95th percentile
3. THE AI_Agent_Orchestrator SHALL complete assessment evaluations within 30 seconds
4. THE Judge0_CE SHALL execute code submissions within 10 seconds maximum
5. THE ChromaDB SHALL perform vector similarity searches within 100ms
6. THE Dashboard_Analytics SHALL update real-time metrics within 1 second of data changes

### Requirement 16: Parser and Serializer Requirements

**User Story:** As a developer, I want robust data parsing and serialization, so that I can reliably handle assessment data and AI model communications.

#### Acceptance Criteria

1. WHEN assessment data is submitted, THE Assessment_Parser SHALL parse JSON assessment responses into structured Assessment objects
2. WHEN invalid assessment data is provided, THE Assessment_Parser SHALL return descriptive validation errors
3. THE Assessment_Pretty_Printer SHALL format Assessment objects back into valid JSON for storage and transmission
4. FOR ALL valid Assessment objects, parsing then printing then parsing SHALL produce an equivalent object (round-trip property)
5. WHEN AI agent responses are received, THE AI_Response_Parser SHALL parse LLM outputs into structured evaluation data
6. THE AI_Response_Pretty_Printer SHALL format evaluation data for human-readable reports and dashboard display