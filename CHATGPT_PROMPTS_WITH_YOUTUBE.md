# ChatGPT Prompts - 100 Questions with YouTube Links

## IMPORTANT: CSV Format with YouTube Search Queries

All prompts now include YouTube search queries in 5 languages for better learning resources!

**CSV Header:**
```
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu
```

---

## PostgreSQL - Beginner (100 questions)

```
Generate exactly 10 PostgreSQL beginner-level multiple-choice questions in CSV format with YouTube search queries.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: postgresql (lowercase)
- level: beginner (lowercase)
- Topics: Basic SQL syntax, SELECT statements, WHERE clauses, basic JOINs, INSERT/UPDATE/DELETE, data types, primary keys
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question
- youtube_english: YouTube search query in English (e.g., "PostgreSQL SELECT statement tutorial")
- youtube_hindi: YouTube search query in Hindi (e.g., "PostgreSQL SELECT statement tutorial Hindi")
- youtube_kannada: YouTube search query in Kannada (e.g., "PostgreSQL SELECT statement tutorial Kannada")
- youtube_tamil: YouTube search query in Tamil (e.g., "PostgreSQL SELECT statement tutorial Tamil")
- youtube_telugu: YouTube search query in Telugu (e.g., "PostgreSQL SELECT statement tutorial Telugu")

Example row:
postgresql,beginner,What SQL command is used to retrieve data from a database?,SELECT,INSERT,UPDATE,DELETE,A,SELECT is used to query and retrieve data from database tables,SELECT Statement,PostgreSQL SELECT statement tutorial,PostgreSQL SELECT statement tutorial Hindi,PostgreSQL SELECT statement tutorial Kannada,PostgreSQL SELECT statement tutorial Tamil,PostgreSQL SELECT statement tutorial Telugu
```

---

## TypeScript - Intermediate (100 questions)

```
Generate exactly 100 TypeScript intermediate-level multiple-choice questions in CSV format with YouTube search queries.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: typescript (lowercase)
- level: intermediate (lowercase)
- Topics: Generics, utility types, type guards, mapped types, conditional types, decorators, modules, namespaces, advanced interfaces
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question
- Include YouTube search queries in all 5 languages

Example row:
typescript,intermediate,What is a generic type in TypeScript?,A type that can work with multiple data types,A specific data type,A runtime type,A JavaScript feature,A,Generics allow creating reusable components that work with multiple types,Generics,TypeScript generics tutorial,TypeScript generics tutorial Hindi,TypeScript generics tutorial Kannada,TypeScript generics tutorial Tamil,TypeScript generics tutorial Telugu
```

---

## Go - Beginner (100 questions - FRESH START)

```
Generate exactly 100 Go (Golang) beginner-level multiple-choice questions in CSV format with YouTube search queries.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: go (lowercase)
- level: beginner (lowercase)
- Topics: Basic syntax, variables, data types, functions, arrays, slices, maps, structs, control flow, packages
- Each question must have 4 distinct options (A, B, C, D) - NOT concept keywords!
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question
- Include YouTube search queries in all 5 languages

Example row:
go,beginner,What keyword is used to declare a variable in Go?,var,let,const,dim,A,The var keyword is used to declare variables in Go,Variables,Go variables tutorial,Go variables tutorial Hindi,Go variables tutorial Kannada,Go variables tutorial Tamil,Go variables tutorial Telugu

IMPORTANT: Each option must be a complete answer choice, NOT just a concept word!
```

---

## Kubernetes - Advanced (99 questions)

```
Generate exactly 99 Kubernetes advanced-level multiple-choice questions in CSV format with YouTube search queries.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: kubernetes (lowercase)
- level: advanced (lowercase)
- Topics: Custom resources, operators, RBAC, network policies, helm, service mesh, cluster autoscaling, monitoring
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question
- Include YouTube search queries in all 5 languages

Example row:
kubernetes,advanced,What is a Kubernetes Operator?,A pattern for extending Kubernetes with custom controllers,A user role,A monitoring tool,A deployment strategy,A,Operators use custom resources and controllers to manage complex applications,Operators,Kubernetes operators tutorial,Kubernetes operators tutorial Hindi,Kubernetes operators tutorial Kannada,Kubernetes operators tutorial Tamil,Kubernetes operators tutorial Telugu
```

---

## MongoDB - Intermediate (100 questions)

```
Generate exactly 100 MongoDB intermediate-level multiple-choice questions in CSV format with YouTube search queries.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: mongodb (lowercase)
- level: intermediate (lowercase)
- Topics: Aggregation pipeline, indexes, replication, sharding basics, data modeling, transactions, change streams
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question
- Include YouTube search queries in all 5 languages

Example row:
mongodb,intermediate,What is the MongoDB aggregation pipeline?,A framework for data processing and transformation,A backup tool,A replication method,A query language,A,The aggregation pipeline processes documents through multiple stages to transform data,Aggregation,MongoDB aggregation pipeline tutorial,MongoDB aggregation pipeline tutorial Hindi,MongoDB aggregation pipeline tutorial Kannada,MongoDB aggregation pipeline tutorial Tamil,MongoDB aggregation pipeline tutorial Telugu
```

---

## Node.js - Intermediate (100 questions)

```
Generate exactly 100 Node.js intermediate-level multiple-choice questions in CSV format with YouTube search queries.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: nodejs (lowercase)
- level: intermediate (lowercase)
- Topics: Express.js, middleware, async/await, streams, buffers, file system, HTTP modules, error handling, npm
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question
- Include YouTube search queries in all 5 languages

Example row:
nodejs,intermediate,What is middleware in Express.js?,Functions that have access to request and response objects,A database,A template engine,A testing framework,A,Middleware functions can modify request/response objects and control the request-response cycle,Middleware,Express middleware tutorial,Express middleware tutorial Hindi,Express middleware tutorial Kannada,Express middleware tutorial Tamil,Express middleware tutorial Telugu
```

---

## Java - Intermediate (100 questions)

```
Generate exactly 100 Java intermediate-level multiple-choice questions in CSV format with YouTube search queries.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: java (lowercase)
- level: intermediate (lowercase)
- Topics: Collections, generics, exceptions, multithreading, streams, lambda expressions, file I/O, JDBC
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question
- Include YouTube search queries in all 5 languages

Example row:
java,intermediate,What is a lambda expression in Java?,An anonymous function implementation,A data structure,A class type,A variable,A,Lambda expressions provide a concise way to represent anonymous functions,Lambda Expressions,Java lambda expressions tutorial,Java lambda expressions tutorial Hindi,Java lambda expressions tutorial Kannada,Java lambda expressions tutorial Tamil,Java lambda expressions tutorial Telugu
```

---

## JavaScript - Intermediate (100 questions)

```
Generate exactly 100 JavaScript intermediate-level multiple-choice questions in CSV format with YouTube search queries.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: javascript (lowercase)
- level: intermediate (lowercase)
- Topics: Closures, prototypes, async/await, promises, ES6+ features, modules, destructuring, spread operator, arrow functions
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question
- Include YouTube search queries in all 5 languages

Example row:
javascript,intermediate,What is a closure in JavaScript?,A function that has access to variables in its outer scope,A loop construct,A data type,An operator,A,Closures allow functions to access variables from an enclosing scope even after that scope has closed,Closures,JavaScript closures tutorial,JavaScript closures tutorial Hindi,JavaScript closures tutorial Kannada,JavaScript closures tutorial Tamil,JavaScript closures tutorial Telugu
```

---

## PHP - Intermediate (100 questions)

```
Generate exactly 100 PHP intermediate-level multiple-choice questions in CSV format with YouTube search queries.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: php (lowercase)
- level: intermediate (lowercase)
- Topics: OOP, namespaces, traits, error handling, sessions, cookies, file handling, PDO, security
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question
- Include YouTube search queries in all 5 languages

Example row:
php,intermediate,What is a trait in PHP?,A mechanism for code reuse in single inheritance,A data type,A function,A variable,A,Traits allow horizontal composition of behavior across independent classes,Traits,PHP traits tutorial,PHP traits tutorial Hindi,PHP traits tutorial Kannada,PHP traits tutorial Tamil,PHP traits tutorial Telugu
```

---

## Linux - Intermediate (100 questions)

```
Generate exactly 100 Linux intermediate-level multiple-choice questions in CSV format with YouTube search queries.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: linux (lowercase)
- level: intermediate (lowercase)
- Topics: Shell scripting, process management, networking, package management, systemd, cron jobs, file permissions, SSH
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question
- Include YouTube search queries in all 5 languages

Example row:
linux,intermediate,What command is used to schedule recurring tasks in Linux?,crontab,schedule,timer,task,A,crontab is used to create and manage cron jobs for scheduled tasks,Cron Jobs,Linux crontab tutorial,Linux crontab tutorial Hindi,Linux crontab tutorial Kannada,Linux crontab tutorial Tamil,Linux crontab tutorial Telugu
```

---

## Usage Instructions

1. Copy the prompt for your skill/level
2. Paste into ChatGPT
3. ChatGPT will generate questions with YouTube links in 5 languages
4. Save as `questions/SKILL-LEVEL.csv`
5. Upload: `npm run upload:upsert questions/SKILL-LEVEL.csv`

## YouTube Search Query Format

The YouTube columns should contain search-friendly queries like:
- English: "PostgreSQL SELECT statement tutorial"
- Hindi: "PostgreSQL SELECT statement tutorial Hindi"
- Kannada: "PostgreSQL SELECT statement tutorial Kannada"
- Tamil: "PostgreSQL SELECT statement tutorial Tamil"
- Telugu: "PostgreSQL SELECT statement tutorial Telugu"

These will be used to help users find relevant video tutorials!
