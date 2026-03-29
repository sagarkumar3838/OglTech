const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
    process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL, 
    process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
);

async function seed() {
    console.log('🌱 Seeding AI Evaluation Questions...');

    // 1. MCQ Questions
    const mcqs = [
        {
            question_text: "What is the primary purpose of React's Virtual DOM?",
            option_a: "To create a duplicate of the real DOM for backup",
            option_b: "To improve performance by minimizing direct DOM manipulation",
            option_c: "To allow React to run on non-browser environments",
            option_d: "To handle server-side rendering exclusively",
            correct_answer: "B",
            difficulty: "medium",
            category: "React",
            explanation: "The Virtual DOM allows React to calculate the minimal set of changes needed to update the UI, reducing expensive real DOM operations."
        },
        {
            question_text: "Which hook is used to handle side effects in functional components?",
            option_a: "useState",
            option_b: "useContext",
            option_c: "useEffect",
            option_d: "useReducer",
            correct_answer: "C",
            difficulty: "easy",
            category: "React",
            explanation: "useEffect is the built-in hook for managing side effects like API calls and subscriptions."
        }
        // Add more as needed...
    ];

    const { error: mcqError } = await supabase.from('ai_eval_mcq_questions').upsert(mcqs, { onConflict: 'question_text' });
    if (mcqError) console.error('Error seeding MCQs:', mcqError.message);
    else console.log('✅ MCQs seeded!');

    // 2. Coding Problems
    const codingProblems = [
        {
            title: "Two Sum",
            description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.",
            difficulty: "easy",
            language: "javascript",
            starter_code: "function twoSum(nums, target) {\n  // Your code here\n}",
            test_cases: [
                { input: "[[2,7,11,15], 9]", expected: "[0,1]" },
                { input: "[[3,2,4], 6]", expected: "[1,2]" }
            ],
            time_limit_seconds: 5,
            memory_limit_mb: 128
        }
    ];

    const { error: codingError } = await supabase.from('ai_eval_coding_problems').upsert(codingProblems, { onConflict: 'title' });
    if (codingError) console.error('Error seeding Coding Problems:', codingError.message);
    else console.log('✅ Coding Problems seeded!');

    // 3. Scenarios
    const scenarios = [
        {
            title: "Production System Failure",
            description: "Your team's main service is failing in production. High latency is observed, and the database CPU is at 100%. What is your first step?",
            difficulty: "medium",
            category: "DevOps",
            metadata: {
                options: [
                    "Restart the application servers",
                    "Analyze slow queries and system logs",
                    "Scale the database vertically immediately",
                    "Wait for the next deployment"
                ],
                correct_answer: "Analyze slow queries and system logs"
            }
        }
    ];

    const { error: scenarioError } = await supabase.from('ai_eval_scenarios').upsert(scenarios, { onConflict: 'title' });
    if (scenarioError) console.error('Error seeding Scenarios:', scenarioError.message);
    else console.log('✅ Scenarios seeded!');
}

seed();
