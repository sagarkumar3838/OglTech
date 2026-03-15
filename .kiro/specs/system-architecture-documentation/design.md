# Design Document: System Architecture Documentation

## Overview

This design document specifies the structure, content, and implementation approach for comprehensive system architecture documentation for the Skill Evaluation Platform. The documentation will serve as the single source of truth for understanding the system's design, components, data flows, and deployment strategies.

### Purpose

The architecture documentation system will:
- Provide clear, visual representations of system architecture at multiple levels (Context, Container, Component, Code)
- Document all major components, their responsibilities, and interactions
- Serve as onboarding material for new developers
- Maintain synchronization with the evolving codebase
- Support decision-making through Architecture Decision Records (ADRs)
- Enable efficient debugging and troubleshooting

### Scope

This design covers:
- Documentation file structure and organization
- Mermaid diagram specifications for all architectural views
- Content templates and conventions
- Cross-referencing and navigation system
- Maintenance and update workflows
- Automated validation approaches

### Out of Scope

- Automated diagram generation from code (future enhancement)
- Interactive documentation website (future enhancement)
- API documentation generation tools (covered separately)

## Architecture

### Documentation Structure

The architecture documentation will be organized in a hierarchical structure within the repository:

```
docs/
├── architecture/
│   ├── README.md                          # Main index and overview
│   ├── 01-context/
│   │   ├── system-context.md              # C4 Context diagram
│   │   └── external-dependencies.md       # External systems
│   ├── 02-containers/
│   │   ├── container-overview.md          # C4 Container diagram
│   │   ├── frontend-container.md          # Frontend details
│   │   ├── backend-container.md           # Backend details
│   │   └── database-container.md          # Database details
│   ├── 03-components/
│   │   ├── frontend-components.md         # Frontend component architecture
│   │   ├── backend-services.md            # Backend service architecture
│   │   ├── state-management.md            # State management patterns
│   │   └── routing.md                     # Routing structure
│   ├── 04-data-flows/
│   │   ├── authentication-flow.md         # Auth sequence diagrams
│   │   ├── evaluation-flow.md             # Evaluation sequence diagrams
│   │   ├── practice-flow.md               # Practice question flow
│   │   └── ai-integration-flow.md         # AI provider integration
│   ├── 05-database/
│   │   ├── schema-overview.md             # ER diagram and overview
│   │   ├── tables/                        # Individual table documentation
│   │   │   ├── users.md
│   │   │   ├── questions.md
│   │   │   ├── evaluations.md
│   │   │   └── ...
│   │   ├── rls-policies.md                # Row Level Security
│   │   └── indexes.md                     # Database indexes
│   ├── 06-api/
│   │   ├── api-overview.md                # API architecture
│   │   ├── endpoints/                     # Endpoint documentation
│   │   │   ├── auth.md
│   │   │   ├── questions.md
│   │   │   ├── evaluations.md
│   │   │   └── ...
│   │   └── versioning.md                  # API versioning strategy
│   ├── 07-security/
│   │   ├── authentication.md              # Auth mechanisms
│   │   ├── authorization.md               # Authorization patterns
│   │   ├── encryption.md                  # Data encryption
│   │   └── security-headers.md            # Security configuration
│   ├── 08-deployment/
│   │   ├── deployment-overview.md         # Deployment diagram
│   │   ├── ci-cd.md                       # CI/CD pipeline
│   │   ├── environments.md                # Environment configs
│   │   └── rollback.md                    # Rollback procedures
│   ├── 09-performance/
│   │   ├── performance-overview.md        # Performance characteristics
│   │   ├── caching.md                     # Caching strategies
│   │   ├── scaling.md                     # Scaling approaches
│   │   └── optimization.md                # Query optimization
│   ├── 10-integrations/
│   │   ├── supabase.md                    # Supabase integration
│   │   ├── ai-providers.md                # AI provider integration
│   │   ├── web-speech-api.md              # Voice input integration
│   │   └── third-party-libraries.md       # Library integrations
│   ├── 11-adrs/
│   │   ├── README.md                      # ADR index
│   │   ├── 001-supabase-over-firebase.md
│   │   ├── 002-react-typescript.md
│   │   ├── 003-tailwind-daisyui.md
│   │   ├── 004-mermaid-diagrams.md
│   │   ├── 005-ai-provider-strategy.md
│   │   └── template.md                    # ADR template
│   ├── 12-onboarding/
│   │   ├── getting-started.md             # Quick start guide
│   │   ├── prerequisites.md               # Required knowledge/tools
│   │   ├── local-setup.md                 # Development setup
│   │   ├── workflows.md                   # Common workflows
│   │   ├── code-organization.md           # Code structure
│   │   ├── testing.md                     # Testing guide
│   │   └── debugging.md                   # Debugging guide
│   ├── glossary.md                        # Term definitions
│   ├── maintenance.md                     # Documentation maintenance
│   └── version-history.md                 # Documentation versions
└── diagrams/
    ├── exports/                           # PNG exports for fallback
    └── styles/                            # Mermaid theme configurations
```

### Diagram System Architecture

#### Mermaid Diagram Conventions

All diagrams will use Mermaid syntax with consistent styling:

**Color Palette:**
- Primary (System): `#4F46E5` (brand indigo)
- External Systems: `#6366F1` (light indigo)
- Frontend: `#22D3EE` (accent cyan)
- Backend: `#16A34A` (success green)
- Database: `#F59E0B` (warning amber)
- Security: `#EF4444` (danger red)

**Diagram Types:**
1. **C4 Context Diagrams**: System boundary and external dependencies
2. **C4 Container Diagrams**: Major application containers
3. **C4 Component Diagrams**: Internal component structure
4. **Sequence Diagrams**: Data flows and interactions
5. **Entity-Relationship Diagrams**: Database schema
6. **Deployment Diagrams**: Infrastructure and deployment
7. **Flowcharts**: Decision flows and algorithms

#### Dark Mode Compatibility

All Mermaid diagrams will use the `%%{init: {'theme':'base'}}%%` directive with custom theme variables that work in both light and dark modes:

```mermaid
%%{init: {'theme':'base', 'themeVariables': {
  'primaryColor':'#4F46E5',
  'primaryTextColor':'#fff',
  'primaryBorderColor':'#312E81',
  'lineColor':'#6366F1',
  'secondaryColor':'#22D3EE',
  'tertiaryColor':'#16A34A'
}}}%%
```



## Components and Interfaces

### Documentation Components

#### 1. Main Index (README.md)

**Purpose**: Entry point for all architecture documentation

**Structure**:
- Executive summary of system architecture
- Quick navigation to all major sections
- Visual overview (high-level C4 Context diagram)
- Links to getting started guide
- Recent updates and version information

**Interface**:
```markdown
# System Architecture Documentation

## Quick Links
- [System Context](01-context/system-context.md)
- [Container Architecture](02-containers/container-overview.md)
- [Component Details](03-components/)
- [Data Flows](04-data-flows/)
- [Database Schema](05-database/schema-overview.md)
- [API Documentation](06-api/api-overview.md)
- [Security](07-security/)
- [Deployment](08-deployment/deployment-overview.md)
- [Performance](09-performance/performance-overview.md)
- [Integrations](10-integrations/)
- [Architecture Decisions](11-adrs/)
- [Developer Onboarding](12-onboarding/getting-started.md)

## System Overview
[C4 Context Diagram]

## Technology Stack
- Frontend: React 18 + TypeScript + Vite
- Backend: Supabase (PostgreSQL + Auth + Storage)
- Styling: Tailwind CSS + DaisyUI + shadcn/ui
- Deployment: Firebase Hosting (Frontend), Supabase Cloud (Backend)
```

#### 2. C4 Context Diagram Component

**Purpose**: Show system boundary and external dependencies

**Mermaid Template**:
```mermaid
%%{init: {'theme':'base', 'themeVariables': {
  'primaryColor':'#4F46E5',
  'primaryTextColor':'#fff',
  'primaryBorderColor':'#312E81',
  'lineColor':'#6366F1',
  'secondaryColor':'#22D3EE',
  'tertiaryColor':'#16A34A'
}}}%%
C4Context
    title System Context Diagram - Skill Evaluation Platform
    
    Person(user, "User", "Developer seeking skill evaluation")
    Person(admin, "Administrator", "Platform administrator")
    
    System(platform, "Skill Evaluation Platform", "Provides technical skill assessments and career guidance")
    
    System_Ext(supabase, "Supabase", "Database, Authentication, Storage")
    System_Ext(ai_providers, "AI Providers", "OpenAI, Anthropic, Groq")
    System_Ext(firebase, "Firebase Hosting", "Static asset hosting and CDN")
    System_Ext(github, "GitHub", "Source code repository and CI/CD")
    
    Rel(user, platform, "Uses", "HTTPS")
    Rel(admin, platform, "Manages", "HTTPS")
    Rel(platform, supabase, "Stores data, authenticates users", "HTTPS/PostgreSQL")
    Rel(platform, ai_providers, "Generates questions, analyzes results", "HTTPS/REST")
    Rel(platform, firebase, "Serves static assets", "HTTPS")
    Rel(github, platform, "Deploys", "GitHub Actions")
```

#### 3. C4 Container Diagram Component

**Purpose**: Show major application containers and their interactions

**Mermaid Template**:
```mermaid
%%{init: {'theme':'base', 'themeVariables': {
  'primaryColor':'#4F46E5',
  'primaryTextColor':'#fff',
  'primaryBorderColor':'#312E81',
  'lineColor':'#6366F1',
  'secondaryColor':'#22D3EE',
  'tertiaryColor':'#16A34A'
}}}%%
C4Container
    title Container Diagram - Skill Evaluation Platform
    
    Person(user, "User", "Developer")
    
    Container_Boundary(platform, "Skill Evaluation Platform") {
        Container(spa, "Single Page Application", "React 18 + TypeScript", "Provides user interface")
        Container(api, "API Services", "Supabase Client + Edge Functions", "Handles business logic")
        ContainerDb(db, "Database", "PostgreSQL", "Stores user data, questions, evaluations")
        Container(storage, "File Storage", "Supabase Storage", "Stores media files")
    }
    
    System_Ext(ai, "AI Providers", "Question generation and analysis")
    System_Ext(cdn, "Firebase CDN", "Content delivery")
    
    Rel(user, spa, "Uses", "HTTPS")
    Rel(spa, api, "Makes API calls", "HTTPS/REST")
    Rel(api, db, "Reads/Writes", "PostgreSQL Protocol")
    Rel(api, storage, "Stores/Retrieves files", "HTTPS")
    Rel(api, ai, "Generates content", "HTTPS/REST")
    Rel(cdn, spa, "Delivers", "HTTPS")
```

#### 4. Component Diagram Component

**Purpose**: Show internal component structure

**Mermaid Template** (Frontend):
```mermaid
%%{init: {'theme':'base', 'themeVariables': {
  'primaryColor':'#22D3EE',
  'primaryTextColor':'#fff',
  'primaryBorderColor':'#0891B2',
  'lineColor':'#6366F1'
}}}%%
graph TB
    subgraph "Frontend Application"
        App[App Component]
        Router[React Router]
        Auth[Auth Context]
        Theme[Theme Context]
        
        subgraph "Pages"
            Home[Home Page]
            Login[Login Page]
            Dashboard[Dashboard Page]
            Practice[Practice Page]
            Evaluation[Evaluation Page]
            Scorecard[Scorecard Page]
        end
        
        subgraph "Components"
            Nav[Navigation]
            Footer[Footer]
            UI[UI Components]
        end
        
        subgraph "Services"
            AuthService[Auth Service]
            QuestionService[Question Service]
            EvalService[Evaluation Service]
            MediaService[Media Service]
        end
    end
    
    App --> Router
    App --> Auth
    App --> Theme
    Router --> Home
    Router --> Login
    Router --> Dashboard
    Router --> Practice
    Router --> Evaluation
    Router --> Scorecard
    Home --> Nav
    Home --> Footer
    Practice --> UI
    Evaluation --> UI
    Dashboard --> QuestionService
    Practice --> QuestionService
    Evaluation --> EvalService
    Login --> AuthService
    Dashboard --> MediaService
```

#### 5. Sequence Diagram Component

**Purpose**: Document data flows and interactions

**Mermaid Template** (Authentication Flow):
```mermaid
%%{init: {'theme':'base', 'themeVariables': {
  'actorBkg':'#4F46E5',
  'actorBorder':'#312E81',
  'actorTextColor':'#fff',
  'signalColor':'#6366F1',
  'signalTextColor':'#1E293B'
}}}%%
sequenceDiagram
    actor User
    participant UI as Frontend
    participant Auth as Auth Service
    participant Supabase as Supabase Auth
    participant DB as Database
    
    User->>UI: Enter credentials
    UI->>Auth: login(email, password)
    Auth->>Supabase: signInWithPassword()
    
    alt Valid Credentials
        Supabase->>DB: Verify user
        DB-->>Supabase: User data
        Supabase-->>Auth: Session + JWT
        Auth-->>UI: User object
        UI-->>User: Redirect to Dashboard
    else Invalid Credentials
        Supabase-->>Auth: Error
        Auth-->>UI: Error message
        UI-->>User: Show error
    end
    
    Note over UI,Supabase: JWT stored in localStorage
    Note over UI,Supabase: Auto-refresh on expiry
```

#### 6. Entity-Relationship Diagram Component

**Purpose**: Document database schema

**Mermaid Template**:
```mermaid
%%{init: {'theme':'base', 'themeVariables': {
  'primaryColor':'#F59E0B',
  'primaryTextColor':'#fff',
  'primaryBorderColor':'#D97706',
  'lineColor':'#6366F1'
}}}%%
erDiagram
    users ||--o{ user_profiles : has
    users ||--o{ evaluations : creates
    users ||--o{ submissions : submits
    users ||--o{ scorecards : receives
    users ||--o{ user_progress : tracks
    
    evaluations ||--o{ questions : contains
    evaluations ||--o{ submissions : receives
    
    submissions ||--|| scorecards : generates
    
    questions }o--|| skills : belongs_to
    questions }o--|| topics : covers
    
    careers ||--o{ career_paths : defines
    career_paths ||--o{ skills : requires
    
    users {
        uuid id PK
        string email UK
        timestamp created_at
        timestamp last_sign_in
    }
    
    user_profiles {
        uuid id PK
        uuid user_id FK
        string full_name
        jsonb preferences
    }
    
    evaluations {
        uuid id PK
        uuid user_id FK
        string skill_name
        string difficulty_level
        jsonb questions
        timestamp created_at
    }
    
    questions {
        uuid id PK
        string skill_name
        string difficulty_level
        string question_type
        text question_text
        jsonb options
        jsonb correct_answer
        text explanation
    }
    
    submissions {
        uuid id PK
        uuid evaluation_id FK
        uuid user_id FK
        jsonb answers
        integer score
        timestamp submitted_at
    }
    
    scorecards {
        uuid id PK
        uuid submission_id FK
        uuid user_id FK
        jsonb analysis
        jsonb recommendations
        timestamp created_at
    }
```

#### 7. Deployment Diagram Component

**Purpose**: Show infrastructure and deployment architecture

**Mermaid Template**:
```mermaid
%%{init: {'theme':'base', 'themeVariables': {
  'primaryColor':'#16A34A',
  'primaryTextColor':'#fff',
  'primaryBorderColor':'#15803D',
  'lineColor':'#6366F1'
}}}%%
graph TB
    subgraph "Developer Workstation"
        Dev[Developer]
        Git[Git]
    end
    
    subgraph "GitHub"
        Repo[Repository]
        Actions[GitHub Actions]
    end
    
    subgraph "Firebase"
        Hosting[Firebase Hosting]
        CDN[Global CDN]
    end
    
    subgraph "Supabase Cloud"
        DB[(PostgreSQL Database)]
        Auth[Auth Service]
        Storage[Storage Service]
        Edge[Edge Functions]
    end
    
    subgraph "AI Providers"
        OpenAI[OpenAI API]
        Anthropic[Anthropic API]
        Groq[Groq API]
    end
    
    subgraph "Users"
        Browser[Web Browser]
    end
    
    Dev -->|Push| Git
    Git -->|Trigger| Repo
    Repo -->|Run| Actions
    Actions -->|Deploy Frontend| Hosting
    Actions -->|Deploy Functions| Edge
    Hosting -->|Distribute| CDN
    Browser -->|Request| CDN
    Browser -->|API Calls| Edge
    Edge -->|Query| DB
    Edge -->|Authenticate| Auth
    Edge -->|Store/Retrieve| Storage
    Edge -->|Generate| OpenAI
    Edge -->|Generate| Anthropic
    Edge -->|Generate| Groq
```

### Documentation Templates

#### ADR Template

```markdown
# ADR-XXX: [Title]

## Status
[Proposed | Accepted | Deprecated | Superseded]

## Context
[Describe the context and problem statement]

## Decision
[Describe the decision that was made]

## Consequences

### Positive
- [Benefit 1]
- [Benefit 2]

### Negative
- [Drawback 1]
- [Drawback 2]

### Neutral
- [Neutral consequence 1]

## Alternatives Considered

### Alternative 1: [Name]
- **Pros**: [List pros]
- **Cons**: [List cons]
- **Why not chosen**: [Explanation]

### Alternative 2: [Name]
- **Pros**: [List pros]
- **Cons**: [List cons]
- **Why not chosen**: [Explanation]

## References
- [Link to relevant documentation]
- [Link to discussion]

## Metadata
- **Date**: YYYY-MM-DD
- **Author**: [Name]
- **Reviewers**: [Names]
- **Related ADRs**: [Links]
```

#### Table Documentation Template

```markdown
# Table: [table_name]

## Purpose
[Brief description of what this table stores]

## Schema

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique identifier |
| created_at | timestamp | DEFAULT now() | Creation timestamp |
| ... | ... | ... | ... |

## Relationships

### Foreign Keys
- `column_name` → `other_table.id`: [Description of relationship]

### Referenced By
- `other_table.column_name`: [Description of reverse relationship]

## Indexes

| Index Name | Columns | Type | Purpose |
|------------|---------|------|---------|
| idx_table_column | (column) | btree | [Purpose] |

## Row Level Security (RLS)

### Policies

#### Policy: [policy_name]
- **Operation**: SELECT | INSERT | UPDATE | DELETE
- **Role**: authenticated | anon | service_role
- **Condition**: 
```sql
[SQL condition]
```
- **Purpose**: [Why this policy exists]

## Example Queries

### Query 1: [Description]
```sql
SELECT ...
FROM [table_name]
WHERE ...;
```

### Query 2: [Description]
```sql
INSERT INTO [table_name] (...)
VALUES (...);
```

## JSONB Field Structures

### Field: [field_name]
```typescript
interface FieldStructure {
  property1: string;
  property2: number;
  nested: {
    subProperty: boolean;
  };
}
```

## Notes
- [Important note 1]
- [Important note 2]
```

#### API Endpoint Documentation Template

```markdown
# Endpoint: [HTTP_METHOD] /api/[path]

## Purpose
[Brief description of what this endpoint does]

## Authentication
- **Required**: Yes | No
- **Type**: Bearer Token (JWT)
- **Roles**: authenticated | admin | service_role

## Rate Limiting
- **Limit**: [X] requests per [time period]
- **Scope**: per user | per IP | global

## Request

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | uuid | Yes | [Description] |

### Query Parameters
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| limit | integer | No | 10 | [Description] |

### Request Body
```typescript
interface RequestBody {
  field1: string;
  field2: number;
  optional?: boolean;
}
```

### Example Request
```bash
curl -X POST https://api.example.com/api/endpoint \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "field1": "value",
    "field2": 42
  }'
```

## Response

### Success Response (200 OK)
```typescript
interface SuccessResponse {
  data: {
    id: string;
    result: string;
  };
  message: string;
}
```

### Example Success Response
```json
{
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "result": "success"
  },
  "message": "Operation completed successfully"
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "error": "Invalid request",
  "details": "field1 is required"
}
```

#### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "details": "Invalid or expired token"
}
```

#### 429 Too Many Requests
```json
{
  "error": "Rate limit exceeded",
  "details": "Try again in 60 seconds"
}
```

#### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "details": "An unexpected error occurred"
}
```

## Implementation Notes
- [Note 1]
- [Note 2]

## Related Endpoints
- [GET /api/related](./related.md)
- [POST /api/another](./another.md)
```



## Data Models

### Documentation Metadata Model

Each documentation file will include frontmatter metadata:

```yaml
---
title: "Document Title"
category: "context | containers | components | data-flows | database | api | security | deployment | performance | integrations | adrs | onboarding"
version: "1.0.0"
last_updated: "2024-01-30"
author: "Author Name"
reviewers: ["Reviewer 1", "Reviewer 2"]
status: "draft | review | approved | deprecated"
related_docs:
  - "path/to/related/doc.md"
  - "path/to/another/doc.md"
tags: ["tag1", "tag2", "tag3"]
---
```

### Diagram Metadata Model

Each diagram will include metadata as Mermaid comments:

```mermaid
%% Diagram: System Context
%% Version: 1.0.0
%% Last Updated: 2024-01-30
%% Author: Author Name
%% Description: Shows the system boundary and external dependencies
%%{init: {'theme':'base', 'themeVariables': {...}}}%%
[diagram content]
```

### Cross-Reference Model

Cross-references will use a consistent format:

```markdown
See also:
- [Related Topic](../path/to/topic.md) - Brief description
- [Another Topic](../path/to/another.md#section) - Brief description

Related Code:
- [`client/src/components/Component.tsx`](../../client/src/components/Component.tsx) - Component implementation
- [`server/src/services/service.ts`](../../server/src/services/service.ts) - Service implementation

Related ADRs:
- [ADR-001: Decision Title](../11-adrs/001-decision.md) - Why this decision was made
```

### Code Example Model

Code examples will follow this structure:

```markdown
### Example: [Title]

**Purpose**: [What this example demonstrates]

**Prerequisites**: [What you need to know/have]

```typescript
// Step 1: [Description]
const example = {
  property: 'value'
};

// Step 2: [Description]
function doSomething(param: string): void {
  // Implementation with explanatory comments
  console.log(param);
}

// Step 3: [Description]
doSomething(example.property);
```

**Expected Output**:
```
value
```

**Common Pitfalls**:
- [Pitfall 1]: [How to avoid]
- [Pitfall 2]: [How to avoid]

**See Also**: [Related examples or documentation]
```

### Table of Contents Model

Each major documentation file will include a table of contents:

```markdown
## Table of Contents

- [Overview](#overview)
- [Section 1](#section-1)
  - [Subsection 1.1](#subsection-11)
  - [Subsection 1.2](#subsection-12)
- [Section 2](#section-2)
- [Examples](#examples)
- [References](#references)
```

### Glossary Entry Model

Glossary entries will follow this format:

```markdown
### Term Name

**Definition**: [Clear, concise definition]

**Context**: [Where/how this term is used in the system]

**Example**: [Usage example]

**Related Terms**: [Links to related glossary entries]

**See Also**: [Links to relevant documentation]
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, I've identified the following redundancies and consolidations:

**Redundancy Analysis**:
1. Multiple criteria about "specific documentation content exists" (e.g., 1.4, 1.5, 2.5, 2.6) can be consolidated into a single property about documentation completeness
2. Criteria about diagram format (2.7, 3.6, 13.1) are redundant and can be combined into one property about Mermaid usage
3. Criteria about documentation completeness for similar entities (2.3, 2.4, 4.2, 5.1) can be consolidated into a property about entity documentation coverage
4. Multiple criteria about having examples (4.7, 5.6, 15.1-15.5) can be consolidated into a property about example coverage

**Consolidated Properties**:
- Instead of separate properties for each diagram type, one property validates all diagrams use Mermaid
- Instead of separate properties for each documentation section, one property validates required sections exist
- Instead of separate properties for each entity type, one property validates all entities are documented

### Property 1: All diagrams use Mermaid syntax

*For any* diagram in the architecture documentation, it should be written in Mermaid syntax (not embedded images or other formats)

**Validates: Requirements 2.7, 3.6, 4.1, 13.1**

### Property 2: All major system entities are documented

*For any* major system entity (React component, API service, database table, API endpoint), there should exist corresponding documentation describing its purpose and interface

**Validates: Requirements 2.3, 2.4, 4.2, 5.1**

### Property 3: All documentation files include required metadata

*For any* documentation file in the architecture documentation, it should include frontmatter with title, category, version, last_updated, and author fields

**Validates: Requirements 12.3, 12.7**

### Property 4: All data flows identify transformations and validations

*For any* documented data flow, the documentation should identify all data transformation points and validation steps in that flow

**Validates: Requirements 3.7**

### Property 5: All database tables document RLS policies

*For any* database table in the schema, the table documentation should include all Row Level Security policies for that table

**Validates: Requirements 4.4**

### Property 6: All database tables document foreign key relationships

*For any* database table with foreign keys, the table documentation should list all foreign key relationships and their purposes

**Validates: Requirements 4.3**

### Property 7: All database tables document indexes

*For any* database table with indexes, the table documentation should list all indexes and their purposes

**Validates: Requirements 4.5**

### Property 8: All JSONB fields document their structure

*For any* database column of type JSONB, the table documentation should include a TypeScript interface or JSON schema defining the field structure

**Validates: Requirements 4.6**

### Property 9: All API endpoints document request and response schemas

*For any* API endpoint, the endpoint documentation should include both request schema and response schema definitions

**Validates: Requirements 5.2**

### Property 10: All API endpoints document authentication requirements

*For any* API endpoint, the endpoint documentation should specify authentication requirements (required/not required, token type, roles)

**Validates: Requirements 5.3**

### Property 11: All API endpoints document error responses

*For any* API endpoint, the endpoint documentation should list all possible error status codes and their response formats

**Validates: Requirements 5.4**

### Property 12: All ADRs follow the template format

*For any* Architecture Decision Record, it should include all required sections: Status, Context, Decision, Consequences, Alternatives Considered, and References

**Validates: Requirements 9.2, 9.8**

### Property 13: All diagrams are compatible with light and dark modes

*For any* Mermaid diagram, it should use the base theme with custom theme variables that render correctly in both light and dark modes

**Validates: Requirements 13.3**

### Property 14: All diagrams include source code

*For any* diagram in the documentation, the Mermaid source code should be included in the markdown file (not just a PNG image)

**Validates: Requirements 13.4**

### Property 15: Complex diagrams include PNG fallbacks

*For any* diagram with more than 20 nodes or 30 edges, a PNG export should be included as a fallback

**Validates: Requirements 13.5**

### Property 16: All documentation uses consistent heading hierarchy

*For any* documentation file, heading levels should be used consistently (no skipping levels, proper nesting)

**Validates: Requirements 14.2**

### Property 17: All documentation includes cross-references to related sections

*For any* documentation section that references concepts from other sections, it should include explicit cross-reference links to those sections

**Validates: Requirements 14.3**

### Property 18: All documentation includes links to relevant code files

*For any* documentation section describing a component or service, it should include links to the relevant source code files

**Validates: Requirements 14.4**

### Property 19: Multi-file documentation includes breadcrumb navigation

*For any* documentation file in a multi-file section, it should include breadcrumb navigation showing its location in the hierarchy

**Validates: Requirements 14.7**

### Property 20: All code examples include syntax highlighting

*For any* code block in the documentation, it should specify a language identifier for syntax highlighting

**Validates: Requirements 15.6**

### Property 21: All code examples include explanatory comments

*For any* code example longer than 5 lines, it should include inline comments explaining the key steps

**Validates: Requirements 15.7**

### Property 22: All environments are documented

*For any* deployment environment (development, staging, production), there should be documentation describing its configuration and purpose

**Validates: Requirements 7.3**

### Property 23: All components have documented deployment steps

*For any* deployable component (frontend, backend, database migrations), there should be documentation listing the deployment steps

**Validates: Requirements 7.5**

### Property 24: All third-party libraries are documented

*For any* major third-party library used in the codebase (Radix UI, Framer Motion, GSAP, etc.), there should be documentation describing its integration and usage

**Validates: Requirements 11.5**

### Property 25: Known vulnerabilities document mitigation strategies

*For any* documented security vulnerability, the documentation should include mitigation strategies or workarounds

**Validates: Requirements 6.8**

### Property 26: Firebase integration is documented if used

*If* Firebase is used in the system, then the integration architecture should be documented

**Validates: Requirements 11.3**

### Property 27: All key files and directories are linked with explanations

*For any* key file or directory mentioned in the onboarding documentation, there should be a link to that file/directory with an explanation of its purpose

**Validates: Requirements 10.8**



## Error Handling

### Documentation Validation Errors

#### Missing Required Sections

**Error**: Documentation file missing required sections (e.g., Overview, Purpose, Examples)

**Detection**: Automated script scans markdown files for required headings

**Handling**:
1. CI/CD pipeline fails with clear error message
2. Error message lists missing sections
3. Provides link to template or example
4. Blocks merge until resolved

**Example Error Message**:
```
❌ Documentation Validation Failed

File: docs/architecture/05-database/tables/users.md
Missing required sections:
  - ## Relationships
  - ## Example Queries

Please add these sections or see template at:
docs/architecture/05-database/tables/template.md
```

#### Invalid Mermaid Syntax

**Error**: Mermaid diagram contains syntax errors

**Detection**: Mermaid CLI validation in CI/CD pipeline

**Handling**:
1. CI/CD pipeline fails with syntax error details
2. Error message shows line number and issue
3. Provides link to Mermaid documentation
4. Suggests using Mermaid Live Editor for debugging

**Example Error Message**:
```
❌ Mermaid Validation Failed

File: docs/architecture/01-context/system-context.md
Line 15: Unexpected token 'Sytem' (did you mean 'System'?)

Validate your diagram at: https://mermaid.live
```

#### Broken Cross-References

**Error**: Link to another documentation file or code file is broken

**Detection**: Link checker script in CI/CD pipeline

**Handling**:
1. CI/CD pipeline fails with list of broken links
2. Error message shows source file and broken link
3. Suggests possible corrections if similar paths exist
4. Provides option to mark as external link

**Example Error Message**:
```
❌ Link Validation Failed

File: docs/architecture/03-components/frontend-components.md
Broken link: [Auth Service](../../services/auth.md)
Target file does not exist.

Did you mean: ../../server/src/services/authService.ts?
```

#### Missing Diagram Metadata

**Error**: Diagram missing required metadata comments

**Detection**: Regex pattern matching in validation script

**Handling**:
1. Warning (not blocking) in CI/CD pipeline
2. Lists diagrams missing metadata
3. Provides template for metadata comments

**Example Warning Message**:
```
⚠️  Diagram Metadata Warning

File: docs/architecture/04-data-flows/authentication-flow.md
Diagram missing metadata comments (version, author, description)

Add metadata like:
%% Diagram: Authentication Flow
%% Version: 1.0.0
%% Last Updated: 2024-01-30
%% Author: Your Name
```

#### Inconsistent Heading Hierarchy

**Error**: Documentation skips heading levels (e.g., H2 to H4)

**Detection**: Markdown linter in CI/CD pipeline

**Handling**:
1. Warning (not blocking) in CI/CD pipeline
2. Shows location of inconsistent headings
3. Suggests proper hierarchy

**Example Warning Message**:
```
⚠️  Heading Hierarchy Warning

File: docs/architecture/06-api/endpoints/auth.md
Line 45: Heading level skipped (H2 → H4)

Current:
## Request
#### Path Parameters

Should be:
## Request
### Path Parameters
```

### Documentation Maintenance Errors

#### Outdated Documentation

**Error**: Code changes without corresponding documentation updates

**Detection**: 
1. Git hooks check for code changes in specific directories
2. Requires documentation update confirmation
3. Optional: AI-powered diff analysis to detect semantic changes

**Handling**:
1. Pre-commit hook prompts developer
2. Developer confirms documentation is updated or not needed
3. If needed, provides checklist of potentially affected docs
4. Adds label to PR for documentation review

**Example Prompt**:
```
⚠️  Code Changes Detected

You modified: client/src/services/authService.ts

Potentially affected documentation:
  - docs/architecture/03-components/backend-services.md
  - docs/architecture/04-data-flows/authentication-flow.md
  - docs/architecture/06-api/endpoints/auth.md

Have you updated the relevant documentation? (y/n)
```

#### Version Mismatch

**Error**: Documentation version doesn't match code version

**Detection**: Compare version in documentation metadata with package.json

**Handling**:
1. CI/CD pipeline warning
2. Lists files with version mismatches
3. Suggests updating version numbers

**Example Warning Message**:
```
⚠️  Version Mismatch Warning

Documentation version: 1.2.0
Application version: 1.3.0

Consider updating documentation versions in:
  - docs/architecture/README.md
  - docs/architecture/version-history.md
```

### Diagram Rendering Errors

#### Diagram Too Complex

**Error**: Diagram has too many nodes/edges and may not render well

**Detection**: Count nodes and edges in Mermaid diagram

**Handling**:
1. Warning in CI/CD pipeline
2. Suggests splitting into multiple diagrams
3. Recommends creating PNG fallback

**Example Warning Message**:
```
⚠️  Complex Diagram Warning

File: docs/architecture/05-database/schema-overview.md
Diagram has 45 nodes and 78 edges (recommended max: 20 nodes, 30 edges)

Consider:
  1. Splitting into multiple focused diagrams
  2. Creating a PNG export as fallback
  3. Using collapsible sections for details
```

#### Theme Compatibility Issue

**Error**: Diagram uses colors that don't work in dark mode

**Detection**: Check for hardcoded colors outside theme variables

**Handling**:
1. Warning in CI/CD pipeline
2. Lists problematic color values
3. Suggests using theme variables

**Example Warning Message**:
```
⚠️  Theme Compatibility Warning

File: docs/architecture/02-containers/container-overview.md
Hardcoded colors detected: #FFFFFF, #000000

Use theme variables instead:
  primaryColor, primaryTextColor, etc.
```

### Recovery Procedures

#### Rollback Documentation Changes

If documentation changes cause issues:

1. **Identify problematic commit**:
   ```bash
   git log --oneline docs/architecture/
   ```

2. **Revert specific file**:
   ```bash
   git checkout <commit-hash> -- docs/architecture/path/to/file.md
   ```

3. **Create fix commit**:
   ```bash
   git add docs/architecture/path/to/file.md
   git commit -m "docs: revert problematic changes to [file]"
   ```

#### Regenerate Diagram Exports

If PNG exports are corrupted or outdated:

1. **Use Mermaid CLI**:
   ```bash
   mmdc -i docs/architecture/path/to/diagram.md -o docs/diagrams/exports/diagram.png
   ```

2. **Batch regenerate all exports**:
   ```bash
   npm run docs:export-diagrams
   ```

#### Rebuild Documentation Index

If table of contents or index is out of sync:

1. **Run index generator**:
   ```bash
   npm run docs:generate-index
   ```

2. **Verify links**:
   ```bash
   npm run docs:check-links
   ```

## Testing Strategy

### Documentation Testing Approach

The documentation system will use a dual testing approach:

1. **Unit Tests**: Validate specific documentation artifacts (individual files, diagrams, templates)
2. **Property Tests**: Verify universal properties across all documentation (completeness, consistency, format)

### Unit Testing

Unit tests will focus on:

**Specific Examples**:
- C4 Context diagram exists and contains required elements
- ADR template file exists with all required sections
- Getting Started guide exists and is accessible
- Specific ADRs exist (Supabase, React+TypeScript, etc.)

**Edge Cases**:
- Empty documentation files are rejected
- Malformed Mermaid syntax is detected
- Broken internal links are caught
- Missing required metadata triggers warnings

**Integration Points**:
- Documentation builds successfully in CI/CD
- Diagrams render in GitHub/GitLab
- Cross-references resolve correctly
- Code file links point to existing files

**Example Unit Tests**:

```typescript
// Test: C4 Context diagram exists
describe('C4 Context Diagram', () => {
  it('should exist at expected path', () => {
    const path = 'docs/architecture/01-context/system-context.md';
    expect(fs.existsSync(path)).toBe(true);
  });
  
  it('should contain required elements', () => {
    const content = fs.readFileSync(path, 'utf-8');
    expect(content).toContain('C4Context');
    expect(content).toContain('Person(user');
    expect(content).toContain('System(platform');
    expect(content).toContain('System_Ext(supabase');
  });
});

// Test: ADR template validation
describe('ADR Template', () => {
  it('should have all required sections', () => {
    const template = fs.readFileSync('docs/architecture/11-adrs/template.md', 'utf-8');
    const requiredSections = [
      '## Status',
      '## Context',
      '## Decision',
      '## Consequences',
      '## Alternatives Considered',
      '## References'
    ];
    
    requiredSections.forEach(section => {
      expect(template).toContain(section);
    });
  });
});

// Test: Broken links detection
describe('Link Validation', () => {
  it('should detect broken internal links', () => {
    const brokenLinks = checkAllLinks('docs/architecture/');
    expect(brokenLinks).toHaveLength(0);
  });
  
  it('should detect broken code file links', () => {
    const brokenCodeLinks = checkCodeLinks('docs/architecture/');
    expect(brokenCodeLinks).toHaveLength(0);
  });
});
```

### Property-Based Testing

Property tests will verify universal properties across all documentation:

**Test Configuration**:
- Minimum 100 iterations per property test
- Each test references its design document property
- Tests use generators to create diverse test cases

**Property Test Examples**:

```typescript
// Property 1: All diagrams use Mermaid syntax
describe('Property 1: Mermaid Syntax', () => {
  /**
   * Feature: system-architecture-documentation
   * Property 1: For any diagram in the architecture documentation,
   * it should be written in Mermaid syntax
   */
  it('all diagrams use Mermaid syntax', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...getAllDiagramFiles()),
        (diagramFile) => {
          const content = fs.readFileSync(diagramFile, 'utf-8');
          const hasMermaidBlock = /```mermaid[\s\S]*?```/.test(content);
          const hasImageOnly = /<img.*\.png/.test(content) && !hasMermaidBlock;
          
          return hasMermaidBlock && !hasImageOnly;
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Property 2: All major system entities are documented
describe('Property 2: Entity Documentation', () => {
  /**
   * Feature: system-architecture-documentation
   * Property 2: For any major system entity (React component, API service,
   * database table, API endpoint), there should exist corresponding documentation
   */
  it('all React components are documented', () => {
    const components = getAllReactComponents('client/src/components/');
    const docs = getAllComponentDocs('docs/architecture/03-components/');
    
    components.forEach(component => {
      const isDocumented = docs.some(doc => 
        doc.includes(component.name) || 
        doc.includes(component.fileName)
      );
      expect(isDocumented).toBe(true);
    });
  });
  
  it('all database tables are documented', () => {
    const tables = getAllDatabaseTables();
    const docs = getAllTableDocs('docs/architecture/05-database/tables/');
    
    tables.forEach(table => {
      const docPath = `docs/architecture/05-database/tables/${table}.md`;
      expect(fs.existsSync(docPath)).toBe(true);
    });
  });
});

// Property 3: All documentation files include required metadata
describe('Property 3: Documentation Metadata', () => {
  /**
   * Feature: system-architecture-documentation
   * Property 3: For any documentation file, it should include frontmatter
   * with required fields
   */
  it('all docs have required metadata', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...getAllDocFiles()),
        (docFile) => {
          const content = fs.readFileSync(docFile, 'utf-8');
          const frontmatter = extractFrontmatter(content);
          
          const requiredFields = ['title', 'category', 'version', 'last_updated', 'author'];
          return requiredFields.every(field => field in frontmatter);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Property 12: All ADRs follow the template format
describe('Property 12: ADR Format', () => {
  /**
   * Feature: system-architecture-documentation
   * Property 12: For any Architecture Decision Record, it should include
   * all required sections
   */
  it('all ADRs follow template format', () => {
    const adrs = getAllADRFiles('docs/architecture/11-adrs/');
    const requiredSections = [
      '## Status',
      '## Context',
      '## Decision',
      '## Consequences',
      '## Alternatives Considered',
      '## References'
    ];
    
    adrs.forEach(adr => {
      if (adr.includes('template.md')) return; // Skip template itself
      
      const content = fs.readFileSync(adr, 'utf-8');
      requiredSections.forEach(section => {
        expect(content).toContain(section);
      });
    });
  });
});

// Property 20: All code examples include syntax highlighting
describe('Property 20: Syntax Highlighting', () => {
  /**
   * Feature: system-architecture-documentation
   * Property 20: For any code block in the documentation, it should specify
   * a language identifier for syntax highlighting
   */
  it('all code blocks have language identifiers', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...getAllDocFiles()),
        (docFile) => {
          const content = fs.readFileSync(docFile, 'utf-8');
          const codeBlocks = content.match(/```[\s\S]*?```/g) || [];
          
          return codeBlocks.every(block => {
            // Check if block has language identifier
            return /```\w+/.test(block);
          });
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Automated Validation Scripts

**Script 1: Documentation Completeness Check**

```bash
#!/bin/bash
# scripts/check-docs-completeness.sh

echo "Checking documentation completeness..."

# Check for required top-level files
required_files=(
  "docs/architecture/README.md"
  "docs/architecture/glossary.md"
  "docs/architecture/maintenance.md"
  "docs/architecture/version-history.md"
)

for file in "${required_files[@]}"; do
  if [ ! -f "$file" ]; then
    echo "❌ Missing required file: $file"
    exit 1
  fi
done

# Check for required sections
required_sections=(
  "01-context"
  "02-containers"
  "03-components"
  "04-data-flows"
  "05-database"
  "06-api"
  "07-security"
  "08-deployment"
  "09-performance"
  "10-integrations"
  "11-adrs"
  "12-onboarding"
)

for section in "${required_sections[@]}"; do
  if [ ! -d "docs/architecture/$section" ]; then
    echo "❌ Missing required section: $section"
    exit 1
  fi
done

echo "✅ Documentation structure is complete"
```

**Script 2: Mermaid Diagram Validation**

```bash
#!/bin/bash
# scripts/validate-mermaid.sh

echo "Validating Mermaid diagrams..."

# Find all markdown files with Mermaid diagrams
files=$(grep -rl "```mermaid" docs/architecture/)

for file in $files; do
  echo "Checking $file..."
  
  # Extract Mermaid blocks and validate syntax
  mmdc -i "$file" -o /dev/null 2>&1
  
  if [ $? -ne 0 ]; then
    echo "❌ Invalid Mermaid syntax in: $file"
    exit 1
  fi
done

echo "✅ All Mermaid diagrams are valid"
```

**Script 3: Link Validation**

```typescript
// scripts/validate-links.ts

import * as fs from 'fs';
import * as path from 'path';
import * as glob from 'glob';

interface BrokenLink {
  file: string;
  link: string;
  line: number;
}

function validateLinks(docsDir: string): BrokenLink[] {
  const brokenLinks: BrokenLink[] = [];
  const files = glob.sync(`${docsDir}/**/*.md`);
  
  files.forEach(file => {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
      // Match markdown links [text](path)
      const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
      let match;
      
      while ((match = linkRegex.exec(line)) !== null) {
        const linkPath = match[2];
        
        // Skip external links
        if (linkPath.startsWith('http')) continue;
        
        // Skip anchors
        if (linkPath.startsWith('#')) continue;
        
        // Resolve relative path
        const fullPath = path.resolve(path.dirname(file), linkPath.split('#')[0]);
        
        if (!fs.existsSync(fullPath)) {
          brokenLinks.push({
            file,
            link: linkPath,
            line: index + 1
          });
        }
      }
    });
  });
  
  return brokenLinks;
}

const brokenLinks = validateLinks('docs/architecture');

if (brokenLinks.length > 0) {
  console.error('❌ Broken links found:');
  brokenLinks.forEach(({ file, link, line }) => {
    console.error(`  ${file}:${line} -> ${link}`);
  });
  process.exit(1);
} else {
  console.log('✅ All links are valid');
}
```

### CI/CD Integration

**GitHub Actions Workflow**:

```yaml
name: Documentation Validation

on:
  pull_request:
    paths:
      - 'docs/**'
      - 'client/src/**'
      - 'server/src/**'

jobs:
  validate-docs:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: |
          npm install -g @mermaid-js/mermaid-cli
          npm install
      
      - name: Check documentation completeness
        run: bash scripts/check-docs-completeness.sh
      
      - name: Validate Mermaid diagrams
        run: bash scripts/validate-mermaid.sh
      
      - name: Validate links
        run: npx ts-node scripts/validate-links.ts
      
      - name: Run documentation tests
        run: npm run test:docs
      
      - name: Check for outdated documentation
        run: npx ts-node scripts/check-outdated-docs.ts
```

### Testing Tools and Libraries

**Recommended Testing Stack**:
- **Jest**: Unit testing framework
- **fast-check**: Property-based testing library
- **Mermaid CLI**: Diagram validation
- **markdown-link-check**: Link validation
- **remark**: Markdown linting and parsing
- **gray-matter**: Frontmatter parsing

**Installation**:
```bash
npm install --save-dev jest @types/jest fast-check
npm install --save-dev @mermaid-js/mermaid-cli
npm install --save-dev markdown-link-check
npm install --save-dev remark remark-cli remark-lint
npm install --save-dev gray-matter
```

### Manual Testing Checklist

Before merging documentation changes:

- [ ] All diagrams render correctly in GitHub preview
- [ ] All diagrams render correctly in dark mode
- [ ] All links are clickable and lead to correct destinations
- [ ] Code examples run without errors
- [ ] Table of contents is up to date
- [ ] Cross-references are accurate
- [ ] Metadata is complete and accurate
- [ ] Version history is updated
- [ ] Related ADRs are linked
- [ ] Glossary terms are defined
- [ ] Screenshots/images are clear and relevant
- [ ] Spelling and grammar are correct



## Implementation Notes

### Phase 1: Foundation (Week 1)

**Objectives**:
- Create documentation directory structure
- Set up templates and conventions
- Establish validation scripts

**Tasks**:
1. Create `docs/architecture/` directory structure
2. Create all template files (ADR, table, endpoint, etc.)
3. Set up Mermaid theme configuration
4. Create validation scripts (completeness, links, Mermaid)
5. Configure CI/CD pipeline for documentation validation
6. Create initial README.md with navigation

**Deliverables**:
- Complete directory structure
- All template files
- Working validation scripts
- CI/CD integration

### Phase 2: Core Documentation (Week 2-3)

**Objectives**:
- Document existing architecture
- Create all C4 diagrams
- Document database schema

**Tasks**:
1. Create C4 Context diagram
2. Create C4 Container diagram
3. Create C4 Component diagrams (frontend and backend)
4. Document all database tables
5. Create ER diagram
6. Document RLS policies
7. Document indexes

**Deliverables**:
- Complete C4 model (Context, Container, Component)
- Complete database documentation
- All diagrams in Mermaid format

### Phase 3: Data Flows and API (Week 4)

**Objectives**:
- Document all major data flows
- Document all API endpoints

**Tasks**:
1. Create authentication flow sequence diagram
2. Create evaluation flow sequence diagram
3. Create practice question flow sequence diagram
4. Create AI integration flow sequence diagram
5. Document all API endpoints with request/response schemas
6. Document API versioning strategy
7. Document rate limiting policies

**Deliverables**:
- Complete data flow documentation
- Complete API documentation
- All sequence diagrams

### Phase 4: Security and Deployment (Week 5)

**Objectives**:
- Document security architecture
- Document deployment processes

**Tasks**:
1. Document authentication mechanisms
2. Document authorization patterns
3. Document encryption approaches
4. Document security headers and CSP
5. Create deployment diagram
6. Document CI/CD pipeline
7. Document environment configurations
8. Document rollback procedures

**Deliverables**:
- Complete security documentation
- Complete deployment documentation
- Deployment diagram

### Phase 5: Performance and Integrations (Week 6)

**Objectives**:
- Document performance characteristics
- Document external integrations

**Tasks**:
1. Document current performance metrics
2. Document caching strategies
3. Document scaling approaches
4. Document optimization techniques
5. Document Supabase integration
6. Document AI provider integration
7. Document third-party library integrations
8. Document fallback mechanisms

**Deliverables**:
- Complete performance documentation
- Complete integration documentation

### Phase 6: ADRs and Onboarding (Week 7)

**Objectives**:
- Create all Architecture Decision Records
- Create developer onboarding documentation

**Tasks**:
1. Create ADR: Supabase over Firebase
2. Create ADR: React with TypeScript
3. Create ADR: Tailwind CSS and DaisyUI
4. Create ADR: Mermaid for diagrams
5. Create ADR: AI provider strategy
6. Create Getting Started guide
7. Create local setup guide
8. Create common workflows guide
9. Create testing guide
10. Create debugging guide

**Deliverables**:
- All required ADRs
- Complete onboarding documentation

### Phase 7: Polish and Validation (Week 8)

**Objectives**:
- Complete all cross-references
- Add code examples
- Validate completeness

**Tasks**:
1. Add cross-references between all related sections
2. Add code examples for common patterns
3. Add API usage examples
4. Add database query examples
5. Create glossary with all terms
6. Create comprehensive table of contents
7. Run all validation scripts
8. Fix any broken links or missing content
9. Create PNG exports for complex diagrams
10. Update version history

**Deliverables**:
- Complete, validated documentation
- All cross-references in place
- All code examples added
- Complete glossary

### Technology Choices

#### Mermaid for Diagrams

**Rationale**:
- Text-based, version-controllable
- Renders natively in GitHub/GitLab
- No external tools required for viewing
- Easy to update and maintain
- Supports all required diagram types
- Dark mode compatible

**Alternatives Considered**:
- **PlantUML**: More powerful but requires Java runtime
- **Draw.io**: Visual editor but binary format, harder to diff
- **Lucidchart**: Commercial tool, not version-controllable
- **Graphviz**: Limited diagram types, complex syntax

#### Markdown for Documentation

**Rationale**:
- Universal format, readable as plain text
- Excellent tooling support
- Native GitHub/GitLab rendering
- Easy to search and navigate
- Version-controllable
- Supports embedded diagrams and code

**Alternatives Considered**:
- **AsciiDoc**: More features but less common
- **reStructuredText**: Python ecosystem, less universal
- **HTML**: Too verbose, harder to maintain
- **Wiki systems**: Separate from code repository

#### Property-Based Testing with fast-check

**Rationale**:
- Comprehensive test coverage with minimal code
- Finds edge cases automatically
- Well-suited for documentation validation
- TypeScript support
- Active maintenance

**Alternatives Considered**:
- **JSVerify**: Less active maintenance
- **testcheck-js**: Limited TypeScript support
- **Manual testing only**: Insufficient coverage

### Maintenance Workflow

#### Regular Updates

**Weekly**:
- Review open documentation issues
- Update version history for any changes
- Check for broken links

**Monthly**:
- Review all ADRs for relevance
- Update performance metrics
- Review and update code examples
- Check for outdated screenshots

**Quarterly**:
- Comprehensive documentation audit
- Update all diagrams for accuracy
- Review and update glossary
- Validate all external links

#### Documentation Review Process

**For New Features**:
1. Developer creates feature branch
2. Developer implements feature
3. Developer updates relevant documentation
4. Developer adds/updates diagrams if needed
5. Developer runs validation scripts locally
6. Developer creates pull request
7. Reviewer checks code AND documentation
8. CI/CD validates documentation
9. If validation passes, merge
10. If validation fails, fix and repeat

**For Documentation-Only Changes**:
1. Create documentation branch
2. Make changes
3. Run validation scripts
4. Create pull request
5. Get review from team member
6. CI/CD validates
7. Merge if approved

#### Documentation Quality Gates

**Pre-Merge Checklist**:
- [ ] All validation scripts pass
- [ ] All diagrams render correctly
- [ ] All links work
- [ ] All code examples are tested
- [ ] Metadata is complete
- [ ] Cross-references are accurate
- [ ] Spelling/grammar checked
- [ ] Reviewed by at least one team member

**Post-Merge Actions**:
- [ ] Update version history
- [ ] Notify team of significant changes
- [ ] Update related documentation if needed
- [ ] Archive old versions if applicable

### Tooling and Automation

#### Recommended VS Code Extensions

```json
{
  "recommendations": [
    "yzhang.markdown-all-in-one",
    "bierner.markdown-mermaid",
    "davidanson.vscode-markdownlint",
    "streetsidesoftware.code-spell-checker",
    "bpruitt-goddard.mermaid-markdown-syntax-highlighting"
  ]
}
```

#### Pre-Commit Hook

```bash
#!/bin/bash
# .git/hooks/pre-commit

# Check if documentation files are being committed
docs_changed=$(git diff --cached --name-only | grep "^docs/")

if [ -n "$docs_changed" ]; then
  echo "Documentation changes detected, running validation..."
  
  # Run validation scripts
  npm run docs:validate
  
  if [ $? -ne 0 ]; then
    echo "❌ Documentation validation failed. Please fix errors before committing."
    exit 1
  fi
  
  echo "✅ Documentation validation passed"
fi

exit 0
```

#### NPM Scripts

```json
{
  "scripts": {
    "docs:validate": "npm run docs:check-completeness && npm run docs:check-links && npm run docs:validate-mermaid",
    "docs:check-completeness": "bash scripts/check-docs-completeness.sh",
    "docs:check-links": "npx ts-node scripts/validate-links.ts",
    "docs:validate-mermaid": "bash scripts/validate-mermaid.sh",
    "docs:export-diagrams": "bash scripts/export-diagrams.sh",
    "docs:generate-index": "npx ts-node scripts/generate-index.ts",
    "docs:serve": "npx serve docs/architecture",
    "test:docs": "jest --testMatch='**/*.docs.test.ts'"
  }
}
```

### Migration from Existing Documentation

#### Current State Analysis

The project currently has:
- `ARCHITECTURE.md` in root directory
- Various implementation guides scattered in root
- No structured documentation hierarchy
- ASCII art diagrams (not Mermaid)
- No ADRs
- No comprehensive onboarding guide

#### Migration Strategy

**Step 1: Preserve Existing Content**
```bash
# Create backup
cp ARCHITECTURE.md docs/architecture/legacy/ARCHITECTURE.md.backup

# Create migration branch
git checkout -b docs/migrate-to-structured-docs
```

**Step 2: Extract and Reorganize**
1. Extract C4 Context content → `docs/architecture/01-context/system-context.md`
2. Extract Container content → `docs/architecture/02-containers/container-overview.md`
3. Extract Component content → `docs/architecture/03-components/`
4. Extract Data Flow content → `docs/architecture/04-data-flows/`
5. Extract Security content → `docs/architecture/07-security/`
6. Extract Deployment content → `docs/architecture/08-deployment/`

**Step 3: Convert ASCII to Mermaid**
- Convert ASCII diagrams to Mermaid syntax
- Maintain visual structure and relationships
- Add color coding and styling
- Test rendering in GitHub

**Step 4: Add Missing Content**
- Create database documentation (currently missing)
- Create API documentation (currently missing)
- Create ADRs (currently missing)
- Create onboarding guides (currently missing)

**Step 5: Validate and Deploy**
- Run all validation scripts
- Get team review
- Merge to main
- Update README to point to new documentation
- Archive old ARCHITECTURE.md

### Performance Considerations

#### Documentation Build Time

**Current Approach**: Static markdown files
- **Build time**: Instant (no build required)
- **Rendering**: Client-side (GitHub/GitLab)
- **Search**: Native GitHub search

**Future Optimization** (if needed):
- Pre-render Mermaid diagrams to PNG
- Generate static site with Docusaurus/VitePress
- Add search index for faster searching
- Cache rendered diagrams

#### Diagram Rendering Performance

**Best Practices**:
- Keep diagrams under 20 nodes for fast rendering
- Split complex diagrams into multiple views
- Provide PNG fallbacks for complex diagrams
- Use consistent styling to enable browser caching

**Monitoring**:
- Track diagram rendering times in CI/CD
- Alert if diagrams become too complex
- Suggest splitting when thresholds exceeded

### Security Considerations

#### Sensitive Information

**What NOT to include in documentation**:
- API keys or secrets
- Production database credentials
- Internal IP addresses or hostnames
- Personally identifiable information (PII)
- Security vulnerability details (before patched)

**What TO include**:
- Environment variable names (not values)
- Configuration patterns (with placeholders)
- Security best practices
- Mitigation strategies (after vulnerabilities patched)

#### Access Control

**Public Documentation** (in repository):
- Architecture overview
- Component structure
- API contracts
- Development guides
- ADRs

**Private Documentation** (separate repository):
- Production credentials
- Incident response procedures
- Detailed security configurations
- Customer-specific implementations

### Accessibility

#### Documentation Accessibility

**Requirements**:
- All diagrams include alt text descriptions
- Color is not the only means of conveying information
- Heading hierarchy is logical and consistent
- Links have descriptive text (not "click here")
- Code examples include explanatory text
- Tables include headers

**Example**:
```markdown
![System Context Diagram showing the Skill Evaluation Platform with external dependencies including Supabase, AI Providers, and Firebase Hosting](./diagrams/system-context.png)
```

#### Diagram Accessibility

**Mermaid Accessibility**:
- Use descriptive node labels
- Include diagram title
- Provide text description before diagram
- Use patterns in addition to colors
- Ensure sufficient color contrast

**Example**:
```markdown
## System Context

The following diagram shows the Skill Evaluation Platform at the center, 
with users (developers and administrators) interacting with it via HTTPS. 
The platform integrates with external systems including Supabase for data 
storage and authentication, multiple AI providers for content generation, 
and Firebase Hosting for static asset delivery.

```mermaid
[diagram]
```
```

## Appendices

### Appendix A: Mermaid Diagram Cheat Sheet

#### C4 Context Diagram
```mermaid
C4Context
    title System Context
    Person(user, "User", "Description")
    System(system, "System", "Description")
    System_Ext(external, "External", "Description")
    Rel(user, system, "Uses", "Protocol")
```

#### C4 Container Diagram
```mermaid
C4Container
    title Container Diagram
    Container(web, "Web App", "Tech", "Description")
    ContainerDb(db, "Database", "Tech", "Description")
    Rel(web, db, "Reads/Writes", "Protocol")
```

#### Sequence Diagram
```mermaid
sequenceDiagram
    actor User
    participant System
    User->>System: Request
    System-->>User: Response
    Note over User,System: Note text
```

#### Entity-Relationship Diagram
```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER {
        string id PK
        string name
    }
    ORDER {
        string id PK
        string user_id FK
    }
```

#### Flowchart
```mermaid
graph TB
    A[Start] --> B{Decision}
    B -->|Yes| C[Action 1]
    B -->|No| D[Action 2]
    C --> E[End]
    D --> E
```

### Appendix B: Documentation File Naming Conventions

**General Rules**:
- Use kebab-case for all file names
- Use `.md` extension for markdown files
- Use descriptive names that match content
- Avoid special characters except hyphens

**Examples**:
- ✅ `system-context.md`
- ✅ `authentication-flow.md`
- ✅ `001-supabase-over-firebase.md`
- ❌ `SystemContext.md`
- ❌ `auth_flow.md`
- ❌ `ADR 001.md`

**Directory Names**:
- Use numbered prefixes for ordered sections: `01-context`, `02-containers`
- Use descriptive names: `tables`, `endpoints`, `adrs`
- Keep names short but clear

### Appendix C: Glossary Template

```markdown
# Glossary

## A

### API (Application Programming Interface)
**Definition**: A set of rules and protocols for building and interacting with software applications.

**Context**: Used throughout the system for communication between frontend and backend.

**Example**: The `/api/questions` endpoint is part of our REST API.

**Related Terms**: [REST](#rest), [Endpoint](#endpoint)

**See Also**: [API Documentation](06-api/api-overview.md)

## B

### Backend
**Definition**: The server-side portion of the application that handles business logic, data storage, and API endpoints.

**Context**: Our backend is built with Supabase and includes PostgreSQL database, authentication, and edge functions.

**Example**: The backend processes evaluation submissions and generates scorecards.

**Related Terms**: [Frontend](#frontend), [API](#api)

**See Also**: [Backend Architecture](02-containers/backend-container.md)

[Continue alphabetically...]
```

### Appendix D: Version History Template

```markdown
# Documentation Version History

## Version 2.0.0 (2024-02-15)

### Major Changes
- Migrated from single ARCHITECTURE.md to structured documentation
- Converted all ASCII diagrams to Mermaid
- Added comprehensive database documentation
- Added API endpoint documentation

### New Sections
- Architecture Decision Records (ADRs)
- Developer Onboarding guides
- Performance documentation
- Integration documentation

### Contributors
- John Doe (@johndoe)
- Jane Smith (@janesmith)

---

## Version 1.0.0 (2024-01-15)

### Initial Release
- Created initial ARCHITECTURE.md
- Documented high-level architecture
- Added basic component diagrams

### Contributors
- John Doe (@johndoe)
```

### Appendix E: Documentation Review Checklist

```markdown
# Documentation Review Checklist

## Content Quality
- [ ] Information is accurate and up-to-date
- [ ] Explanations are clear and concise
- [ ] Technical terms are defined or linked to glossary
- [ ] Examples are relevant and working
- [ ] No sensitive information is exposed

## Structure
- [ ] Heading hierarchy is logical
- [ ] Table of contents is present and accurate
- [ ] Cross-references are appropriate
- [ ] Related documents are linked
- [ ] Breadcrumb navigation is present (if multi-file)

## Diagrams
- [ ] All diagrams use Mermaid syntax
- [ ] Diagrams render correctly in GitHub
- [ ] Diagrams work in dark mode
- [ ] Diagram metadata is complete
- [ ] Complex diagrams have PNG fallbacks
- [ ] Diagrams have descriptive alt text

## Code Examples
- [ ] All code blocks have language identifiers
- [ ] Code examples are tested and working
- [ ] Examples include explanatory comments
- [ ] Examples follow project conventions
- [ ] Examples are complete (not fragments)

## Metadata
- [ ] Frontmatter is complete
- [ ] Version number is correct
- [ ] Last updated date is current
- [ ] Author is listed
- [ ] Related documents are linked

## Links
- [ ] All internal links work
- [ ] All code file links work
- [ ] External links are valid
- [ ] Links have descriptive text
- [ ] No broken anchors

## Formatting
- [ ] Markdown syntax is correct
- [ ] Tables are properly formatted
- [ ] Lists are consistent
- [ ] Code blocks are properly indented
- [ ] No trailing whitespace

## Accessibility
- [ ] Images have alt text
- [ ] Links are descriptive
- [ ] Color is not sole indicator
- [ ] Heading hierarchy is semantic
- [ ] Tables have headers
```

---

## Document Metadata

**Version**: 1.0.0  
**Created**: 2024-01-30  
**Status**: Initial Design  
**Feature**: system-architecture-documentation  
**Author**: Kiro AI Assistant  
**Reviewers**: [To be assigned]

## Related Documents

- [Requirements Document](./requirements.md)
- [Task List](./tasks.md)
- [Existing Architecture Documentation](../../ARCHITECTURE.md)

## Change Log

| Date | Version | Changes | Author |
|------|---------|---------|--------|
| 2024-01-30 | 1.0.0 | Initial design document created | Kiro AI |

