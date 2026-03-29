# Design Document: AI Evaluation Simple Schema

## Overview

The AI Evaluation Simple Schema is a streamlined database architecture designed to replace the complex existing AI evaluation system with a maintainable, isolated, and performance-optimized solution. This design addresses the core requirements for complete database isolation, basic security policies, and comprehensive assessment functionality while maintaining simplicity and scalability.

### Key Design Principles

1. **Complete Isolation**: All database objects use the `ai_eval_` prefix to ensure no conflicts with existing systems
2. **Simplified Architecture**: Straightforward table relationships without complex hierarchies
3. **Performance First**: Strategic indexing and optimized query patterns for sub-200ms response times
4. **Security by Design**: Row Level Security policies with user data isolation
5. **Maintainability**: Clear naming conventions, comprehensive documentation, and minimal complexity

### System Scope

The system encompasses 12 core database tables supporting:
- Assessment session management
- Multiple choice questions (MCQ) with 4-option format
- Coding problems with execution and evaluation
- Scenario-based assessments with AI evaluation
- Security monitoring and access control
- Analytics and scoring configuration
- Performance optimization through strategic indexing

## Architecture

### Database Architecture Pattern

The AI Evaluation Simple Schema follows a **Domain-Driven Table Design** pattern with clear separation of concerns:

```mermaid
graph TB
    subgraph "Core Assessment Layer"
        AS[ai_eval_assessment_sessions]
        MCQ[ai_eval_mcq_questions]
        MCQR[ai_eval_mcq_responses]
        CP[ai_eval_coding_problems]
        CS[ai_eval_code_submissions]
        SC[ai_eval_scenarios]
        SR[ai_eval_scenario_responses]
    end
    
    subgraph "Security & Access Layer"
        W[ai_eval_warnings]
        AC[ai_eval_access]
    end
    
    subgraph "Analytics & Configuration Layer"
        SCF[ai_eval_scoring_config]
        R[ai_eval_results]
        RES[ai_eval_resumes]
        NJ[ai_eval_news_jobs]
    end
    
    AS --> MCQ
    AS --> CP
    AS --> SC
    MCQ --> MCQR
    CP --> CS
    SC --> SR
    AS --> R
    AS --> W
```

### Isolation Strategy

**Namespace Isolation**: Every database object (tables, indexes, constraints, functions) uses the `ai_eval_` prefix to ensure complete separation from existing systems.

**Schema Organization**:
- **Core Tables**: Assessment functionality (7 tables)
- **Security Tables**: Monitoring and access control (2 tables)
- **Analytics Tables**: Scoring and data analysis (3 tables)

### Technology Stack Integration

**Database Layer**: PostgreSQL with Supabase
- UUID primary keys using `gen_random_uuid()`
- JSONB columns for flexible data structures
- Vector embeddings for semantic search (pgvector extension)
- Row Level Security for user data isolation

**Performance Layer**: Strategic indexing
- B-tree indexes on foreign keys and timestamps
- GIN indexes on JSONB columns
- Vector similarity indexes for embeddings

## Components and Interfaces

### Core Assessment Components

#### Assessment Session Manager
**Purpose**: Central coordination of all assessment activities
**Interface**:
```sql
CREATE TABLE ai_eval_assessment_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    assessment_type TEXT NOT NULL CHECK (assessment_type IN ('mcq', 'coding', 'scenario')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'terminated')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### MCQ Assessment Module
**Purpose**: Multiple choice question management and response tracking
**Key Features**:
- 4-option question format with single correct answer
- Difficulty levels (easy, medium, hard)
- Category-based organization
- Response time tracking

#### Coding Assessment Module
**Purpose**: Programming challenge evaluation with code execution
**Key Features**:
- Multi-language support (JavaScript, Python, Java, etc.)
- Test case validation
- Execution result storage
- Performance metrics tracking

#### Scenario Assessment Module
**Purpose**: Real-world scenario evaluation with AI-powered assessment
**Key Features**:
- Long-form response collection
- AI evaluation integration
- Structured scoring criteria
- Context-aware assessment

### Security and Monitoring Components

#### Security Monitor
**Purpose**: Anti-cheat detection and violation tracking
**Interface**:
```sql
CREATE TABLE ai_eval_warnings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    session_id UUID,
    violation_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    evidence JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### Access Controller
**Purpose**: Premium access management and feature gating
**Features**:
- Boolean flag-based access control
- Expiration date management
- Access level differentiation
- Audit trail maintenance

### Analytics and Configuration Components

#### Scoring Engine
**Purpose**: Configurable CRI (Cognitive Reasoning Index) calculation
**Key Parameters**:
- `mf_factor`: Multi-factor weighting (default: 0.33)
- `balance_factor`: Balance coefficient (default: 0.34)
- `composite_weight`: Overall scoring weight (default: 0.33)

#### Results Aggregator
**Purpose**: Comprehensive assessment result storage and analysis
**Features**:
- Multi-assessment type support
- Percentile calculations
- Performance trend tracking
- Comparative analysis

## Data Models

### Core Entity Relationships

```mermaid
erDiagram
    ai_eval_assessment_sessions ||--o{ ai_eval_mcq_responses : "has"
    ai_eval_assessment_sessions ||--o{ ai_eval_code_submissions : "has"
    ai_eval_assessment_sessions ||--o{ ai_eval_scenario_responses : "has"
    ai_eval_assessment_sessions ||--|| ai_eval_results : "produces"
    ai_eval_assessment_sessions ||--o{ ai_eval_warnings : "may_trigger"
    
    ai_eval_mcq_questions ||--o{ ai_eval_mcq_responses : "answered_by"
    ai_eval_coding_problems ||--o{ ai_eval_code_submissions : "solved_by"
    ai_eval_scenarios ||--o{ ai_eval_scenario_responses : "responded_to"
    
    ai_eval_scoring_config ||--o{ ai_eval_results : "configures"
    ai_eval_access ||--o{ ai_eval_assessment_sessions : "controls"
```

### Data Type Specifications

#### UUID Strategy
All primary keys use `gen_random_uuid()` for:
- Distributed system compatibility
- Security through unpredictability
- Performance optimization for indexing

#### JSONB Usage Patterns
**Configuration Data**: Flexible schema for assessment parameters
```json
{
  "time_limit": 3600,
  "question_count": 50,
  "difficulty_distribution": {
    "easy": 0.3,
    "medium": 0.5,
    "hard": 0.2
  }
}
```

**Evidence Storage**: Structured violation tracking
```json
{
  "tab_switches": 3,
  "copy_paste_events": 1,
  "suspicious_timing": true,
  "browser_focus_lost": 2
}
```

#### Vector Embeddings
**News and Jobs Integration**: Semantic search capabilities
- Dimension: 1536 (OpenAI ada-002 compatible)
- Similarity search using cosine distance
- Indexed for performance optimization

### Constraint Specifications

#### Data Validation Rules
1. **Assessment Types**: Restricted to ('mcq', 'coding', 'scenario')
2. **Status Values**: Controlled state transitions
3. **Score Ranges**: 0-100 validation for all scoring fields
4. **Severity Levels**: Standardized violation classification
5. **JSON Structure**: Schema validation for complex data types

#### Referential Integrity
- Foreign key constraints with CASCADE DELETE for cleanup
- UNIQUE constraints for user access records
- CHECK constraints for business rule enforcement

## Error Handling

### Database-Level Error Management

#### Constraint Violation Handling
**Strategy**: Graceful degradation with informative error messages
```sql
-- Example: Assessment type validation
ALTER TABLE ai_eval_assessment_sessions 
ADD CONSTRAINT valid_assessment_type 
CHECK (assessment_type IN ('mcq', 'coding', 'scenario'));
```

#### Transaction Management
**Approach**: ACID compliance for critical operations
- Assessment session creation with initial configuration
- Bulk response submission with rollback capability
- Score calculation with consistency guarantees

### Application-Level Error Patterns

#### Connection Resilience
**Pattern**: Connection pooling with retry logic
- Maximum 100 connections per service
- 3-retry policy with exponential backoff
- Circuit breaker for database unavailability

#### Data Validation Errors
**Response Format**:
```json
{
  "error": "validation_failed",
  "message": "Invalid assessment type provided",
  "field": "assessment_type",
  "allowed_values": ["mcq", "coding", "scenario"]
}
```

#### Security Violation Responses
**Approach**: Log and continue with degraded access
- Automatic warning creation
- Session state preservation
- User notification without system disruption

### Recovery Procedures

#### Data Corruption Recovery
1. **Detection**: Automated integrity checks
2. **Isolation**: Quarantine affected records
3. **Recovery**: Restore from backup or rebuild
4. **Validation**: Verify data consistency

#### Performance Degradation Response
1. **Monitoring**: Real-time performance metrics
2. **Scaling**: Automatic resource allocation
3. **Optimization**: Query plan analysis and tuning
4. **Fallback**: Cached response serving

## Testing Strategy

### Dual Testing Approach

The testing strategy combines **unit testing** for specific scenarios and **property-based testing** for comprehensive validation across all inputs. This dual approach ensures both concrete bug detection and general correctness verification.

#### Unit Testing Focus Areas
- **Specific Examples**: Known good/bad inputs and expected outputs
- **Edge Cases**: Boundary conditions and error scenarios
- **Integration Points**: Database connections and external service interactions
- **Security Scenarios**: Authentication, authorization, and data isolation

#### Property-Based Testing Configuration
- **Library**: QuickCheck for PostgreSQL functions, Hypothesis for Python services
- **Iterations**: Minimum 100 iterations per property test
- **Test Tagging**: Each property test references its design document property
- **Tag Format**: `-- Feature: ai-evaluation-simple-schema, Property {number}: {property_text}`

### Testing Categories

#### Database Schema Testing
**Unit Tests**:
- Table creation with valid constraints
- Index creation and performance validation
- RLS policy enforcement verification
- Function execution with known parameters

**Property Tests**:
- Schema validation across all table combinations
- Constraint enforcement for all valid/invalid data
- Performance characteristics under load

#### Assessment Functionality Testing
**Unit Tests**:
- MCQ response submission and scoring
- Code execution with sample programs
- Scenario evaluation with known responses
- Session state transitions

**Property Tests**:
- Assessment data integrity across all input types
- Scoring consistency for equivalent responses
- Session management for concurrent users

#### Security and Access Control Testing
**Unit Tests**:
- RLS policy enforcement for specific users
- Access control with known permission sets
- Violation detection for specific scenarios
- Authentication with valid/invalid tokens

**Property Tests**:
- Data isolation across all user combinations
- Access control enforcement for all permission levels
- Security monitoring for all violation types

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

After analyzing the acceptance criteria, I identified several redundant properties that can be consolidated:

**Property Reflection Results:**
- **Naming Convention Properties**: Multiple criteria about ai_eval_ prefix can be combined into comprehensive naming validation
- **Index Creation Properties**: Separate requirements for user_id, session_id, and created_at indexes can be unified
- **RLS Policy Properties**: Multiple RLS requirements can be consolidated into comprehensive policy validation
- **Constraint Properties**: Various CHECK constraint requirements can be combined into general constraint validation
- **Documentation Properties**: Multiple documentation requirements can be unified into comprehensive documentation validation

### Property 1: Complete Database Isolation

*For any* database schema deployment, all created objects (tables, indexes, constraints, functions) should follow the ai_eval_ prefix naming convention and ensure no conflicts with existing database objects.

**Validates: Requirements 1.1, 1.2, 1.3, 1.5**

### Property 2: Extension Dependency Management

*For any* required database extension, the system should verify availability before use and provide descriptive error messages when extensions are unavailable.

**Validates: Requirements 2.2, 2.4, 2.5**

### Property 3: UUID Primary Key Consistency

*For any* table with UUID primary keys, when the uuid-ossp extension is enabled, all primary key defaults should use gen_random_uuid() for consistent UUID generation.

**Validates: Requirements 2.3**

### Property 4: Referential Integrity Enforcement

*For any* assessment-related tables, all foreign key relationships should be properly defined with appropriate constraints to maintain data consistency across the system.

**Validates: Requirements 3.5**

### Property 5: Audit Trail Maintenance

*For any* assessment data submission, the system should automatically maintain audit trails with proper timestamps for all user activities.

**Validates: Requirements 3.6, 10.5**

### Property 6: Security Violation Logging

*For any* security violation occurrence, the system should automatically log incidents with user identification, violation type, severity level, and structured evidence.

**Validates: Requirements 4.3, 4.5, 4.6**

### Property 7: Scoring Configuration Flexibility

*For any* scoring parameters (mf_factor, balance_factor, composite_weight), the system should support configuration changes and maintain performance percentiles across all assessment types.

**Validates: Requirements 5.5, 5.6**

### Property 8: Comprehensive Index Strategy

*For any* table with user_id, session_id, or created_at columns, appropriate indexes should be created to optimize query performance and foreign key relationships.

**Validates: Requirements 6.1, 6.2, 6.3, 6.5**

### Property 9: Row Level Security Implementation

*For any* ai_eval_ table, Row Level Security should be enabled with appropriate policies for user data isolation, including view, insert, and update permissions based on user ownership.

**Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6**

### Property 10: Data Validation Constraints

*For any* constrained field (assessment_type, status, severity, scores), CHECK constraints should properly validate input values and reject invalid data while accepting all valid values.

**Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5, 8.6**

### Property 11: Simple Data Type Usage

*For any* table column, only standard PostgreSQL data types should be used, avoiding complex custom types to maintain system simplicity.

**Validates: Requirements 9.3**

### Property 12: Automatic Timestamp Management

*For any* table with updated_at columns, triggers should automatically update timestamps when records are modified, ensuring accurate audit trails.

**Validates: Requirements 9.4, 10.1**

### Property 13: Naming Convention Consistency

*For any* database object (tables, columns, functions, indexes), naming conventions should be clear, consistent, and follow established patterns for maintainability.

**Validates: Requirements 9.5**

### Property 14: Comprehensive Documentation

*For any* database object, appropriate comments should be provided explaining purpose, relationships, and usage examples where applicable.

**Validates: Requirements 9.6, 13.1, 13.2, 13.4, 13.6**

### Property 15: Session Validation Integrity

*For any* assessment session data, the validate_session_integrity() function should correctly identify valid sessions and reject invalid or corrupted session data.

**Validates: Requirements 10.2**

### Property 16: CRI Score Calculation Accuracy

*For any* assessment results, the calculate_cri_score() function should produce consistent and accurate scores based on the configured parameters and assessment data.

**Validates: Requirements 10.3**

### Property 17: Function Security Configuration

*For any* system function, SECURITY DEFINER should be properly configured to ensure appropriate access control and privilege management.

**Validates: Requirements 10.6**

### Property 18: Configuration Round-Trip Integrity

*For any* valid Config object, parsing then printing then parsing should produce an equivalent object, ensuring data integrity throughout the serialization process.

**Validates: Requirements 11.4**

### Property 19: Configuration Parser Validation

*For any* assessment configuration input, the Config_Parser should correctly parse valid JSON into structured objects and return descriptive errors for invalid input.

**Validates: Requirements 11.1, 11.2, 11.3**

### Property 20: Results Processing Consistency

*For any* assessment results data, the Results_Parser should correctly parse evaluation data into structured objects and format them appropriately for display.

**Validates: Requirements 11.5, 11.6**

### Property 21: Default Data Validation Compliance

*For any* default data insertion, all data should follow the same validation rules as user data and support idempotent insertion through conflict handling.

**Validates: Requirements 12.4, 12.5, 12.6**

### Property 22: Idempotent Schema Operations

*For any* schema creation or data insertion operation, the system should use appropriate IF NOT EXISTS and ON CONFLICT clauses to ensure safe, repeatable deployments.

**Validates: Requirements 14.1, 14.2**

### Property 23: Schema Integrity Validation

*For any* deployed schema, integrity validation should correctly identify and report any structural issues or constraint violations.

**Validates: Requirements 14.4**

### Property 24: Data Preservation During Updates

*For any* incremental schema update, existing data should be preserved without loss while new functionality is added.

**Validates: Requirements 14.5**

### Property 25: Bulk Operation Efficiency

*For any* large dataset operation, the system should support efficient bulk import/export operations without performance degradation or data corruption.

**Validates: Requirements 15.3**

### Property 26: Storage Optimization Strategy

*For any* data storage requirement, appropriate data types and constraints should be used to optimize storage usage while maintaining data integrity.

**Validates: Requirements 15.4**

### Property 27: Query Performance Optimization

*For any* common query pattern, strategic index placement should ensure optimal query performance and efficient data retrieval.

**Validates: Requirements 15.5**

### Property 28: Horizontal Scaling Support

*For any* applicable table, proper partitioning strategies should be implemented to support horizontal scaling requirements.

**Validates: Requirements 15.6**

## Error Handling

### Database-Level Error Management

#### Constraint Violation Handling
**Strategy**: Graceful degradation with informative error messages
```sql
-- Example: Assessment type validation
ALTER TABLE ai_eval_assessment_sessions 
ADD CONSTRAINT valid_assessment_type 
CHECK (assessment_type IN ('mcq', 'coding', 'scenario'));
```

#### Transaction Management
**Approach**: ACID compliance for critical operations
- Assessment session creation with initial configuration
- Bulk response submission with rollback capability
- Score calculation with consistency guarantees

### Application-Level Error Patterns

#### Connection Resilience
**Pattern**: Connection pooling with retry logic
- Maximum 100 connections per service
- 3-retry policy with exponential backoff
- Circuit breaker for database unavailability

#### Data Validation Errors
**Response Format**:
```json
{
  "error": "validation_failed",
  "message": "Invalid assessment type provided",
  "field": "assessment_type",
  "allowed_values": ["mcq", "coding", "scenario"]
}
```

#### Security Violation Responses
**Approach**: Log and continue with degraded access
- Automatic warning creation
- Session state preservation
- User notification without system disruption

### Recovery Procedures

#### Data Corruption Recovery
1. **Detection**: Automated integrity checks
2. **Isolation**: Quarantine affected records
3. **Recovery**: Restore from backup or rebuild
4. **Validation**: Verify data consistency

#### Performance Degradation Response
1. **Monitoring**: Real-time performance metrics
2. **Scaling**: Automatic resource allocation
3. **Optimization**: Query plan analysis and tuning
4. **Fallback**: Cached response serving

## Testing Strategy

### Dual Testing Approach

The testing strategy combines **unit testing** for specific scenarios and **property-based testing** for comprehensive validation across all inputs. This dual approach ensures both concrete bug detection and general correctness verification.

#### Unit Testing Focus Areas
- **Specific Examples**: Known good/bad inputs and expected outputs
- **Edge Cases**: Boundary conditions and error scenarios
- **Integration Points**: Database connections and external service interactions
- **Security Scenarios**: Authentication, authorization, and data isolation

#### Property-Based Testing Configuration
- **Library**: QuickCheck for PostgreSQL functions, Hypothesis for Python services
- **Iterations**: Minimum 100 iterations per property test
- **Test Tagging**: Each property test references its design document property
- **Tag Format**: `-- Feature: ai-evaluation-simple-schema, Property {number}: {property_text}`

### Testing Categories

#### Database Schema Testing
**Unit Tests**:
- Table creation with valid constraints (Requirements 1.1, 2.1, 3.1-3.4, 4.1-4.2, 5.1-5.4)
- Index creation and performance validation (Requirement 6.4)
- RLS policy enforcement verification
- Function execution with known parameters (Requirements 10.1, 10.4, 12.1-12.3, 13.5, 14.3, 14.6)

**Property Tests**:
- Complete database isolation (Property 1)
- Extension dependency management (Property 2)
- UUID primary key consistency (Property 3)
- Referential integrity enforcement (Property 4)
- Comprehensive index strategy (Property 8)
- Row Level Security implementation (Property 9)
- Data validation constraints (Property 10)
- Simple data type usage (Property 11)
- Comprehensive documentation (Property 14)
- Function security configuration (Property 17)
- Idempotent schema operations (Property 22)
- Schema integrity validation (Property 23)
- Storage optimization strategy (Property 26)
- Query performance optimization (Property 27)
- Horizontal scaling support (Property 28)

#### Assessment Functionality Testing
**Unit Tests**:
- MCQ response submission and scoring
- Code execution with sample programs
- Scenario evaluation with known responses
- Session state transitions

**Property Tests**:
- Audit trail maintenance (Property 5)
- Scoring configuration flexibility (Property 7)
- Automatic timestamp management (Property 12)
- Session validation integrity (Property 15)
- CRI score calculation accuracy (Property 16)
- Configuration round-trip integrity (Property 18)
- Configuration parser validation (Property 19)
- Results processing consistency (Property 20)
- Default data validation compliance (Property 21)
- Data preservation during updates (Property 24)
- Bulk operation efficiency (Property 25)

#### Security and Access Control Testing
**Unit Tests**:
- RLS policy enforcement for specific users
- Access control with known permission sets
- Violation detection for specific scenarios
- Authentication with valid/invalid tokens

**Property Tests**:
- Security violation logging (Property 6)
- Row Level Security implementation (Property 9)
- Naming convention consistency (Property 13)

### Performance Testing Requirements

#### Load Testing Scenarios
- **Concurrent Sessions**: Validate 500+ simultaneous assessment sessions
- **Bulk Operations**: Test large-scale data import/export operations
- **Query Performance**: Verify sub-200ms response times for common queries
- **Index Effectiveness**: Measure query optimization through index usage

#### Scalability Validation
- **Horizontal Scaling**: Test partitioning strategies under load
- **Storage Optimization**: Validate efficient space usage patterns
- **Connection Pooling**: Verify connection management under high concurrency
- **Cache Performance**: Test Redis integration for session and query caching

This comprehensive testing strategy ensures that the AI Evaluation Simple Schema meets all functional requirements while maintaining performance, security, and scalability standards for production deployment.