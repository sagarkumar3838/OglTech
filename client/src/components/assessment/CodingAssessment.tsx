import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Code, 
  Play, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Terminal,
  FileText,
  Lightbulb
} from 'lucide-react';
import { CodingProblem, CodeSubmission } from '../../services/aiEvaluationSimpleService';
import { AIEvaluationAPI } from '../../api/aiEvaluationApi';
import { useAssessmentSession } from '../../contexts/AssessmentSessionContext';
import { cn } from '../../lib/utils';

interface CodingAssessmentProps {
  difficulty?: 'easy' | 'medium' | 'hard';
  language?: string;
  problemLimit?: number;
  onComplete?: (submissions: CodeSubmission[]) => void;
}

export const CodingAssessment: React.FC<CodingAssessmentProps> = ({
  difficulty,
  language = 'javascript',
  problemLimit = 5,
  onComplete
}) => {
  const { currentSession, isSessionActive, sessionTimeElapsed } = useAssessmentSession();
  
  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [code, setCode] = useState('');
  const [submissions, setSubmissions] = useState<CodeSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<any>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    loadProblems();
  }, [difficulty, language, problemLimit]);

  useEffect(() => {
    if (problems[currentProblemIndex]) {
      setCode(problems[currentProblemIndex].starter_code || getDefaultStarterCode(language));
      setTestResults(null);
      setShowHint(false);
    }
  }, [currentProblemIndex, problems, language]);

  const loadProblems = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await AIEvaluationAPI.getCodingProblems(difficulty, language, problemLimit);
      
      if (response.success && response.data) {
        setProblems(response.data);
      } else {
        setError(response.error || 'Failed to load coding problems');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  const getDefaultStarterCode = (lang: string): string => {
    const templates = {
      javascript: `function solution() {
    // Write your solution here
    
}`,
      python: `def solution():
    # Write your solution here
    pass`,
      java: `public class Solution {
    public static void main(String[] args) {
        // Write your solution here
        
    }
}`,
      cpp: `#include <iostream>
using namespace std;

int main() {
    // Write your solution here
    
    return 0;
}`
    };

    return templates[lang as keyof typeof templates] || templates.javascript;
  };

  const runCode = async () => {
    if (!code.trim()) return;

    setIsRunning(true);
    setTestResults(null);

    try {
      // Simulate code execution (in a real implementation, this would call a code execution service)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockResults = {
        success: true,
        output: "Test case 1: PASSED\nTest case 2: PASSED\nTest case 3: FAILED\nExpected: 42, Got: 41",
        executionTime: 150,
        memoryUsed: 2.5,
        testsPassed: 2,
        totalTests: 3
      };

      setTestResults(mockResults);
    } catch (err) {
      setTestResults({
        success: false,
        error: err instanceof Error ? err.message : 'Execution failed',
        output: 'Runtime error occurred'
      });
    } finally {
      setIsRunning(false);
    }
  };

  const submitSolution = async () => {
    if (!code.trim() || !currentSession || !isSessionActive) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const currentProblem = problems[currentProblemIndex];
      
      const response = await AIEvaluationAPI.submitCodeSolution(
        currentSession.id,
        currentProblem.id,
        currentSession.user_id,
        code,
        language
      );

      if (response.success && response.data) {
        const newSubmissions = [...submissions, response.data];
        setSubmissions(newSubmissions);

        if (currentProblemIndex < problems.length - 1) {
          setCurrentProblemIndex(currentProblemIndex + 1);
        } else {
          if (onComplete) {
            onComplete(newSubmissions);
          }
        }
      } else {
        setError(response.error || 'Failed to submit solution');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'easy': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'hard': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Card className="glass-card">
          <CardContent className="p-6">
            <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3 mb-4"></div>
            <div className="flex gap-4">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
            </div>
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="glass-card h-[400px]">
             <CardContent className="p-6 space-y-4">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-4/6"></div>
             </CardContent>
          </Card>
          <Card className="glass-card h-[400px]">
             <CardContent className="p-6 space-y-4">
                <div className="h-[300px] bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                <div className="flex gap-2">
                  <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                  <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                </div>
             </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="glass-card">
        <CardContent className="p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadProblems} variant="outline">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (problems.length === 0) {
    return (
      <Card className="glass-card">
        <CardContent className="p-8 text-center">
          <p className="text-slate-600 dark:text-slate-400">No coding problems available.</p>
        </CardContent>
      </Card>
    );
  }

  const currentProblem = problems[currentProblemIndex];

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="glass-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Code className="w-5 h-5" />
              Coding Assessment
            </CardTitle>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{formatTime(sessionTimeElapsed)}</span>
              </div>
              <Badge variant="outline">
                Problem {currentProblemIndex + 1} of {problems.length}
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Problem Description */}
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">{currentProblem.title}</CardTitle>
              <Badge className={getDifficultyColor(currentProblem.difficulty)}>
                {currentProblem.difficulty}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="description" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="description">
                  <FileText className="w-4 h-4 mr-2" />
                  Description
                </TabsTrigger>
                <TabsTrigger value="examples">
                  <Terminal className="w-4 h-4 mr-2" />
                  Examples
                </TabsTrigger>
                <TabsTrigger value="hints">
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Hints
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="description" className="mt-4">
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <p className="whitespace-pre-wrap">{currentProblem.description}</p>
                  
                  {currentProblem.test_cases && currentProblem.test_cases.length > 0 && (
                    <div className="mt-4">
                      <h4 className="font-semibold mb-2">Constraints:</h4>
                      <ul className="text-sm text-slate-600 dark:text-slate-400">
                        <li>Time limit: {currentProblem.time_limit_seconds} seconds</li>
                        <li>Memory limit: {currentProblem.memory_limit_mb} MB</li>
                        <li>Language: {currentProblem.language}</li>
                      </ul>
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="examples" className="mt-4">
                <div className="space-y-4">
                  {currentProblem.test_cases?.slice(0, 2).map((testCase: any, index: number) => (
                    <div key={index} className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
                      <h4 className="font-semibold mb-2">Example {index + 1}:</h4>
                      <div className="space-y-2 text-sm font-mono">
                        <div>
                          <span className="text-slate-600 dark:text-slate-400">Input:</span>
                          <div className="bg-white dark:bg-slate-900 p-2 rounded border">
                            {JSON.stringify(testCase.input)}
                          </div>
                        </div>
                        <div>
                          <span className="text-slate-600 dark:text-slate-400">Output:</span>
                          <div className="bg-white dark:bg-slate-900 p-2 rounded border">
                            {JSON.stringify(testCase.expected)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="hints" className="mt-4">
                <div className="space-y-4">
                  {!showHint ? (
                    <Button 
                      variant="outline" 
                      onClick={() => setShowHint(true)}
                      className="w-full"
                    >
                      <Lightbulb className="w-4 h-4 mr-2" />
                      Show Hint
                    </Button>
                  ) : (
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <div className="flex items-start gap-2">
                        <Lightbulb className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Hint:</h4>
                          <p className="text-blue-800 dark:text-blue-200 text-sm">
                            Consider using a hash map to store previously seen values. 
                            This can help optimize the time complexity of your solution.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Code Editor and Results */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-lg">Solution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Code Editor */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Code ({language})
                </label>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full h-64 p-3 border rounded-lg font-mono text-sm bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                  placeholder="Write your solution here..."
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  onClick={runCode}
                  disabled={!code.trim() || isRunning}
                  variant="outline"
                  className="flex-1"
                >
                  <Play className="w-4 h-4 mr-2" />
                  {isRunning ? 'Running...' : 'Run Code'}
                </Button>
                <Button
                  onClick={submitSolution}
                  disabled={!code.trim() || isSubmitting}
                  className="flex-1"
                >
                  {isSubmitting ? 'Submitting...' : 
                   currentProblemIndex === problems.length - 1 ? 'Complete Assessment' : 'Submit & Next'}
                </Button>
              </div>

              {/* Test Results */}
              {testResults && (
                <div className={cn(
                  "p-4 rounded-lg border",
                  testResults.success 
                    ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                    : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
                )}>
                  <div className="flex items-center gap-2 mb-2">
                    {testResults.success ? (
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                    )}
                    <span className="font-semibold">
                      {testResults.success ? 'Tests Completed' : 'Execution Failed'}
                    </span>
                  </div>
                  
                  {testResults.success && (
                    <div className="text-sm space-y-1 mb-3">
                      <div>Tests Passed: {testResults.testsPassed}/{testResults.totalTests}</div>
                      <div>Execution Time: {testResults.executionTime}ms</div>
                      <div>Memory Used: {testResults.memoryUsed}MB</div>
                    </div>
                  )}
                  
                  <div className="bg-white dark:bg-slate-900 p-3 rounded border font-mono text-sm whitespace-pre-wrap">
                    {testResults.output || testResults.error}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CodingAssessment;