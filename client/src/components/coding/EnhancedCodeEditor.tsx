import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Editor } from '@monaco-editor/react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Icon } from '../../utils/iconManager';
import { motion, AnimatePresence } from 'framer-motion';
import { enhancedCodingService, CodingProblem, UserQuestionAssignment, TestCase } from '../../services/enhancedCodingService';

interface EnhancedCodeEditorProps {
  skillName: string;
  difficulty: 'easy' | 'medium' | 'hard';
  onComplete: (submission: any) => void;
}

export const EnhancedCodeEditor: React.FC<EnhancedCodeEditorProps> = ({ 
  skillName, 
  difficulty, 
  onComplete 
}) => {
  const [problem, setProblem] = useState<CodingProblem | null>(null);
  const [assignment, setAssignment] = useState<UserQuestionAssignment | null>(null);
  const [code, setCode] = useState('');
  const [testResults, setTestResults] = useState<TestCase[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [showTabWarning, setShowTabWarning] = useState(false);
  
  const editorRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const visibilityRef = useRef<boolean>(true);

  // Initialize assignment and problem
  useEffect(() => {
    initializeAssignment();
  }, [skillName, difficulty]);

  // Timer effect
  useEffect(() => {
    if (isTimerActive && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
        setTimeSpent(prev => prev + 1);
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
  }, [isTimerActive, timeRemaining]);

  // Tab switching detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && visibilityRef.current) {
        // Tab switched away
        visibilityRef.current = false;
        handleTabSwitch();
      } else if (!document.hidden && !visibilityRef.current) {
        // Tab switched back
        visibilityRef.current = true;
      }
    };

    const handleWindowBlur = () => {
      if (visibilityRef.current) {
        handleTabSwitch();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [assignment]);

  const initializeAssignment = async () => {
    try {
      // Check for existing assignment
      let currentAssignment = await enhancedCodingService.getCurrentAssignment(skillName, difficulty);
      
      if (!currentAssignment) {
        // Create new assignment
        const questionId = await enhancedCodingService.assignUniqueQuestion(skillName, difficulty);
        currentAssignment = await enhancedCodingService.getCurrentAssignment(skillName, difficulty);
      }

      if (currentAssignment) {
        setAssignment(currentAssignment);
        
        // Load problem
        const problemData = await enhancedCodingService.getProblemWithTimeLimit(currentAssignment.assigned_question_id);
        setProblem(problemData);
        setCode(problemData.starter_code);
        
        // Calculate remaining time
        const remaining = await enhancedCodingService.getRemainingTime(currentAssignment.id);
        setTimeRemaining(remaining);
        setIsTimerActive(remaining > 0);
        
        startTimeRef.current = Date.now();
      }
    } catch (error) {
      console.error('Error initializing assignment:', error);
    }
  };

  const handleTabSwitch = async () => {
    if (!assignment) return;

    try {
      setTabSwitches(prev => prev + 1);
      setShowTabWarning(true);
      
      // Hide warning after 3 seconds
      setTimeout(() => setShowTabWarning(false), 3000);

      // Handle tab switch on server (may change question)
      const newQuestionId = await enhancedCodingService.handleTabSwitch(assignment.id);
      
      if (newQuestionId && newQuestionId !== problem?.id) {
        // Question was changed due to too many tab switches
        const newProblem = await enhancedCodingService.getProblemWithTimeLimit(newQuestionId);
        setProblem(newProblem);
        setCode(newProblem.starter_code);
        setTestResults([]);
        
        // Reset timer
        const remaining = await enhancedCodingService.getRemainingTime(assignment.id);
        setTimeRemaining(remaining);
        setIsTimerActive(remaining > 0);
      }
    } catch (error) {
      console.error('Error handling tab switch:', error);
    }
  };

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
    editor.focus();
  };

  const handleRunCode = async () => {
    if (!problem || !assignment) return;
    
    setIsRunning(true);
    try {
      // Simulate running code (in production, this would call actual execution service)
      const results = problem.test_cases.map(testCase => ({
        ...testCase,
        actual: Math.random() > 0.3 ? testCase.expected_output : 'Wrong output',
        passed: Math.random() > 0.3
      }));
      setTestResults(results);
    } catch (error) {
      console.error('Error running code:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!problem || !assignment) return;
    
    setIsSubmitting(true);
    setIsTimerActive(false);
    
    try {
      const currentTimeSpent = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const submission = await enhancedCodingService.submitCodeWithAI(
        problem.id,
        assignment.id,
        code,
        problem.programming_language,
        currentTimeSpent
      );
      
      onComplete(submission);
    } catch (error) {
      console.error('Error submitting code:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAutoSubmit = async () => {
    if (!problem || !assignment) return;
    
    try {
      const submission = await enhancedCodingService.autoSubmitExpired(
        assignment.id,
        code,
        problem.programming_language
      );
      
      onComplete(submission);
    } catch (error) {
      console.error('Error auto-submitting:', error);
    }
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

  const getTimeColor = (seconds: number) => {
    if (seconds > 300) return 'text-green-600'; // > 5 minutes
    if (seconds > 60) return 'text-yellow-600';  // > 1 minute
    return 'text-red-600'; // < 1 minute
  };

  if (!problem || !assignment) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Icon name="loading" size={48} className="animate-spin text-brand mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading coding challenge...</p>
        </div>
      </div>
    );
  }

  const passedTests = testResults.filter(test => test.passed).length;
  const totalTests = testResults.length;

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Tab Switch Warning */}
      <AnimatePresence>
        {showTabWarning && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50"
          >
            <div className="bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
              <Icon name="warning" className="w-5 h-5" />
              <span>Tab switching detected! ({tabSwitches}/3)</span>
              {tabSwitches >= 2 && <span className="font-bold">Next switch will change your question!</span>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              {problem.question_title}
            </h1>
            <Badge className={`${getDifficultyColor(problem.difficulty_level)} text-white`}>
              {problem.difficulty_level.toUpperCase()}
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Icon name="code" className="w-3 h-3" />
              {problem.programming_language}
            </Badge>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Timer */}
            <div className={`flex items-center gap-2 px-3 py-1 rounded-lg ${
              timeRemaining < 300 ? 'bg-red-100 dark:bg-red-900/20' : 'bg-gray-100 dark:bg-gray-800'
            }`}>
              <Icon name="clock" className={`w-4 h-4 ${getTimeColor(timeRemaining)}`} />
              <span className={`font-mono font-bold ${getTimeColor(timeRemaining)}`}>
                {formatTime(timeRemaining)}
              </span>
            </div>
            
            {/* Action Buttons */}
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
                    {problem.problem_statement}
                  </p>
                  {problem.input_format && (
                    <div className="mt-4">
                      <h4 className="font-semibold">Input Format:</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{problem.input_format}</p>
                    </div>
                  )}
                  {problem.output_format && (
                    <div className="mt-2">
                      <h4 className="font-semibold">Output Format:</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{problem.output_format}</p>
                    </div>
                  )}
                  {problem.constraints && (
                    <div className="mt-2">
                      <h4 className="font-semibold">Constraints:</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{problem.constraints}</p>
                    </div>
                  )}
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
                              {JSON.stringify(testCase.input)}
                            </code>
                          </div>
                          <div>
                            <span className="font-medium">Expected:</span>
                            <code className="ml-2 px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">
                              {JSON.stringify(testCase.expected_output)}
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
                                {JSON.stringify(result.actual)}
                              </code>
                            </div>
                          )}
                          {testCase.explanation && (
                            <div>
                              <span className="font-medium">Explanation:</span>
                              <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                                {testCase.explanation}
                              </span>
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
          <div className="flex-1 p-4">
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
          </div>
        </div>
      </div>
    </div>
  );
};