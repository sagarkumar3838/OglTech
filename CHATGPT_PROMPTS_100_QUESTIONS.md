# ChatGPT Prompts - Generate 100 Questions Per Skill/Level

## How to Use

1. Copy the prompt for the skill and level you need
2. Paste into ChatGPT
3. ChatGPT will generate 100 questions in CSV format
4. Copy the output and save as `questions/SKILL-LEVEL.csv`
5. Upload using: `npm run upload:upsert questions/SKILL-LEVEL.csv`

---

## PostgreSQL Prompts

### PostgreSQL - Beginner (Need 10 more)
```
Generate exactly 10 PostgreSQL beginner-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: postgresql (lowercase)
- level: beginner (lowercase)
- Topics: Basic SQL syntax, SELECT statements, WHERE clauses, basic JOINs, INSERT/UPDATE/DELETE, data types, primary keys
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question (e.g., "SELECT Statement", "Data Types", "Primary Keys")
- No quotes around values unless they contain commas
- Escape any commas in text with quotes

Example row:
postgresql,beginner,What SQL command is used to retrieve data from a database?,SELECT,INSERT,UPDATE,DELETE,A,SELECT is used to query and retrieve data from database tables,SELECT Statement
```

### PostgreSQL - Intermediate (Need 25 more)
```
Generate exactly 25 PostgreSQL intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: postgresql (lowercase)
- level: intermediate (lowercase)
- Topics: Complex JOINs, subqueries, indexes, transactions, views, stored procedures, triggers, window functions, CTEs
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
postgresql,intermediate,What is the purpose of a database index?,To speed up query performance,To store data,To create backups,To delete records,A,Indexes improve query performance by allowing faster data retrieval,Indexes
```

### PostgreSQL - Advanced (Need 65 more)
```
Generate exactly 65 PostgreSQL advanced-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: postgresql (lowercase)
- level: advanced (lowercase)
- Topics: Query optimization, partitioning, replication, JSONB, full-text search, performance tuning, advanced indexing, materialized views, PL/pgSQL
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
postgresql,advanced,What is the benefit of table partitioning in PostgreSQL?,Improved query performance on large tables,Automatic backups,Better security,Faster inserts only,A,Partitioning divides large tables into smaller pieces for better query performance,Table Partitioning
```

---

## TypeScript Prompts

### TypeScript - Intermediate (Need 100 questions)
```
Generate exactly 100 TypeScript intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: typescript (lowercase)
- level: intermediate (lowercase)
- Topics: Generics, utility types, type guards, mapped types, conditional types, decorators, modules, namespaces, advanced interfaces
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
typescript,intermediate,What is a generic type in TypeScript?,A type that can work with multiple data types,A specific data type,A runtime type,A JavaScript feature,A,Generics allow creating reusable components that work with multiple types,Generics
```

### TypeScript - Advanced (Need 99 more)
```
Generate exactly 99 TypeScript advanced-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: typescript (lowercase)
- level: advanced (lowercase)
- Topics: Advanced generics, template literal types, infer keyword, recursive types, type manipulation, compiler API, declaration merging, advanced decorators
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
typescript,advanced,What does the infer keyword do in TypeScript?,Extracts types from conditional types,Infers variable types,Creates new types,Validates types,A,The infer keyword is used within conditional types to extract and name types,Conditional Types
```

---

## Jest Prompts

### Jest - Intermediate (Need 100 questions)
```
Generate exactly 100 Jest intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: jest (lowercase)
- level: intermediate (lowercase)
- Topics: Mocking, spies, async testing, snapshot testing, test coverage, setup/teardown, custom matchers, testing React components
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
jest,intermediate,What is the purpose of jest.mock()?,To mock module dependencies,To run tests,To create snapshots,To measure coverage,A,jest.mock() is used to automatically mock module dependencies in tests,Mocking
```

### Jest - Advanced (Need 72 more)
```
Generate exactly 72 Jest advanced-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: jest (lowercase)
- level: advanced (lowercase)
- Topics: Custom test environments, advanced mocking strategies, performance testing, integration testing, test architecture, CI/CD integration
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
jest,advanced,How do you create a custom Jest test environment?,Extend jest-environment-node or jest-environment-jsdom,Use a plugin,Modify package.json,Create a config file,A,Custom environments are created by extending the base Jest environment classes,Test Environments
```

---

## Kotlin Prompts

### Kotlin - Intermediate (Need 100 questions)
```
Generate exactly 100 Kotlin intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: kotlin (lowercase)
- level: intermediate (lowercase)
- Topics: Coroutines, sealed classes, data classes, extension functions, higher-order functions, lambdas, collections, null safety
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
kotlin,intermediate,What is a coroutine in Kotlin?,A lightweight thread for asynchronous programming,A data structure,A class type,A loop construct,A,Coroutines provide a way to write asynchronous code that looks synchronous,Coroutines
```

### Kotlin - Advanced (Need 78 more)
```
Generate exactly 78 Kotlin advanced-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: kotlin (lowercase)
- level: advanced (lowercase)
- Topics: Flow, channels, advanced coroutines, DSLs, inline functions, reified types, delegation, multiplatform
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
kotlin,advanced,What is the purpose of reified type parameters in Kotlin?,To access type information at runtime in inline functions,To create generic types,To define interfaces,To handle nulls,A,Reified type parameters allow accessing actual type arguments at runtime in inline functions,Reified Types
```

---

## Kubernetes Prompts

### Kubernetes - Intermediate (Need 2 more)
```
Generate exactly 2 Kubernetes intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: kubernetes (lowercase)
- level: intermediate (lowercase)
- Topics: Services, ingress, config maps, secrets, persistent volumes, stateful sets, daemon sets
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
kubernetes,intermediate,What is a Kubernetes Service?,An abstraction to expose pods as a network service,A container,A volume,A namespace,A,Services provide stable networking for pods that may be ephemeral,Services
```

### Kubernetes - Advanced (Need 99 more)
```
Generate exactly 99 Kubernetes advanced-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: kubernetes (lowercase)
- level: advanced (lowercase)
- Topics: Custom resources, operators, RBAC, network policies, helm, service mesh, cluster autoscaling, monitoring
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
kubernetes,advanced,What is a Kubernetes Operator?,A pattern for extending Kubernetes with custom controllers,A user role,A monitoring tool,A deployment strategy,A,Operators use custom resources and controllers to manage complex applications,Operators
```

---

## Linux Prompts

### Linux - Intermediate (Need 100 questions)
```
Generate exactly 100 Linux intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: linux (lowercase)
- level: intermediate (lowercase)
- Topics: Shell scripting, process management, networking, package management, systemd, cron jobs, file permissions, SSH
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
linux,intermediate,What command is used to schedule recurring tasks in Linux?,crontab,schedule,timer,task,A,crontab is used to create and manage cron jobs for scheduled tasks,Cron Jobs
```

### Linux - Advanced (Need 107 more)
```
Generate exactly 100 Linux advanced-level multiple-choice questions in CSV format (split into 2 prompts of 50 each if needed).

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: linux (lowercase)
- level: advanced (lowercase)
- Topics: Kernel modules, performance tuning, advanced networking, security hardening, LVM, RAID, SELinux, system optimization
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
linux,advanced,What is the purpose of SELinux?,Mandatory access control security,File encryption,Network firewall,User authentication,A,SELinux provides mandatory access control to enhance system security,SELinux
```

---

## MongoDB Prompts

### MongoDB - Intermediate (Need 100 questions)
```
Generate exactly 100 MongoDB intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: mongodb (lowercase)
- level: intermediate (lowercase)
- Topics: Aggregation pipeline, indexes, replication, sharding basics, data modeling, transactions, change streams
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
mongodb,intermediate,What is the MongoDB aggregation pipeline?,A framework for data processing and transformation,A backup tool,A replication method,A query language,A,The aggregation pipeline processes documents through multiple stages to transform data,Aggregation
```

### MongoDB - Advanced (Need 35 more)
```
Generate exactly 35 MongoDB advanced-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: mongodb (lowercase)
- level: advanced (lowercase)
- Topics: Advanced sharding, performance optimization, security, backup strategies, monitoring, Atlas features
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
mongodb,advanced,What is zone sharding in MongoDB?,Controlling data distribution across shards based on shard key ranges,A backup method,A security feature,A query optimization,A,Zone sharding allows controlling which data resides on which shards for geographic distribution,Sharding
```

---

## Node.js Prompts

### Node.js - Intermediate (Need 100 questions)
```
Generate exactly 100 Node.js intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: nodejs (lowercase)
- level: intermediate (lowercase)
- Topics: Express.js, middleware, async/await, streams, buffers, file system, HTTP modules, error handling, npm
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
nodejs,intermediate,What is middleware in Express.js?,Functions that have access to request and response objects,A database,A template engine,A testing framework,A,Middleware functions can modify request/response objects and control the request-response cycle,Middleware
```

### Node.js - Advanced (Need 100 questions)
```
Generate exactly 100 Node.js advanced-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: nodejs (lowercase)
- level: advanced (lowercase)
- Topics: Cluster module, worker threads, performance optimization, memory management, security best practices, microservices
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
nodejs,advanced,What is the purpose of the cluster module in Node.js?,To create child processes that share server ports,To manage databases,To handle HTTP requests,To compile code,A,The cluster module allows creating multiple worker processes to handle load across CPU cores,Cluster Module
```

---

## Continue in next file...
