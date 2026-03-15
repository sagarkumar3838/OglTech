# Implementation Plan: System Architecture Documentation

## Overview

This implementation plan creates comprehensive system architecture documentation for the Skill Evaluation Platform. The documentation will serve as the single source of truth for understanding the system's design, components, data flows, and deployment strategies. The plan follows an 8-phase approach over 8 weeks, building from foundation to complete, validated documentation.

## Tasks

- [ ] 1. Phase 1: Foundation and Setup (Week 1)
  - Create documentation directory structure with all required folders
  - Set up templates, validation scripts, and CI/CD integration
  - _Requirements: 12.7, 13.1, 13.4_

  - [ ] 1.1 Create documentation directory structure
    - Create `docs/architecture/` with 12 numbered subdirectories (01-context through 12-onboarding)
    - Create `docs/diagrams/exports/` and `docs/diagrams/styles/` directories
    - Set up proper .gitkeep files for empty directories
    - _Requirements: 12.7_

  - [ ] 1.2 Create all documentation templates
    - Create ADR template with all required sections (Status, Context, Decision, Consequences, Alternatives, References)
    - Create table documentation template with schema, relationships, RLS policies, and example queries
    - Create API endpoint documentation template with request/response schemas and error codes
    - Create documentation file frontmatter template with metadata fields
    - _Requirements: 9.2, 9.8, 4.2, 5.2_

  - [ ] 1.3 Set up Mermaid theme configuration
    - Create Mermaid theme configuration file with brand colors (#4F46E5, #22D3EE, #16A34A, #F59E0B)
    - Configure dark mode compatibility with base theme and custom variables
    - Document theme usage guidelines in styles directory
    - _Requirements: 13.1, 13.3_


  - [ ] 1.4 Create validation scripts
    - Write `scripts/check-docs-completeness.sh` to verify all required files and sections exist
    - Write `scripts/validate-mermaid.sh` to validate Mermaid diagram syntax using mmdc CLI
    - Write `scripts/validate-links.ts` to check for broken internal and code file links
    - Write `scripts/check-outdated-docs.ts` to detect documentation version mismatches
    - _Requirements: 12.1, 12.2, 13.2_

  - [ ]* 1.5 Configure CI/CD pipeline for documentation validation
    - Create `.github/workflows/docs-validation.yml` workflow file
    - Configure workflow to run on PR changes to docs/, client/src/, server/src/
    - Add steps for completeness check, Mermaid validation, link validation, and test execution
    - Set up failure notifications and blocking merge on validation errors
    - _Requirements: 12.6_

  - [ ] 1.6 Create main README.md with navigation
    - Write executive summary of system architecture
    - Create quick links section to all 12 major documentation sections
    - Add technology stack overview (React 18, TypeScript, Supabase, Tailwind CSS)
    - Include placeholder for high-level C4 Context diagram
    - Add version information and last updated date
    - _Requirements: 1.5, 14.1_

- [ ] 2. Phase 2: Core Architecture Documentation (Week 2-3)
  - Document existing architecture with C4 diagrams
  - Create complete database schema documentation
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 4.1, 4.2, 4.3, 4.4, 4.5_

  - [ ] 2.1 Create C4 Context diagram
    - Write `docs/architecture/01-context/system-context.md` with Mermaid C4Context diagram
    - Show system boundary with User and Administrator actors
    - Document external dependencies (Supabase, AI Providers, Firebase, GitHub)
    - Include relationships with protocols (HTTPS, PostgreSQL, REST)
    - Add narrative explaining architecture philosophy
    - _Requirements: 1.1, 1.5_

  - [ ] 2.2 Create C4 Container diagram
    - Write `docs/architecture/02-containers/container-overview.md` with Mermaid C4Container diagram
    - Document major containers (SPA, API Services, Database, File Storage)
    - Show container interactions with protocols
    - Document technology stack for each container
    - _Requirements: 1.2, 1.3_


  - [ ] 2.3 Create C4 Component diagrams for frontend and backend
    - Write `docs/architecture/03-components/frontend-components.md` with component hierarchy diagram
    - Document all major React components (App, Router, Auth Context, Theme Context, Pages)
    - Write `docs/architecture/03-components/backend-services.md` with service architecture
    - Document all API services (Auth, Question, Evaluation, Media services)
    - Include component dependency diagrams using Mermaid graph syntax
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.7_

  - [ ] 2.4 Document state management and routing
    - Write `docs/architecture/03-components/state-management.md` documenting React Context usage
    - Document Auth Context and Theme Context patterns
    - Write `docs/architecture/03-components/routing.md` with navigation flow diagram
    - Document all routes and their corresponding page components
    - Include route protection and authentication requirements
    - _Requirements: 2.5, 2.6_

  - [ ] 2.5 Create database Entity-Relationship diagram
    - Write `docs/architecture/05-database/schema-overview.md` with Mermaid ER diagram
    - Document all major tables (users, user_profiles, evaluations, questions, submissions, scorecards)
    - Show all foreign key relationships with cardinality
    - Include table descriptions and purposes
    - _Requirements: 4.1, 4.3_

  - [ ] 2.6 Document all database tables
    - Create individual table documentation files in `docs/architecture/05-database/tables/`
    - Document schema with columns, types, and constraints for each table
    - Document foreign key relationships and referenced-by relationships
    - Document JSONB field structures with TypeScript interfaces
    - Include example queries for common operations
    - _Requirements: 4.2, 4.3, 4.6, 4.7_

  - [ ] 2.7 Document Row Level Security policies and indexes
    - Write `docs/architecture/05-database/rls-policies.md` documenting all RLS policies
    - Document policy conditions, operations (SELECT/INSERT/UPDATE/DELETE), and roles
    - Explain purpose and security rationale for each policy
    - Write `docs/architecture/05-database/indexes.md` documenting all database indexes
    - Document index columns, types (btree, gin), and performance purposes
    - _Requirements: 4.4, 4.5_


- [ ] 3. Phase 3: Data Flows and API Documentation (Week 4)
  - Document all major data flows with sequence diagrams
  - Create comprehensive API endpoint documentation
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [ ] 3.1 Create authentication flow sequence diagram
    - Write `docs/architecture/04-data-flows/authentication-flow.md` with Mermaid sequence diagram
    - Document login flow from credential entry to dashboard redirect
    - Show interactions between User, Frontend, Auth Service, Supabase Auth, and Database
    - Document both success and error paths
    - Identify data transformations (JWT generation, session storage)
    - Document validation points (credential verification, token validation)
    - _Requirements: 3.2, 3.7_

  - [ ] 3.2 Create evaluation flow sequence diagram
    - Write `docs/architecture/04-data-flows/evaluation-flow.md` with Mermaid sequence diagram
    - Document flow from question generation to scorecard creation
    - Show interactions between Frontend, Evaluation Service, Question Service, AI Provider, and Database
    - Document data transformations (question selection, answer validation, score calculation)
    - Include validation points and error handling
    - _Requirements: 3.3, 3.7_

  - [ ] 3.3 Create practice question flow sequence diagram
    - Write `docs/architecture/04-data-flows/practice-flow.md` with Mermaid sequence diagram
    - Document question retrieval flow including caching mechanism
    - Show cache hit and cache miss paths
    - Document data transformations (question filtering, randomization)
    - Include validation points for skill level and difficulty
    - _Requirements: 3.4, 3.7_

  - [ ] 3.4 Create AI integration flow sequence diagram
    - Write `docs/architecture/04-data-flows/ai-integration-flow.md` with Mermaid sequence diagram
    - Document AI provider selection and fallback mechanism
    - Show primary provider (Groq), secondary (OpenAI), tertiary (Anthropic) fallback chain
    - Document error handling and retry logic
    - Include rate limiting and quota management
    - _Requirements: 3.5, 3.7_


  - [ ] 3.5 Create API overview and versioning documentation
    - Write `docs/architecture/06-api/api-overview.md` documenting REST API architecture
    - Document base URL, authentication approach, and common headers
    - Write `docs/architecture/06-api/versioning.md` documenting API versioning strategy
    - Document version format, deprecation policy, and migration guidelines
    - _Requirements: 5.7_

  - [ ] 3.6 Document all API endpoints
    - Create endpoint documentation files in `docs/architecture/06-api/endpoints/`
    - Document auth endpoints (login, signup, logout, refresh) in `auth.md`
    - Document question endpoints (list, get, create, update) in `questions.md`
    - Document evaluation endpoints (create, submit, get results) in `evaluations.md`
    - For each endpoint: HTTP method, path, authentication requirements, request/response schemas
    - Include error responses with status codes (400, 401, 403, 404, 429, 500)
    - Add example requests and responses with curl commands
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.6_

  - [ ] 3.7 Document rate limiting and API policies
    - Add rate limiting section to `docs/architecture/06-api/api-overview.md`
    - Document rate limits per endpoint (requests per minute/hour)
    - Document rate limit headers (X-RateLimit-Limit, X-RateLimit-Remaining)
    - Document rate limit error responses (429 Too Many Requests)
    - _Requirements: 5.5_

- [ ] 4. Phase 4: Security and Deployment Documentation (Week 5)
  - Document security architecture and measures
  - Create deployment architecture and procedures
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8_

  - [ ] 4.1 Document authentication and authorization
    - Write `docs/architecture/07-security/authentication.md` documenting Supabase Auth mechanism
    - Document JWT token structure, expiration, and refresh flow
    - Document session management and storage (localStorage)
    - Write `docs/architecture/07-security/authorization.md` documenting authorization patterns
    - Document role-based access control (authenticated, admin, service_role)
    - Document RLS policy enforcement and user context
    - _Requirements: 6.1, 6.2_


  - [ ] 4.2 Document encryption and security configuration
    - Write `docs/architecture/07-security/encryption.md` documenting data encryption
    - Document encryption at rest (Supabase PostgreSQL encryption)
    - Document encryption in transit (TLS/HTTPS for all connections)
    - Write `docs/architecture/07-security/security-headers.md` documenting security configuration
    - Document CORS configuration and allowed origins
    - Document Content Security Policy (CSP) headers
    - Document other security headers (X-Frame-Options, X-Content-Type-Options)
    - _Requirements: 6.3, 6.4, 6.6_

  - [ ] 4.3 Document API key management and input validation
    - Add API key management section to security documentation
    - Document environment variable naming conventions (VITE_*, SUPABASE_*)
    - Document key rotation procedures and best practices
    - Document input validation and sanitization approaches
    - Document validation libraries and patterns used
    - Document XSS and SQL injection prevention measures
    - _Requirements: 6.5, 6.7_

  - [ ] 4.4 Document security vulnerabilities and mitigations
    - Create section for known vulnerabilities (if any exist)
    - Document mitigation strategies for each vulnerability
    - Document security update procedures
    - Document security incident response process
    - _Requirements: 6.8_

  - [ ] 4.5 Create deployment architecture diagram
    - Write `docs/architecture/08-deployment/deployment-overview.md` with Mermaid deployment diagram
    - Show all infrastructure components (GitHub, Firebase Hosting, Supabase Cloud, AI Providers)
    - Document deployment flow from developer workstation to production
    - Show CDN distribution and user access paths
    - _Requirements: 7.1, 1.4_

  - [ ] 4.6 Document CI/CD pipeline
    - Write `docs/architecture/08-deployment/ci-cd.md` documenting GitHub Actions pipeline
    - Document workflow triggers (push to main, pull requests)
    - Document build steps for frontend (Vite build) and backend (Edge Functions)
    - Document test execution and validation steps
    - Document deployment steps to Firebase and Supabase
    - _Requirements: 7.2_


  - [ ] 4.7 Document environments and deployment procedures
    - Write `docs/architecture/08-deployment/environments.md` documenting all environments
    - Document development environment configuration and setup
    - Document staging environment (if exists) configuration
    - Document production environment configuration
    - Document environment-specific variables and settings
    - Write deployment steps for each component (frontend, backend, database migrations)
    - Document rollback procedures for failed deployments
    - _Requirements: 7.3, 7.4, 7.5, 7.6_

  - [ ] 4.8 Document monitoring and disaster recovery
    - Add monitoring section to deployment documentation
    - Document logging setup (Supabase logs, Firebase logs)
    - Document error tracking and alerting
    - Document performance monitoring approaches
    - Document backup procedures for database
    - Document disaster recovery procedures and RTO/RPO targets
    - _Requirements: 7.7, 7.8_

- [ ] 5. Phase 5: Performance and Integration Documentation (Week 6)
  - Document performance characteristics and optimization
  - Document all external service integrations
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_

  - [ ] 5.1 Document performance characteristics and caching
    - Write `docs/architecture/09-performance/performance-overview.md` documenting current metrics
    - Document response times for key operations (login, question load, evaluation)
    - Document throughput and concurrent user capacity
    - Write `docs/architecture/09-performance/caching.md` documenting caching strategies
    - Document question bank caching mechanism
    - Document evaluation result caching
    - Document cache invalidation strategies
    - _Requirements: 8.1, 8.2_

  - [ ] 5.2 Document optimization and scaling strategies
    - Write `docs/architecture/09-performance/optimization.md` documenting query optimization
    - Document database query optimization approaches (indexes, query planning)
    - Document N+1 query prevention strategies
    - Write `docs/architecture/09-performance/scaling.md` documenting scaling approaches
    - Document horizontal scaling capabilities (Supabase auto-scaling)
    - Document load balancing strategies
    - Document CDN usage for static assets (Firebase CDN)
    - _Requirements: 8.3, 8.4, 8.6, 8.7_


  - [ ] 5.3 Document bottlenecks and performance testing
    - Add bottlenecks section to performance documentation
    - Document known performance limitations (database query limits, API rate limits)
    - Document single points of failure
    - Add performance testing recommendations
    - Document load testing approaches and tools
    - Document performance benchmarking procedures
    - _Requirements: 8.5, 8.8_

  - [ ] 5.4 Document Supabase integration
    - Write `docs/architecture/10-integrations/supabase.md` documenting Supabase integration
    - Document Supabase client initialization and configuration
    - Document database connection and query patterns
    - Document authentication integration (signIn, signUp, signOut)
    - Document storage integration for media files
    - Document Edge Functions usage (if any)
    - _Requirements: 11.1_

  - [ ] 5.5 Document AI provider integration
    - Write `docs/architecture/10-integrations/ai-providers.md` documenting AI integrations
    - Document Groq API integration (primary provider)
    - Document OpenAI API integration (secondary fallback)
    - Document Anthropic API integration (tertiary fallback)
    - Document provider selection logic and fallback mechanism
    - Document rate limits and quota management for each provider
    - Document error handling and retry strategies
    - _Requirements: 11.2, 11.6, 11.7_

  - [ ] 5.6 Document other integrations
    - Write `docs/architecture/10-integrations/web-speech-api.md` documenting voice input
    - Document Web Speech API integration for voice-to-text
    - Document browser compatibility and fallback behavior
    - Write `docs/architecture/10-integrations/third-party-libraries.md` documenting libraries
    - Document Radix UI integration and component usage
    - Document Framer Motion integration for animations
    - Document GSAP integration for complex animations
    - Document shadcn/ui component library usage
    - Document Firebase integration (if used for hosting/analytics)
    - _Requirements: 11.3, 11.4, 11.5_


- [ ] 6. Phase 6: Architecture Decision Records and Onboarding (Week 7)
  - Create all required Architecture Decision Records
  - Create comprehensive developer onboarding documentation
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8_

  - [ ] 6.1 Create ADR index and template
    - Write `docs/architecture/11-adrs/README.md` as ADR index
    - List all ADRs with titles, status, and brief descriptions
    - Organize ADRs chronologically with links
    - Ensure ADR template exists at `docs/architecture/11-adrs/template.md`
    - Verify template includes all required sections (Status, Context, Decision, Consequences, Alternatives, References)
    - _Requirements: 9.1, 9.2_

  - [ ] 6.2 Create ADR: Supabase over Firebase
    - Write `docs/architecture/11-adrs/001-supabase-over-firebase.md`
    - Document context: need for backend database and authentication
    - Document decision: chose Supabase over Firebase
    - Document consequences: PostgreSQL benefits, RLS capabilities, open-source
    - Document alternatives considered: Firebase, AWS Amplify, custom backend
    - Include rationale for each alternative not chosen
    - _Requirements: 9.3, 9.8_

  - [ ] 6.3 Create ADR: React with TypeScript
    - Write `docs/architecture/11-adrs/002-react-typescript.md`
    - Document context: need for modern frontend framework with type safety
    - Document decision: chose React 18 with TypeScript
    - Document consequences: type safety, large ecosystem, performance benefits
    - Document alternatives considered: Vue, Angular, plain JavaScript
    - _Requirements: 9.4, 9.8_

  - [ ] 6.4 Create ADR: Tailwind CSS and DaisyUI
    - Write `docs/architecture/11-adrs/003-tailwind-daisyui.md`
    - Document context: need for efficient styling system with component library
    - Document decision: chose Tailwind CSS with DaisyUI and shadcn/ui
    - Document consequences: utility-first approach, rapid development, consistency
    - Document alternatives considered: styled-components, CSS modules, Material-UI
    - _Requirements: 9.5, 9.8_

  - [ ] 6.5 Create ADR: Mermaid for diagrams
    - Write `docs/architecture/11-adrs/004-mermaid-diagrams.md`
    - Document context: need for version-controllable, maintainable diagrams
    - Document decision: chose Mermaid for all architecture diagrams
    - Document consequences: text-based, GitHub rendering, easy updates
    - Document alternatives considered: PlantUML, Draw.io, Lucidchart, Graphviz
    - _Requirements: 9.6, 9.8_


  - [ ] 6.6 Create ADR: AI provider strategy
    - Write `docs/architecture/11-adrs/005-ai-provider-strategy.md`
    - Document context: need for reliable AI-powered question generation and analysis
    - Document decision: multi-provider strategy with Groq primary, OpenAI/Anthropic fallback
    - Document consequences: reliability through redundancy, cost optimization, flexibility
    - Document alternatives considered: single provider, no AI integration, custom models
    - _Requirements: 9.7, 9.8_

  - [ ] 6.7 Create Getting Started guide
    - Write `docs/architecture/12-onboarding/getting-started.md`
    - Provide quick start guide for new developers (clone, install, run)
    - Include 5-minute setup instructions
    - Link to detailed setup guides for more information
    - Include troubleshooting section for common issues
    - _Requirements: 10.1_

  - [ ] 6.8 Create prerequisites and local setup documentation
    - Write `docs/architecture/12-onboarding/prerequisites.md`
    - Document required knowledge (React, TypeScript, PostgreSQL basics)
    - Document required tools (Node.js 18+, npm/yarn, Git, VS Code)
    - Document recommended VS Code extensions
    - Write `docs/architecture/12-onboarding/local-setup.md`
    - Document detailed local development setup steps
    - Document environment variable configuration
    - Document database setup and seeding
    - _Requirements: 10.2, 10.3_

  - [ ] 6.9 Create workflows and code organization documentation
    - Write `docs/architecture/12-onboarding/workflows.md`
    - Document common development workflows (feature development, bug fixes, releases)
    - Document Git branching strategy and commit conventions
    - Document code review process
    - Write `docs/architecture/12-onboarding/code-organization.md`
    - Document directory structure and file organization
    - Document naming conventions for files and components
    - Document code style guidelines
    - Include links to key files with explanations
    - _Requirements: 10.4, 10.5, 10.8_

  - [ ] 6.10 Create testing and debugging documentation
    - Write `docs/architecture/12-onboarding/testing.md`
    - Document testing strategies (unit, integration, property-based)
    - Document how to run tests (npm test, npm run test:watch)
    - Document test file organization and naming
    - Document testing libraries (Jest, fast-check, React Testing Library)
    - Write `docs/architecture/12-onboarding/debugging.md`
    - Document debugging techniques for frontend (React DevTools, browser debugger)
    - Document debugging techniques for backend (Supabase logs, console logging)
    - Document common debugging scenarios and solutions
    - _Requirements: 10.6, 10.7_


- [ ] 7. Phase 7: Polish, Cross-References, and Code Examples (Week 8)
  - Add comprehensive cross-references between sections
  - Add code examples for common patterns
  - Create glossary and validate completeness
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.7, 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7_

  - [ ] 7.1 Add cross-references between related sections
    - Review all documentation files and identify related concepts
    - Add "See also" sections with links to related documentation
    - Add cross-references from component docs to API docs
    - Add cross-references from data flow docs to component docs
    - Add cross-references from security docs to deployment docs
    - Ensure bidirectional linking where appropriate
    - _Requirements: 14.3_

  - [ ] 7.2 Add links to relevant code files
    - Add code file links to component documentation
    - Link to actual React component files from frontend-components.md
    - Link to service files from backend-services.md
    - Link to database migration files from database documentation
    - Use relative paths from docs/ to code files
    - _Requirements: 14.4_

  - [ ] 7.3 Add breadcrumb navigation to multi-file sections
    - Add breadcrumb navigation to all files in numbered sections
    - Format: "Architecture > Section Name > Document Name"
    - Include links to parent sections
    - Add "Previous" and "Next" links where logical sequence exists
    - _Requirements: 14.7_

  - [ ] 7.4 Add code examples for common patterns
    - Add React component composition examples to component documentation
    - Add authentication flow code examples (login, signup, protected routes)
    - Add API usage examples (fetching data, error handling, retries)
    - Add database query examples (CRUD operations, joins, aggregations)
    - Add state management examples (Context usage, custom hooks)
    - Ensure all code examples use TypeScript
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5_

  - [ ] 7.5 Add syntax highlighting and comments to code examples
    - Verify all code blocks specify language identifier (typescript, bash, sql, yaml)
    - Add explanatory comments to all code examples longer than 5 lines
    - Document step-by-step what each code section does
    - Add "Expected Output" sections where applicable
    - Add "Common Pitfalls" sections for tricky examples
    - _Requirements: 15.6, 15.7_


  - [ ] 7.6 Create comprehensive glossary
    - Write `docs/architecture/glossary.md` with all technical terms
    - Define terms alphabetically (API, Backend, C4 Model, Component, etc.)
    - Include context for how each term is used in the system
    - Add usage examples for each term
    - Add cross-references to related terms
    - Add links to relevant documentation sections
    - _Requirements: 14.5_

  - [ ] 7.7 Create comprehensive table of contents
    - Update main README.md with complete table of contents
    - Ensure consistent heading hierarchy across all files (H1 for title, H2 for major sections)
    - Verify no heading levels are skipped
    - Add section numbers where appropriate
    - _Requirements: 14.1, 14.2_

  - [ ] 7.8 Create maintenance and version history documentation
    - Write `docs/architecture/maintenance.md` documenting maintenance procedures
    - Document when documentation must be updated (code changes, architecture changes)
    - Document documentation review process
    - Document documentation quality checklist
    - Write `docs/architecture/version-history.md` tracking documentation versions
    - Document initial version 1.0.0 with creation date and contributors
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

- [ ] 8. Phase 8: Validation, Testing, and Finalization
  - Run all validation scripts and fix issues
  - Create PNG exports for complex diagrams
  - Set up automated testing for documentation
  - _Requirements: 13.2, 13.5, 13.6_

  - [ ] 8.1 Run validation scripts and fix all issues
    - Run `scripts/check-docs-completeness.sh` and fix missing files/sections
    - Run `scripts/validate-mermaid.sh` and fix any Mermaid syntax errors
    - Run `scripts/validate-links.ts` and fix all broken links
    - Run `scripts/check-outdated-docs.ts` and update version numbers
    - Verify all validation scripts pass without errors
    - _Requirements: 13.2_

  - [ ]* 8.2 Create PNG exports for complex diagrams
    - Identify diagrams with more than 20 nodes or 30 edges
    - Use Mermaid CLI to export complex diagrams to PNG
    - Save PNG exports to `docs/diagrams/exports/`
    - Add fallback image references in markdown files
    - Verify PNG exports render correctly
    - _Requirements: 13.5_


  - [ ]* 8.3 Set up automated documentation testing
    - Install testing dependencies (jest, fast-check, gray-matter, glob)
    - Create `tests/docs/` directory for documentation tests
    - Write unit tests for specific documentation artifacts (C4 diagrams exist, ADR template complete)
    - Write property-based tests for universal properties (all diagrams use Mermaid, all docs have metadata)
    - Add `npm run test:docs` script to package.json
    - Integrate documentation tests into CI/CD pipeline
    - _Requirements: 13.2_

  - [ ]* 8.4 Verify diagram rendering compatibility
    - Test all diagrams render correctly in GitHub preview
    - Test all diagrams render correctly in GitLab (if applicable)
    - Test all diagrams work in dark mode
    - Test diagrams in common Markdown viewers (VS Code, Typora)
    - Document any rendering issues and workarounds
    - _Requirements: 13.2, 13.3, 13.6_

  - [ ] 8.5 Final review and quality check
    - Review all documentation for spelling and grammar errors
    - Verify all metadata is complete and accurate
    - Verify all cross-references are accurate
    - Verify all code examples are tested and working
    - Run manual testing checklist from design document
    - Get peer review from at least one team member
    - _Requirements: 12.4_

  - [ ] 8.6 Update main project README
    - Add link to architecture documentation in main project README.md
    - Add brief description of what's documented
    - Add quick links to most important sections (Getting Started, API Docs, Database Schema)
    - Update project documentation section
    - _Requirements: 14.1_

- [ ] 9. Checkpoint - Documentation Complete
  - Ensure all validation scripts pass
  - Ensure all diagrams render correctly
  - Ensure all links work
  - Ask the user if questions arise or if any sections need revision

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP delivery
- Each task references specific requirements for traceability
- The 8-phase approach allows for incremental progress and validation
- Checkpoints ensure quality at major milestones
- Property-based tests validate universal correctness properties
- All diagrams use Mermaid for version control and maintainability
- Documentation is stored in version control alongside code
- CI/CD integration ensures documentation stays synchronized with code

## Implementation Guidelines

1. Follow the phase order for logical dependency management
2. Complete all non-optional tasks in each phase before moving to the next
3. Run validation scripts frequently during development
4. Test diagram rendering in GitHub preview before committing
5. Use the provided templates for consistency
6. Add cross-references as you write to maintain context
7. Keep diagrams simple and focused (split if too complex)
8. Include code examples that can be copy-pasted and run
9. Update version history after completing each phase
10. Get peer review for major sections before finalizing

