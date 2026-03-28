import React, { useState, useRef, useEffect } from 'react';
import { Editor } from '@monaco-editor/react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Icon } from '../../utils/iconManager';
import { TechIcon } from '../../utils/techIcons';
import { motion } from 'framer-motion';

interface TestCase {
  input: string;
  expected: string;
  actual?: string;
  passed?: boolean;
}

interface CodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  programming_language: string;
  starter_code: string;
  test_cases: TestCase[];
  time_limit: number;
}

interface CodeEditorProps {
  problem: CodingProblem;
  onSubmit: (code: string) => Promise<void>;
  onRun: (code: string) => Promise<TestCase[]>;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({ 
  problem, 
  onSubmit, 
  onRun 
}) => {
  const [code, setCode] = useState(problem.starter_code);
  const [testResults, setTestResults] = useState<TestCase[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);
  
  const editorRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Timer effect
  useEffect(() => {
    if (isTimerActive) {
      timerRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isTimerActive]);

  // Start timer when component mounts
  useEffect(() => {
    setIsTimerActive(true);
    return () => setIsTimerActive(false);
  }, []);

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
    editor.focus();
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    try {
      const results = await onRun(code);
      setTestResults(results);
    } catch (error) {
      console.error('Error running code:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    setIsSubmitting(true);
    setIsTimerActive(false);
    try {
      await onSubmit(code);
    } catch (error) {
      console.error('Error submitting code:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetCode = () => {
    setCode(problem.starter_code);
    setTestResults([]);
    setTimeElapsed(0);
    setIsTimerActive(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const passedTests = testResults.filter(test => test.passed).length;
  const totalTests = testResults.length;

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              {problem.title}
            </h1>
            <Badge className={`${getDifficultyColor(problem.difficulty)} text-white`}>
              {problem.difficulty.toUpperCase()}
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Icon name="clock" className="w-3 h-3" />
              {formatTime(timeElapsed)}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetCode}
              className="flex items-center gap-1"
            >
              <Icon name="refresh" className="w-4 h-4" />
              Reset
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRunCode}
              disabled={isRunning}
              className="flex items-center gap-1"
            >
              <Icon name="play" className="w-4 h-4" />
              {isRunning ? 'Running...' : 'Run'}
            </Button>
            <Button
              size="sm"
              onClick={handleSubmitCode}
              disabled={isSubmitting}
              className="flex items-center gap-1 bg-brand hover:bg-brand-hover"
            >
              <Icon name="save" className="w-4 h-4" />
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Panel - Problem Description */}
        <div className="w-1/2 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
          <div className="p-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Icon name="brain" className="w-5 h-5" />
                  Problem Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose dark:prose-invert max-w-none">
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {problem.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Test Cases */}
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Icon name="success" className="w-5 h-5" />
                  Test Cases
                  {testResults.length > 0 && (
                    <Badge 
                      variant={passedTests === totalTests ? "default" : "destructive"}
                      className="ml-2"
                    >
                      {passedTests}/{totalTests} Passed
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {problem.test_cases.map((testCase, index) => {
                    const result = testResults[index];
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`p-3 rounded-lg border ${
                          result?.passed === true
                            ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
                            : result?.passed === false
                            ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
                            : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm">Test Case {index + 1}</span>
                          {result && (
                            result.passed ? (
                              <Icon name="success" className="w-4 h-4 text-green-500" />
                            ) : (
                              <Icon name="error" className="w-4 h-4 text-red-500" />
                            )
                          )}
                        </div>
                        <div className="text-sm space-y-1">
                          <div>
                            <span className="font-medium">Input:</span>
                            <code className="ml-2 px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">
                              {testCase.input}
                            </code>
                          </div>
                          <div>
                            <span className="font-medium">Expected:</span>
                            <code className="ml-2 px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">
                              {testCase.expected}
                            </code>
                          </div>
                          {result?.actual && (
                            <div>
                              <span className="font-medium">Actual:</span>
                              <code className={`ml-2 px-2 py-1 rounded ${
                                result.passed 
                                  ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                                  : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                              }`}>
                                {result.actual}
                              </code>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right Panel - Code Editor */}
        <div className="w-1/2 flex flex-col">
          <Tabs defaultValue="editor" className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-2 m-4 mb-0">
              <TabsTrigger value="editor" className="flex items-center gap-2">
                <Icon name="zap" className="w-4 h-4" />
                Code Editor
              </TabsTrigger>
              <TabsTrigger value="output" className="flex items-center gap-2">
                <Icon name="success" className="w-4 h-4" />
                Output
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="editor" className="flex-1 m-4 mt-2">
              <Card className="h-full">
                <CardContent className="p-0 h-full">
                  <Editor
                    height="100%"
                    language={problem.programming_language}
                    value={code}
                    onChange={(value) => setCode(value || '')}
                    onMount={handleEditorDidMount}
                    theme="vs-dark"
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      lineNumbers: 'on',
                      roundedSelection: false,
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 2,
                      wordWrap: 'on',
                    }}
                  />
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="output" className="flex-1 m-4 mt-2">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Execution Output</CardTitle>
                </CardHeader>
                <CardContent>
                  {testResults.length === 0 ? (
                    <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                      Run your code to see the output
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          Test Results: {passedTests}/{totalTests} passed
                        </span>
                        <div className="flex items-center gap-2">
                          {passedTests === totalTests ? (
                            <Badge className="bg-green-500 text-white">
                              All Tests Passed!
                            </Badge>
                          ) : (
                            <Badge variant="destructive">
                              {totalTests - passedTests} Failed
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {testResults.map((result, index) => (
                          <div
                            key={index}
                            className={`p-3 rounded border ${
                              result.passed
                                ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
                                : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              {result.passed ? (
                                <Icon name="success" className="w-4 h-4 text-green-500" />
                              ) : (
                                <Icon name="error" className="w-4 h-4 text-red-500" />
                              )}
                              <span className="font-medium text-sm">
                                Test {index + 1}
                              </span>
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              Expected: {result.expected} | Got: {result.actual}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};