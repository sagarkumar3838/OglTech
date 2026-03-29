import { useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Workspace } from '../components/coding/Workspace';
import { Play, RotateCcw, Lightbulb, CheckCircle } from 'lucide-react';

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
];

const SAMPLE_PROBLEMS = [
  {
    id: 1,
    title: 'Two Sum',
    difficulty: 'Easy',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
    ],
    starterCode: {
      javascript: 'function twoSum(nums, target) {\n  // Your code here\n}',
      python: 'def two_sum(nums, target):\n    # Your code here\n    pass',
      java: 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your code here\n    }\n}',
      cpp: 'class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Your code here\n    }\n};',
    },
    testCases: [
      { input: '[2,7,11,15], 9', expected: '[0,1]' },
      { input: '[3,2,4], 6', expected: '[1,2]' },
      { input: '[3,3], 6', expected: '[0,1]' },
    ],
  },
];

export default function CodingPractice() {
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(SAMPLE_PROBLEMS[0].starterCode.javascript);
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<any[]>([]);
  const [showHint, setShowHint] = useState(false);

  const currentProblem = SAMPLE_PROBLEMS[0];

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    setCode(currentProblem.starterCode[newLanguage as keyof typeof currentProblem.starterCode]);
    setOutput('');
    setTestResults([]);
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput('Running code...\n');

    try {
      // Call backend API to execute code
      const response = await fetch('/api/code/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          code,
          testCases: currentProblem.testCases,
        }),
      });

      const result = await response.json();

      if (result.error) {
        setOutput(`Error:\n${result.error}`);
      } else {
        setOutput(result.stdout || 'Code executed successfully!');
        setTestResults(result.testResults || []);
      }
    } catch (error) {
      setOutput(`Error: ${error}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setCode(currentProblem.starterCode[language as keyof typeof currentProblem.starterCode]);
    setOutput('');
    setTestResults([]);
  };

  const handleGetHint = async () => {
    setShowHint(true);
    // Call OpenAI API for hint
    try {
      const response = await fetch('/api/ai/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem: currentProblem.description,
          code,
        }),
      });

      const result = await response.json();
      setOutput(`💡 Hint:\n${result.hint}`);
    } catch (error) {
      setOutput('Error getting hint');
    }
  };



  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Coding Practice
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Solve coding problems with live code execution
            </p>
          </div>
          <Select value={language} onValueChange={handleLanguageChange}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map(lang => (
                <SelectItem key={lang.value} value={lang.value}>
                  {lang.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* WORKSPACE INTEGRATION */}
        <div className="rounded-xl overflow-hidden shadow-2xl border border-slate-800">
          <Workspace
            problemId={currentProblem.id.toString()}
            language={language}
            initialCode={code}
            problemContextString={`${currentProblem.title}\n${currentProblem.description}`}
            onRun={(newCode) => {
              setCode(newCode);
              handleRunCode();
            }}
            onSubmit={(newCode) => {
              setCode(newCode);
              // In the future this will send to the Docker queues
              console.log("Submitting to grading queue:", newCode);
            }}
            testCases={currentProblem.testCases}
            testResults={testResults}
            problemDescription={
              <div className="space-y-6 text-slate-300">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2 flex items-center justify-between">
                    {currentProblem.title}
                    <span className="text-sm px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-medium">
                      {currentProblem.difficulty}
                    </span>
                  </h2>
                  <p className="text-slate-300 leading-relaxed text-lg">
                    {currentProblem.description}
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-800">
                  <h3 className="font-semibold text-white text-lg">Examples</h3>
                  {currentProblem.examples.map((example, idx) => (
                    <div key={idx} className="bg-slate-800/50 border border-slate-700 p-4 rounded-lg font-mono text-sm shadow-inner">
                      <div className="mb-2"><span className="text-slate-400 select-none">Input:</span> <span className="text-indigo-300">{example.input}</span></div>
                      <div><span className="text-slate-400 select-none">Output:</span> <span className="text-emerald-400">{example.output}</span></div>
                    </div>
                  ))}
                </div>
              </div>
            }
          />
        </div>
      </div>
    </AdminLayout>
  );
}
