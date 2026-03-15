# Final ChatGPT Prompt - Complete Format with MDN & YouTube URLs

## EXACT CSV FORMAT YOU WANT

```
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu
```

---

## PostgreSQL - Beginner (100 questions)

```
Generate exactly 100 PostgreSQL beginner-level multiple-choice questions in CSV format.

COPY THIS HEADER EXACTLY AS THE FIRST LINE:
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

CRITICAL REQUIREMENTS:
- skill: postgresql (ALL LOWERCASE, NOT "Postgresql" or "PostgreSQL")
- level: beginner (ALL LOWERCASE, NOT "Basic" or "Beginner")
- question_text: Clear, concise question
- option_a, option_b, option_c, option_d: 4 distinct answer choices
- correct_answer: Single letter (A, B, C, or D)
- explanation: Brief explanation of why the answer is correct
- topic: Main topic category (e.g., "Introduction", "Data Types", "SELECT Statement")
- mdn_link: Relevant documentation URL (use PostgreSQL docs: https://www.postgresql.org/docs/)
- youtube_english: https://youtube.com/results?search_query=YOUR+SEARCH+TERMS
- youtube_hindi: https://youtube.com/results?search_query=YOUR+SEARCH+TERMS+hindi
- youtube_kannada: https://youtube.com/results?search_query=YOUR+SEARCH+TERMS+kannada
- youtube_tamil: https://youtube.com/results?search_query=YOUR+SEARCH+TERMS+tamil
- youtube_telugu: https://youtube.com/results?search_query=YOUR+SEARCH+TERMS+telugu

EXAMPLE ROWS (COPY THIS FORMAT EXACTLY):

postgresql,beginner,What is PostgreSQL?,An open-source relational database management system,A NoSQL database,A programming language,A file storage system,A,PostgreSQL is a powerful open-source object-relational database system.,Introduction,https://www.postgresql.org/about/,https://youtube.com/results?search_query=what+is+postgresql+beginner,https://youtube.com/results?search_query=what+is+postgresql+hindi,https://youtube.com/results?search_query=what+is+postgresql+kannada,https://youtube.com/results?search_query=what+is+postgresql+tamil,https://youtube.com/results?search_query=what+is+postgresql+telugu
postgresql,beginner,Who originally developed PostgreSQL?,University of California Berkeley,Google,Microsoft,Oracle,A,PostgreSQL started as the POSTGRES project at UC Berkeley in 1986.,History,https://www.postgresql.org/about/history/,https://youtube.com/results?search_query=postgresql+history+simple,https://youtube.com/results?search_query=postgresql+history+hindi,https://youtube.com/results?search_query=postgresql+history+kannada,https://youtube.com/results?search_query=postgresql+history+tamil,https://youtube.com/results?search_query=postgresql+history+telugu
postgresql,beginner,What does the name PostgreSQL mean?,Post-Ingres + SQL,Powerful Structured Query Language,Postgres + SQL,Post Office SQL,A,It comes from POSTGRES (the original name) + SQL support.,Name Meaning,https://www.postgresql.org/about/,https://youtube.com/results?search_query=postgresql+name+meaning,https://youtube.com/results?search_query=postgresql+name+hindi,https://youtube.com/results?search_query=postgresql+name+kannada,https://youtube.com/results?search_query=postgresql+name+tamil,https://youtube.com/results?search_query=postgresql+name+telugu
postgresql,beginner,What is the default port number of PostgreSQL?,5432,3306,1521,27017,A,PostgreSQL listens on TCP port 5432 by default.,Network Basics,https://www.postgresql.org/docs/current/runtime-config-connection.html,https://youtube.com/results?search_query=postgresql+default+port+number,https://youtube.com/results?search_query=postgresql+port+hindi,https://youtube.com/results?search_query=postgresql+port+kannada,https://youtube.com/results?search_query=postgresql+port+tamil,https://youtube.com/results?search_query=postgresql+port+telugu

FORMATTING RULES (MUST FOLLOW):
1. skill MUST be "postgresql" (all lowercase)
2. level MUST be "beginner" (all lowercase)
3. NO quotes around any values (unless value contains a comma)
4. Each row MUST be on ONE line (no line breaks within a row)
5. YouTube URLs MUST be full format: https://youtube.com/results?search_query=...
6. Replace ALL spaces with + in YouTube URLs
7. NO commas inside option text (use semicolons or dashes instead)
```

---

## TypeScript - Intermediate (100 questions)

```
Generate exactly 100 TypeScript intermediate-level multiple-choice questions in CSV format.

Use this EXACT format:
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: typescript (lowercase)
- level: intermediate (lowercase)
- Topics: Generics, utility types, type guards, mapped types, conditional types, decorators, modules
- mdn_link: Use TypeScript docs (https://www.typescriptlang.org/docs/)
- YouTube URLs: Full format with https://youtube.com/results?search_query=...

Example:
typescript,intermediate,What is a generic type in TypeScript?,A type that can work with multiple data types,A specific data type,A runtime type,A JavaScript feature,A,Generics allow creating reusable components that work with multiple types,Generics,https://www.typescriptlang.org/docs/handbook/2/generics.html,https://youtube.com/results?search_query=typescript+generics+tutorial,https://youtube.com/results?search_query=typescript+generics+hindi,https://youtube.com/results?search_query=typescript+generics+kannada,https://youtube.com/results?search_query=typescript+generics+tamil,https://youtube.com/results?search_query=typescript+generics+telugu
```

---

## Go - Beginner (100 questions)

```
Generate exactly 100 Go (Golang) beginner-level multiple-choice questions in CSV format.

Use this EXACT format:
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: go (lowercase)
- level: beginner (lowercase)
- Topics: Variables, data types, functions, arrays, slices, maps, structs, control flow
- mdn_link: Use Go docs (https://go.dev/doc/)
- YouTube URLs: Full format with https://youtube.com/results?search_query=...
- IMPORTANT: Each option must be a COMPLETE answer, NOT just a keyword!

Example:
go,beginner,What keyword is used to declare a variable in Go?,var,let,const,dim,A,The var keyword is used to declare variables in Go,Variables,https://go.dev/tour/basics/8,https://youtube.com/results?search_query=go+variables+tutorial,https://youtube.com/results?search_query=go+variables+hindi,https://youtube.com/results?search_query=go+variables+kannada,https://youtube.com/results?search_query=go+variables+tamil,https://youtube.com/results?search_query=go+variables+telugu
```

---

## Java - Intermediate (100 questions)

```
Generate exactly 100 Java intermediate-level multiple-choice questions in CSV format.

Use this EXACT format:
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: java (lowercase)
- level: intermediate (lowercase)
- Topics: Collections, generics, exceptions, multithreading, streams, lambda expressions
- mdn_link: Use Java docs (https://docs.oracle.com/javase/)
- YouTube URLs: Full format with https://youtube.com/results?search_query=...

Example:
java,intermediate,What is a lambda expression in Java?,An anonymous function implementation,A data structure,A class type,A variable,A,Lambda expressions provide a concise way to represent anonymous functions,Lambda Expressions,https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html,https://youtube.com/results?search_query=java+lambda+expressions+tutorial,https://youtube.com/results?search_query=java+lambda+expressions+hindi,https://youtube.com/results?search_query=java+lambda+expressions+kannada,https://youtube.com/results?search_query=java+lambda+expressions+tamil,https://youtube.com/results?search_query=java+lambda+expressions+telugu
```

---

## JavaScript - Intermediate (100 questions)

```
Generate exactly 100 JavaScript intermediate-level multiple-choice questions in CSV format.

Use this EXACT format:
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: javascript (lowercase)
- level: intermediate (lowercase)
- Topics: Closures, prototypes, async/await, promises, ES6+ features, modules
- mdn_link: Use MDN docs (https://developer.mozilla.org/en-US/docs/Web/JavaScript/)
- YouTube URLs: Full format with https://youtube.com/results?search_query=...

Example:
javascript,intermediate,What is a closure in JavaScript?,A function that has access to variables in its outer scope,A loop construct,A data type,An operator,A,Closures allow functions to access variables from an enclosing scope even after that scope has closed,Closures,https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures,https://youtube.com/results?search_query=javascript+closures+tutorial,https://youtube.com/results?search_query=javascript+closures+hindi,https://youtube.com/results?search_query=javascript+closures+kannada,https://youtube.com/results?search_query=javascript+closures+tamil,https://youtube.com/results?search_query=javascript+closures+telugu
```

---

## Node.js - Intermediate (100 questions)

```
Generate exactly 100 Node.js intermediate-level multiple-choice questions in CSV format.

Use this EXACT format:
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: nodejs (lowercase)
- level: intermediate (lowercase)
- Topics: Express.js, middleware, async/await, streams, buffers, file system, HTTP modules
- mdn_link: Use Node.js docs (https://nodejs.org/docs/)
- YouTube URLs: Full format with https://youtube.com/results?search_query=...

Example:
nodejs,intermediate,What is middleware in Express.js?,Functions that have access to request and response objects,A database,A template engine,A testing framework,A,Middleware functions can modify request/response objects and control the request-response cycle,Middleware,https://expressjs.com/en/guide/using-middleware.html,https://youtube.com/results?search_query=express+middleware+tutorial,https://youtube.com/results?search_query=express+middleware+hindi,https://youtube.com/results?search_query=express+middleware+kannada,https://youtube.com/results?search_query=express+middleware+tamil,https://youtube.com/results?search_query=express+middleware+telugu
```

---

## MongoDB - Intermediate (100 questions)

```
Generate exactly 100 MongoDB intermediate-level multiple-choice questions in CSV format.

Use this EXACT format:
skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

Requirements:
- skill: mongodb (lowercase)
- level: intermediate (lowercase)
- Topics: Aggregation pipeline, indexes, replication, sharding, data modeling, transactions
- mdn_link: Use MongoDB docs (https://www.mongodb.com/docs/)
- YouTube URLs: Full format with https://youtube.com/results?search_query=...

Example:
mongodb,intermediate,What is the MongoDB aggregation pipeline?,A framework for data processing and transformation,A backup tool,A replication method,A query language,A,The aggregation pipeline processes documents through multiple stages to transform data,Aggregation,https://www.mongodb.com/docs/manual/core/aggregation-pipeline/,https://youtube.com/results?search_query=mongodb+aggregation+pipeline+tutorial,https://youtube.com/results?search_query=mongodb+aggregation+pipeline+hindi,https://youtube.com/results?search_query=mongodb+aggregation+pipeline+kannada,https://youtube.com/results?search_query=mongodb+aggregation+pipeline+tamil,https://youtube.com/results?search_query=mongodb+aggregation+pipeline+telugu
```

---

## CRITICAL FORMATTING RULES

1. **Skill name**: Always lowercase (postgresql, typescript, go, java, javascript, nodejs, mongodb)
2. **Level**: Always lowercase (beginner, intermediate, advanced) - NOT "Basic"!
3. **YouTube URLs**: Full format `https://youtube.com/results?search_query=YOUR+SEARCH+TERMS`
4. **Spaces in URLs**: Replace with `+` (e.g., `what+is+postgresql`)
5. **No line breaks**: Each row must be on ONE line
6. **No quotes**: Unless the value contains a comma
7. **MDN/Doc links**: Use official documentation URLs

## After Generating

1. Copy the CSV output from ChatGPT
2. Save as `questions/SKILL-LEVEL.csv`
3. Upload: `npm run upload:upsert questions/SKILL-LEVEL.csv`

Done!
