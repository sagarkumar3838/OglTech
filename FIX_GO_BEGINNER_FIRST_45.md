# Fix Go Beginner Questions - First 45 Questions

## Problem
The first ~45 questions in `questions/go-beginner.csv` have **concept keywords** instead of proper multiple-choice options.

### Current Format (Wrong):
```csv
"Go","Basic","What is the basic structure of a Go program?","Program structure","Main package","Go program","A","package main; import statements; func main() { }","Program Structure",...
```

The columns 4-7 should be:
- option_a, option_b, option_c, option_d (actual answer choices)

But they currently contain:
- Concept keywords that don't make sense as MCQ options

### Correct Format (Like lines 46+):
```csv
"Go","Basic","What does the 'go' keyword do in Go?","Starts a new goroutine","Compiles the program","Imports a package","Defines a function","A","The 'go' keyword launches a function call as a lightweight concurrent goroutine","Goroutines",...
```

## Solution: Use ChatGPT to Regenerate

### Step 1: Extract the problematic questions

Run this command to see the first 45 questions:
```bash
Get-Content "questions/go-beginner.csv" | Select-Object -First 46 | Select-Object -Skip 1
```

### Step 2: Use this ChatGPT Prompt

Copy and paste this into ChatGPT:

---

**PROMPT FOR CHATGPT:**

```
I need you to convert 45 Go programming questions into proper multiple-choice format.

REQUIREMENTS:
1. Each question must have 4 distinct answer options (A, B, C, D)
2. Options should be plausible but only ONE is correct
3. Keep the original question text and explanation
4. Output in CSV format with these exact columns:
   skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu

FORMAT EXAMPLE:
Go,Basic,What is the basic structure of a Go program?,package main with main() function,Only import statements,Just functions without package,HTML-like tags,A,A Go program requires a package declaration (usually 'main') and a main() function as the entry point,Program Structure,https://golang.org/doc/effective_go,https://youtube.com/results?search_query=go+program+structure,https://youtube.com/results?search_query=go+program+structure+hindi,https://youtube.com/results?search_query=go+program+structure+kannada,https://youtube.com/results?search_query=go+program+structure+tamil,https://youtube.com/results?search_query=go+program+structure+telugu

QUESTIONS TO CONVERT:

1. What is the basic structure of a Go program?
   - Topic: Program Structure
   - Explanation: package main; import statements; func main() { }

2. How do you write Hello World in Go?
   - Topic: Hello World
   - Explanation: package main; import "fmt"; func main() { fmt.Println("Hello, World!") }

3. What is the difference between Print, Println, and Printf?
   - Topic: Print Functions
   - Explanation: Print() prints without newline, Println() adds newline, Printf() formats output

4. What are Go's basic data types?
   - Topic: Data Types
   - Explanation: int, float64, string, bool, etc.

5. How do you write comments in Go?
   - Topic: Comments
   - Explanation: Single-line: // comment, Multi-line: /* comment */

6. What are operators in Go?
   - Topic: Operators
   - Explanation: Arithmetic: + - * / %, Comparison: == != < > <= >=, Logical: && || !

7. How do you write switch statement in Go?
   - Topic: Switch Statement
   - Explanation: switch expression { case value1: case value2: default: }

8. How do you return values from functions?
   - Topic: Return Values
   - Explanation: return value or return value1, value2 (multiple returns)

9. What are multiple return values in Go?
   - Topic: Multiple Returns
   - Explanation: Functions can return multiple values: func f() (int, string) { return 1, "hello" }

10. How do you handle errors in Go?
    - Topic: Error Handling
    - Explanation: Functions return error as last value, check if err != nil

11. What are slices in Go?
    - Topic: Slices
    - Explanation: Dynamic, flexible view into arrays: []int{1, 2, 3} or make([]int, 5)

12. What is the difference between array and slice?
    - Topic: Array vs Slice
    - Explanation: Arrays have fixed size, slices are dynamic and reference arrays

13. What are maps in Go?
    - Topic: Maps
    - Explanation: Key-value pairs: map[string]int{"a": 1, "b": 2}

14. How do you iterate over arrays/slices/maps?
    - Topic: Range Loop
    - Explanation: for index, value := range slice { } or for key, value := range map { }

15. How do you create instances of structs?
    - Topic: Struct Instances
    - Explanation: person := Person{Name: "John", Age: 30} or var person Person then set fields

16. What is new() function in Go?
    - Topic: new Function
    - Explanation: new(Type) allocates memory, zeroes it, returns *Type

17. What is make() function in Go?
    - Topic: make Function
    - Explanation: make(Type, size) creates slices, maps, channels (not for arrays/structs)

18. What is type switch in Go?
    - Topic: Type Switch
    - Explanation: switch v := i.(type) { case int: case string: default: }

19. How do you send and receive on channels?
    - Topic: Channel Operations
    - Explanation: Send: ch <- value, Receive: value := <-ch

20. What is select statement in Go?
    - Topic: Select Statement
    - Explanation: Waits on multiple channel operations: select { case <-ch1: case ch2 <- value: }

21. How do you build a Go program?
    - Topic: Build Program
    - Explanation: go build compiles package and dependencies, produces executable

22. What is panic in Go?
    - Topic: Panic
    - Explanation: panic(message) stops normal execution, begins panicking

23. What is value vs pointer receiver?
    - Topic: Value vs Pointer Receiver
    - Explanation: Value receiver works on copy, pointer receiver works on original

24. What is blank identifier in Go?
    - Topic: Blank Identifier
    - Explanation: _ used to ignore values: _, err := functionReturningValueAndError()

25. What is iota in Go?
    - Topic: Iota
    - Explanation: iota generates successive integer constants: const ( A = iota B C )

26. What is type alias in Go?
    - Topic: Type Alias
    - Explanation: type MyInt = int creates alias, type MyInt int creates new type

27. What are string literals in Go?
    - Topic: String Literals
    - Explanation: double quotes for interpreted strings, `backticks` for raw strings

28. What is strconv package in Go?
    - Topic: Strconv Package
    - Explanation: Standard library for string conversions: Atoi, Itoa, ParseFloat, etc.

29. What is os package in Go?
    - Topic: OS Package
    - Explanation: Standard library for OS functionality: file operations, environment, etc.

30. What is file handling in Go?
    - Topic: File Handling
    - Explanation: Use os.Open(), os.Create(), ioutil.ReadFile(), etc.

31. What is ioutil package in Go? (Deprecated)
    - Topic: Ioutil Package
    - Explanation: I/O utility functions (deprecated, use os and io packages)

32. How do you create HTTP server in Go?
    - Topic: HTTP Server
    - Explanation: http.HandleFunc("/", handler); http.ListenAndServe(":8080", nil)

33. What is context package in Go?
    - Topic: Context Package
    - Explanation: Standard library for request-scoped values, cancellation, deadlines

34. What is sync package in Go?
    - Topic: Sync Package
    - Explanation: Standard library for synchronization primitives: Mutex, WaitGroup, etc.

35. What is the Go Playground?
    - Topic: Go Playground
    - Explanation: Online environment at play.golang.org for writing, running, sharing Go code

36. What is goimports tool?
    - Topic: Goimports Tool
    - Explanation: Tool that updates Go import lines, adding missing ones and removing unused

37. What is static typing in Go?
    - Topic: Static Typing
    - Explanation: Types checked at compile time, cannot change at runtime

38. What is the difference between Go and other languages?
    - Topic: Go vs Others
    - Explanation: Go has goroutines, channels, garbage collection, simplicity, fast compilation

39. What is the Go community like?
    - Topic: Go Community
    - Explanation: Vibrant community with many libraries, tools, and active development

40. What is the future of Go?
    - Topic: Go Future
    - Explanation: Continued development by Google and community, focus on simplicity and performance

Please generate all 40 questions in proper CSV format with realistic multiple-choice options.
```

---

### Step 3: Replace the questions

1. Save ChatGPT's output to a new file: `questions/go-beginner-fixed-part1.csv`
2. Backup your current file:
   ```bash
   Copy-Item "questions/go-beginner.csv" "questions/go-beginner.csv.backup"
   ```
3. Manually merge the fixed questions with the good ones (lines 46+)

## Quick Alternative: Manual Fix Script

I can also create a TypeScript script that will automatically generate plausible MCQ options for these questions. Would you like me to do that?
