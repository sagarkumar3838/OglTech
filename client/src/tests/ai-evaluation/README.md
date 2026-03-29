# AI Evaluation Assessment Flow Integration Tests

## Overview

This directory contains comprehensive integration tests for the AI Evaluation Assessment Flow, implementing **Task 11.2** from the AI Evaluation Simple Schema specification.

## Test Coverage

The integration tests validate the complete workflows for all three assessment types as specified in Requirements 3.1, 3.2, 3.3, and 3.4:

### 1. MCQ Assessment Workflow (Requirements 3.1, 3.2)
- **Session Creation**: Assessment session management with metadata
- **Question Presentation**: MCQ question retrieval and display
- **Response Collection**: User answer submission and validation
- **Result Storage**: Score calculation and result persistence
- **Data Integrity**: Referential integrity between sessions and responses

### 2. Coding Assessment Workflow (Requirements 3.1, 3.3)
- **Session Creation**: Coding assessment session initialization
- **Problem Presentation**: Coding problem retrieval with test cases
- **Code Submission**: User code submission and execution
- **Result Processing**: Test case validation and scoring
- **Performance Metrics**: Execution time and memory usage tracking

### 3. Scenario Assessment Workflow (Requirements 3.1, 3.4)
- **Session Creation**: Scenario assessment session setup
- **Scenario Presentation**: Real-world scenario display
- **Response Collection**: Long-form response submission
- **AI Evaluation**: AI-powered response evaluation and scoring
- **Feedback Generation**: Structured feedback and improvement suggestions

## Test Files

### 1. `assessment-flow-integration.test.ts`
**Full Database Integration Tests**
- Tests complete end-to-end workflows with actual Supabase database
- Requires valid Supabase credentials and database schema
- Creates, manipulates, and cleans up real test data
- Validates foreign key relationships and data integrity

**Usage:**
```bash
# Set environment variables
export VITE_SUPABASE_URL="your-supabase-url"
export VITE_SUPABASE_ANON_KEY="your-anon-key"
export VITE_SUPABASE_SERVICE_ROLE_KEY="your-service-key"

# Run tests
npm test -- src/tests/ai-evaluation/assessment-flow-integration.test.ts --run
```

### 2. `assessment-flow-integration.mock.test.ts`
**Mock Integration Tests**
- Tests integration logic without requiring database connections
- Uses mocked Supabase client for isolated testing
- Validates data structures and business logic
- Can run in any environment without external dependencies

**Usage:**
```bash
npm test -- src/tests/ai-evaluation/assessment-flow-integration.mock.test.ts --run
```

### 3. `assessment-flow-service.test.ts`
**Service Layer Integration Tests**
- Tests service layer integration with mocked dependencies
- Validates service method contracts and data transformations
- Tests error handling and recovery scenarios
- Includes performance and scalability considerations

**Usage:**
```bash
npm test -- src/tests/ai-evaluation/assessment-flow-service.test.ts --run
```

## Test Scenarios Covered

### Core Workflow Tests
1. **Complete Assessment Flows**
   - Session creation → Question/Problem presentation → Response submission → Result calculation
   - Data flow validation across all database tables
   - Session state management and transitions

2. **Cross-Assessment Integration**
   - Multiple assessment types for same user
   - Data isolation between different sessions
   - Comprehensive result aggregation

3. **Error Handling**
   - Invalid session references
   - Foreign key constraint violations
   - Concurrent operation handling
   - Service failure recovery

### Data Validation Tests
1. **MCQ Validation**
   - Answer format validation (A, B, C, D)
   - Correctness calculation
   - Response time tracking

2. **Coding Validation**
   - Code execution results
   - Test case pass/fail tracking
   - Timeout and error handling
   - Performance metrics

3. **Scenario Validation**
   - AI evaluation structure
   - Score range validation
   - Feedback quality assessment

### Performance Tests
1. **Concurrent Sessions**
   - Multiple simultaneous assessments
   - Resource utilization
   - Database connection management

2. **Scalability Metrics**
   - Response time validation
   - Cache efficiency
   - Query optimization

## Database Schema Requirements

The tests require the following database tables to exist:

### Core Tables
- `ai_eval_assessment_sessions`
- `ai_eval_mcq_questions`
- `ai_eval_mcq_responses`
- `ai_eval_coding_problems`
- `ai_eval_code_submissions`
- `ai_eval_scenarios`
- `ai_eval_scenario_responses`
- `ai_eval_results`

### Supporting Tables
- `ai_eval_warnings`
- `ai_eval_access`
- `ai_eval_scoring_config`

## Test Data Management

### Cleanup Strategy
- All tests use UUID-based test data for isolation
- Automatic cleanup after each test to prevent data pollution
- Cleanup tracking for all created entities
- Cascade deletion for related records

### Test Data Patterns
```typescript
// Session creation pattern
const session = await createAssessmentSession('mcq', {
  question_count: 10,
  time_limit: 1800
});

// Response submission pattern
const response = await submitMCQResponse(
  session.id,
  question.id,
  'A',
  15000 // response time in ms
);

// Result calculation pattern
const result = await calculateResults(
  session.id,
  'mcq',
  { mcq_score: 85 }
);
```

## Running Tests

### Prerequisites
1. Node.js and npm installed
2. Vitest test runner configured
3. For full integration tests: Valid Supabase project with schema deployed

### Test Commands
```bash
# Run all AI evaluation tests
npm test -- src/tests/ai-evaluation/ --run

# Run specific test file
npm test -- src/tests/ai-evaluation/assessment-flow-integration.mock.test.ts --run

# Run tests with coverage
npm test -- src/tests/ai-evaluation/ --coverage --run

# Run tests in watch mode (development)
npm test -- src/tests/ai-evaluation/ --watch
```

### Environment Setup
Create a `.env.test` file with test-specific configuration:
```env
VITE_SUPABASE_URL=http://localhost:54321
VITE_SUPABASE_ANON_KEY=your-test-anon-key
VITE_SUPABASE_SERVICE_ROLE_KEY=your-test-service-key
```

## Test Results Interpretation

### Success Criteria
- All workflow tests pass without errors
- Data integrity maintained across all operations
- Proper error handling for edge cases
- Performance metrics within acceptable ranges

### Common Issues
1. **Database Connection Errors**
   - Verify Supabase credentials
   - Check database schema deployment
   - Ensure network connectivity

2. **Foreign Key Violations**
   - Verify table relationships
   - Check test data cleanup
   - Validate UUID generation

3. **Mock Configuration Issues**
   - Verify mock setup in beforeEach
   - Check mock return values
   - Validate mock function calls

## Continuous Integration

### CI/CD Integration
```yaml
# Example GitHub Actions workflow
- name: Run AI Evaluation Tests
  run: |
    npm test -- src/tests/ai-evaluation/assessment-flow-integration.mock.test.ts --run
    npm test -- src/tests/ai-evaluation/assessment-flow-service.test.ts --run
```

### Test Reporting
- Tests generate detailed reports with coverage metrics
- Failed tests include stack traces and error details
- Performance metrics tracked for regression detection

## Contributing

### Adding New Tests
1. Follow existing test patterns and naming conventions
2. Include proper cleanup for any test data created
3. Add comprehensive error handling tests
4. Document any new test scenarios

### Test Maintenance
1. Update tests when schema changes occur
2. Maintain mock data consistency with real data structures
3. Review and update performance expectations regularly
4. Keep test documentation current

## Related Documentation
- [AI Evaluation Simple Schema Requirements](../../specs/ai-evaluation-simple-schema/requirements.md)
- [AI Evaluation Simple Schema Design](../../specs/ai-evaluation-simple-schema/design.md)
- [Database Schema Documentation](../../../ai-evaluation-simple-schema.sql)