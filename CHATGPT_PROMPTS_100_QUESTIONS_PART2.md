# ChatGPT Prompts - Part 2 (Continued)

## OpenGL Prompts

### OpenGL - Intermediate (Need 100 questions)
```
Generate exactly 100 OpenGL intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: opengl (lowercase)
- level: intermediate (lowercase)
- Topics: Shaders, textures, lighting, transformations, buffers, vertex arrays, frame buffers, blending
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
opengl,intermediate,What is a shader in OpenGL?,A program that runs on the GPU,A texture,A buffer,A transformation matrix,A,Shaders are programs written in GLSL that execute on the graphics card,Shaders
```

### OpenGL - Advanced (Need 79 more)
```
Generate exactly 79 OpenGL advanced-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: opengl (lowercase)
- level: advanced (lowercase)
- Topics: Compute shaders, tessellation, geometry shaders, advanced rendering techniques, optimization, deferred rendering
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
opengl,advanced,What is deferred rendering in OpenGL?,A technique that separates geometry and lighting passes,A shader type,A buffer format,A texture method,A,Deferred rendering renders geometry first then applies lighting in a separate pass for efficiency,Deferred Rendering
```

---

## Oracle Prompts

### Oracle - Intermediate (Need 100 questions)
```
Generate exactly 100 Oracle intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: oracle (lowercase)
- level: intermediate (lowercase)
- Topics: PL/SQL, stored procedures, triggers, packages, cursors, exception handling, transactions, views
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
oracle,intermediate,What is PL/SQL in Oracle?,Oracle's procedural extension to SQL,A database tool,A backup utility,A monitoring system,A,PL/SQL combines SQL with procedural programming constructs,PL/SQL
```

### Oracle - Advanced (Need 60 more)
```
Generate exactly 60 Oracle advanced-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: oracle (lowercase)
- level: advanced (lowercase)
- Topics: Partitioning, RAC, Data Guard, performance tuning, RMAN, ASM, advanced PL/SQL, optimizer
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
oracle,advanced,What is Oracle RAC?,Real Application Clusters for high availability,A backup tool,A monitoring system,A security feature,A,RAC allows multiple instances to access a single database for high availability and scalability,RAC
```

---

## PHP Prompts

### PHP - Intermediate (Need 100 questions)
```
Generate exactly 100 PHP intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: php (lowercase)
- level: intermediate (lowercase)
- Topics: OOP, namespaces, traits, error handling, sessions, cookies, file handling, PDO, security
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
php,intermediate,What is a trait in PHP?,A mechanism for code reuse in single inheritance,A data type,A function,A variable,A,Traits allow horizontal composition of behavior across independent classes,Traits
```

### PHP - Advanced (Need 44 more)
```
Generate exactly 44 PHP advanced-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: php (lowercase)
- level: advanced (lowercase)
- Topics: Design patterns, dependency injection, PSR standards, performance optimization, opcache, generators, async PHP
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
php,advanced,What is dependency injection in PHP?,A design pattern for managing object dependencies,A security feature,A database connection,A file operation,A,Dependency injection provides objects with their dependencies rather than creating them internally,Dependency Injection
```

---

## Go Prompts

### Go - Beginner (Need 100 questions - FRESH START)
```
Generate exactly 100 Go (Golang) beginner-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: go (lowercase)
- level: beginner (lowercase)
- Topics: Basic syntax, variables, data types, functions, arrays, slices, maps, structs, control flow, packages
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question
- Make sure each option is a DISTINCT choice, not a concept keyword

Example row:
go,beginner,What keyword is used to declare a variable in Go?,var,let,const,dim,A,The var keyword is used to declare variables in Go,Variables

IMPORTANT: Each option must be a complete answer choice, NOT just a concept word!
```

### Go - Intermediate (Need 2 more)
```
Generate exactly 2 Go (Golang) intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: go (lowercase)
- level: intermediate (lowercase)
- Topics: Goroutines, channels, interfaces, error handling, defer, panic, recover, testing, modules
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
go,intermediate,What is a goroutine in Go?,A lightweight thread managed by Go runtime,A data structure,A package,A function type,A,Goroutines are functions that run concurrently with other functions,Goroutines
```

### Go - Advanced (Need 66 more)
```
Generate exactly 66 Go (Golang) advanced-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: go (lowercase)
- level: advanced (lowercase)
- Topics: Context, reflection, unsafe, cgo, performance optimization, memory management, advanced concurrency patterns
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
go,advanced,What is the purpose of the context package in Go?,To carry deadlines and cancellation signals across API boundaries,To manage databases,To handle HTTP requests,To format strings,A,The context package provides a way to pass request-scoped values and cancellation signals,Context
```

---

## HTML Prompts

### HTML - Intermediate (Need 100 questions)
```
Generate exactly 100 HTML intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: html (lowercase)
- level: intermediate (lowercase)
- Topics: Semantic HTML, forms, accessibility, meta tags, multimedia, canvas, SVG, data attributes, HTML5 APIs
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
html,intermediate,What is the purpose of the <article> tag?,To represent self-contained content,To create links,To add images,To format text,A,The article tag represents independent self-contained content that could be distributed separately,Semantic HTML
```

### HTML - Advanced (Need 128 more)
```
Generate exactly 100 HTML advanced-level multiple-choice questions in CSV format (you'll need to run this prompt twice: once for 100, once for 28).

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: html (lowercase)
- level: advanced (lowercase)
- Topics: Web components, shadow DOM, custom elements, template tag, microdata, ARIA, performance optimization, SEO
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
html,advanced,What is the Shadow DOM in HTML?,An encapsulated DOM tree attached to an element,A CSS feature,A JavaScript library,A browser extension,A,Shadow DOM provides encapsulation for DOM and CSS in web components,Web Components
```

---

## Java Prompts

### Java - Intermediate (Need 100 questions)
```
Generate exactly 100 Java intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: java (lowercase)
- level: intermediate (lowercase)
- Topics: Collections, generics, exceptions, multithreading, streams, lambda expressions, file I/O, JDBC
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
java,intermediate,What is a lambda expression in Java?,An anonymous function implementation,A data structure,A class type,A variable,A,Lambda expressions provide a concise way to represent anonymous functions,Lambda Expressions
```

### Java - Advanced (Need 116 more)
```
Generate exactly 100 Java advanced-level multiple-choice questions in CSV format (you'll need to run this twice: 100 + 16).

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: java (lowercase)
- level: advanced (lowercase)
- Topics: JVM internals, garbage collection, concurrency utilities, reflection, annotations, design patterns, performance tuning
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
java,advanced,What is the purpose of the volatile keyword in Java?,To ensure visibility of changes across threads,To make variables constant,To improve performance,To handle exceptions,A,The volatile keyword ensures that changes to a variable are visible to all threads,Concurrency
```

---

## JavaScript Prompts

### JavaScript - Intermediate (Need 100 questions)
```
Generate exactly 100 JavaScript intermediate-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: javascript (lowercase)
- level: intermediate (lowercase)
- Topics: Closures, prototypes, async/await, promises, ES6+ features, modules, destructuring, spread operator, arrow functions
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
javascript,intermediate,What is a closure in JavaScript?,A function that has access to variables in its outer scope,A loop construct,A data type,An operator,A,Closures allow functions to access variables from an enclosing scope even after that scope has closed,Closures
```

### JavaScript - Advanced (Need 85 more)
```
Generate exactly 85 JavaScript advanced-level multiple-choice questions in CSV format.

CSV Format (with header):
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic

Requirements:
- skill: javascript (lowercase)
- level: advanced (lowercase)
- Topics: Event loop, memory management, performance optimization, design patterns, functional programming, generators, proxies
- Each question must have 4 distinct options (A, B, C, D)
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of the correct answer
- topic: Main topic of the question

Example row:
javascript,advanced,What is the JavaScript event loop?,A mechanism that handles asynchronous operations,A loop statement,A function,A variable,A,The event loop manages the execution of asynchronous callbacks in JavaScript,Event Loop
```

---

## Summary

Total questions needed:
- PostgreSQL: 100 (10 + 25 + 65)
- TypeScript: 199 (100 + 99)
- Jest: 172 (100 + 72)
- Kotlin: 178 (100 + 78)
- Kubernetes: 101 (2 + 99)
- Linux: 207 (100 + 107)
- MongoDB: 135 (100 + 35)
- Node.js: 200 (100 + 100)
- OpenGL: 179 (100 + 79)
- Oracle: 160 (100 + 60)
- PHP: 144 (100 + 44)
- Go: 168 (100 + 2 + 66)
- HTML: 228 (100 + 128)
- Java: 216 (100 + 116)
- JavaScript: 185 (100 + 85)

Use these prompts in ChatGPT to generate questions, then upload with:
```bash
npm run upload:upsert questions/SKILL-LEVEL.csv
```
