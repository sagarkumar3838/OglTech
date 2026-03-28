# Skill Evaluation Platform - System Architecture Flow Chart

## 🏗️ High-Level System Architecture

```mermaid
graph TB
    subgraph "Frontend (React + TypeScript)"
        A[Client App] --> B[React Router]
        B --> C[Auth Context]
        B --> D[Theme Context]
        C --> E[Protected Routes]
        E --> F[User Pages]
        E --> G[Admin Pages]
    end
    
    subgraph "Backend (Express.js)"
        H[Express Server] --> I[CORS Middleware]
        I --> J[Rate Limiter]
        J --> K[API Routes]
        K --> L[Services Layer]
    end
    
    subgraph "Database Layer"
        M[Supabase PostgreSQL] --> N[Auth Tables]
        M --> O[Core Tables]
        M --> P[Feature Tables]
        M --> Q[Security Tables]
    end
    
    subgraph "External Services"
        R[AI Providers]
        S[Firebase Hosting]
        T[Render Deployment]
    end
    
    A --> H
    L --> M
    H --> R
    A --> S
    H --> T
```

## � Authentication & Authorization Flow

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client App
    participant AC as Auth Context
    participant SA as Supabase Auth
    participant DB as Database
    
    U->>C: Visit /login
    C->>U: Show login form
    U->>C: Enter credentials
    C->>SA: signIn(email, password)
    SA->>DB: Validate credentials
    DB->>SA: Return user data
    SA->>AC: Set user session
    AC->>C: Update auth state
    C->>U: Redirect to dashboard
    
    Note over U,DB: Protected Route Access
    U->>C: Access protected route
    C->>AC: Check auth state
    alt User authenticated
        AC->>C: Allow access
        C->>U: Show protected content
    else User not authenticated
        AC->>C: Deny access
        C->>U: Redirect to login
    end
```

## 👤 User Journey Flow

```mermaid
graph TD
    A[User Visits Site] --> B{Authenticated?}
    B -->|No| C[Login/Signup Page]
    B -->|Yes| D[Dashboard]
    
    C --> E[Supabase Auth]
    E --> F{Profile Complete?}
    F -->|No| G[Profile Completion]
    F -->|Yes| D
    
    G --> H[Select Career Path]
    H --> D
    
    D --> I[Practice Tests]
    D --> J[View Analytics]
    D --> K[Learning Path]
    D --> L[AI Assistant]
    
    I --> M[Select Skill & Level]
    M --> N[Load Questions]
    N --> O[Take Test]
    O --> P[Submit Answers]
    P --> Q[Generate Scorecard]
    Q --> R[Update Progress]
    R --> S[Show Results]
    
    S --> T{Want Another Test?}
    T -->|Yes| I
    T -->|No| D
```

## 🎯 Practice System Flow

```mermaid
graph LR
    subgraph "Question Types"
        A[MCQ Questions]
        B[Coding Questions]
        C[Scenario Questions]
    end
    
    subgraph "Skill Categories"
        D[Web Development<br/>HTML, CSS, JS, React, Angular, Vue, TypeScript]
        E[Backend<br/>Java, Python, Node.js, C#, PHP, Ruby, Go, Rust]
        F[Database<br/>SQL, Oracle, PostgreSQL, MongoDB, Redis]
        G[Mobile<br/>Kotlin, Swift, Flutter, React Native]
        H[DevOps & Cloud<br/>Docker, Kubernetes, Linux, AWS, Azure, GCP]
        I[Graphics & Game<br/>OpenGL, GLSL, C++, Unity, Unreal]
        J[DevTools<br/>DevTools, Webpack, Git, VSCode]
        K[Testing<br/>Selenium, Jest, Cypress]
    end
    
    subgraph "Difficulty Levels"
        L[Beginner 🌱]
        M[Intermediate 🚀]
        N[Advanced ⭐]
    end
    
    A --> D
    A --> E
    A --> F
    A --> G
    A --> H
    A --> I
    A --> J
    A --> K
    
    D --> L
    D --> M
    D --> N
```

## 📊 CRI (Career Readiness Index) Calculation Flow

```mermaid
graph TD
    A[User Completes Assessment] --> B[Collect Scores]
    
    B --> C[MCQ Score<br/>Knowledge Assessment]
    B --> D[Coding Score<br/>Practical Skills]
    B --> E[Scenario Score<br/>Problem Solving]
    
    C --> F[Technical Score Calculation]
    D --> F
    E --> F
    
    F --> G[Non-Technical Score<br/>Soft Skills Assessment]
    
    F --> H[Final CRI Calculation]
    G --> H
    
    H --> I{CRI >= 70?}
    I -->|Yes| J[Career Qualified ✅]
    I -->|No| K[Needs Improvement ⚠️]
    
    J --> L[Career Recommendations]
    K --> M[Learning Path Suggestions]
    
    L --> N[Update User Progress]
    M --> N
```

## 🔧 Admin System Flow

```mermaid
graph TB
    A[Admin Login] --> B[Admin Dashboard]
    
    B --> C[Overview Tab]
    B --> D[Users Tab]
    B --> E[Questions Tab]
    B --> F[CSV Import Tab]
    
    C --> G[Total Users: 1,234]
    C --> H[Total Questions: 5,678]
    C --> I[Active Users: 456]
    C --> J[Avg Performance: 78%]
    
    D --> K[User List]
    D --> L[Profile Status]
    D --> M[Performance Metrics]
    
    E --> N[Question Analytics]
    E --> O[Difficulty Distribution]
    E --> P[Success Rates]
    
    F --> Q[Upload CSV Files]
    F --> R[Bulk Import Questions]
    F --> S[Import Status Tracking]
    
    Q --> T[Validate CSV Format]
    T --> U{Valid Format?}
    U -->|Yes| V[Import to Database]
    U -->|No| W[Show Error Message]
    
    V --> X[Update Question Bank]
    X --> Y[Notify Admin Success]
```

## 🤖 AI Integration Flow

```mermaid
graph LR
    subgraph "AI Providers"
        A[OpenAI GPT-4]
        B[Anthropic Claude]
        C[Google Gemini]
        D[Groq]
        E[Ollama Local]
    end
    
    subgraph "AI Features"
        F[Question Generation]
        G[Code Evaluation]
        H[Scenario Assessment]
        I[Chat Assistant]
        J[Learning Recommendations]
    end
    
    subgraph "Security & Monitoring"
        K[Rate Limiting]
        L[Usage Tracking]
        M[Cost Monitoring]
        N[Error Handling]
    end
    
    A --> F
    B --> G
    C --> H
    D --> I
    E --> J
    
    F --> K
    G --> L
    H --> M
    I --> N
```

## 🗄️ Database Schema Overview

```mermaid
erDiagram
    auth_users ||--o{ user_profiles : has
    auth_users ||--o{ practice_results : takes
    auth_users ||--o{ user_progress : tracks
    auth_users ||--o{ scorecards : generates
    
    user_profiles ||--o{ user_career_selections : selects
    careers ||--o{ user_career_selections : chosen_by
    
    practice_questions ||--o{ practice_results : answered_in
    skills ||--o{ practice_questions : categorizes
    
    coding_questions ||--o{ user_coding_submissions : submitted_for
    scenario_questions ||--o{ user_scenario_submissions : answered_for
    
    user_progress ||--o{ cri_calculations : calculates
    cri_calculations ||--o{ cri_dimension_scores : breaks_down
    
    auth_users {
        uuid id PK
        string email
        timestamp created_at
    }
    
    user_profiles {
        uuid id PK
        uuid user_id FK
        string display_name
        string avatar_url
        text bio
        boolean profile_complete
    }
    
    practice_questions {
        uuid id PK
        string skill_name
        string level
        text question
        jsonb options
        string correct_answer
        text explanation
        string video_link
        string mdn_link
    }
    
    practice_results {
        uuid id PK
        uuid user_id FK
        string skill
        string level
        decimal score
        integer total_questions
        decimal percentage
        integer time_taken_seconds
        timestamp created_at
    }
    
    careers {
        uuid id PK
        string name
        text description
        jsonb skills
        string icon
        boolean is_active
    }
    
    cri_calculations {
        uuid id PK
        uuid user_id FK
        string skill_name
        decimal mcq_score
        decimal coding_score
        decimal scenario_score
        decimal technical_score
        decimal non_technical_score
        decimal final_cri
        boolean career_qualified
    }
```

## 🚀 Deployment Architecture

```mermaid
graph TB
    subgraph "Development"
        A[Local Development]
        A --> B[Vite Dev Server :5173]
        A --> C[Express Server :5001]
    end
    
    subgraph "Production"
        D[Firebase Hosting]
        E[Render Backend]
        F[Supabase Database]
    end
    
    subgraph "CI/CD Pipeline"
        G[Git Push]
        G --> H[Build Client]
        G --> I[Build Server]
        H --> J[Deploy to Firebase]
        I --> K[Deploy to Render]
    end
    
    B --> D
    C --> E
    C --> F
    E --> F
    
    J --> D
    K --> E
```

## 📱 Responsive Design Flow

```mermaid
graph LR
    A[User Device] --> B{Screen Size?}
    
    B -->|Mobile < 768px| C[Mobile Layout]
    B -->|Tablet 768-1024px| D[Tablet Layout]
    B -->|Desktop > 1024px| E[Desktop Layout]
    
    C --> F[Stack Navigation]
    C --> G[Single Column]
    C --> H[Touch Optimized]
    
    D --> I[Collapsible Sidebar]
    D --> J[Two Column Grid]
    D --> K[Hybrid Navigation]
    
    E --> L[Full Sidebar]
    E --> M[Multi Column Grid]
    E --> N[Hover Interactions]
```

## 🔒 Security & Performance Flow

```mermaid
graph TD
    A[User Request] --> B[CORS Check]
    B --> C[Rate Limiting]
    C --> D[Authentication Check]
    D --> E[Authorization Check]
    E --> F[Input Validation]
    F --> G[Process Request]
    G --> H[Database Query]
    H --> I[Response Sanitization]
    I --> J[Send Response]
    
    subgraph "Security Monitoring"
        K[Security Events Log]
        L[Blocked IPs]
        M[Rate Limit Tracking]
        N[Audit Trail]
    end
    
    B --> K
    C --> L
    C --> M
    G --> N
```

## 📈 Analytics & Monitoring Flow

```mermaid
graph LR
    subgraph "User Actions"
        A[Login Events]
        B[Test Completions]
        C[Score Updates]
        D[Career Selections]
    end
    
    subgraph "System Metrics"
        E[API Response Times]
        F[Database Performance]
        G[Error Rates]
        H[AI Usage Stats]
    end
    
    subgraph "Business Intelligence"
        I[User Engagement]
        J[Skill Popularity]
        K[Performance Trends]
        L[Career Path Analytics]
    end
    
    A --> I
    B --> J
    C --> K
    D --> L
    
    E --> I
    F --> J
    G --> K
    H --> L
```

---

## 🎯 Key System Features Summary

### Core Functionality
- **Multi-skill Assessment**: 45+ technologies across 10 categories
- **Adaptive Difficulty**: Beginner → Intermediate → Advanced progression
- **Real-time Scoring**: Instant feedback with explanations
- **Career Guidance**: AI-powered career recommendations
- **Progress Tracking**: Comprehensive analytics dashboard

### Advanced Features
- **CRI Calculation**: Multi-dimensional career readiness scoring
- **AI Integration**: Multiple AI providers for enhanced evaluation
- **Admin Portal**: Complete management interface
- **Security**: Rate limiting, audit trails, RLS policies
- **Responsive Design**: Mobile-first approach with glassmorphism UI

### Technical Excellence
- **Type Safety**: Full TypeScript implementation
- **Modern Stack**: React 18, Express.js, Supabase
- **Performance**: Optimized queries, caching, lazy loading
- **Scalability**: Microservices architecture, horizontal scaling ready
- **Maintainability**: Clean code, comprehensive documentation

This flow chart provides a complete overview of the skill evaluation platform's architecture, user flows, and system interactions.