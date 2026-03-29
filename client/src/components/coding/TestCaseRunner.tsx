import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Play, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle,
  Loader2 
} from 'lucide-react';
import { MdMemory } from 'react-icons/md';

interface TestCase {
  input: string;
  expectedOutput: string;
  explanation?: string;
  isHidden: boolean;
}

interface TestResult {
  testCaseIndex: number;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  executionTime: number;
  memoryUsed: number;
  error?: string;
}

interface ExecutionResult {
  status: 'success' | 'error' | 'timeout' | 'memory_limit';
  testResults: TestResult[];
  totalExecutionTime: number;
  totalMemoryUsed: number;
  score: number;
  passedTests: number;
  totalTests: number;
  error?: string;
}

interface TestCaseRunnerProps {
  testCases: TestCase[];
  code: string;
  language: string;
  onRun: (code: string, language: string) => Promise<ExecutionResult>;
  isRunning?: boolean;
  lastResult?: ExecutionResult | null;
}

export const TestCaseRunner: React.FC<TestCaseRunnerProps> = ({
  testCases,
  code,
  language,
  onRun,
  isRunning = false,
  lastResult = null
}) => {
  const [currentResult, setCurrentResult] = useState<ExecutionResult | null>(lastResult);

  const handleRunTests = async () => {
    try {
      const result = await onRun(code, language);
      setCurrentResult(result);
    } catch (error) {
      console.error('Error running tests:', error);
      setCurrentResult({
        status: 'error',
        testResults: [],
        totalExecutionTime: 0,
        totalMemoryUsed: 0,
        score: 0,
        passedTests: 0,
        totalTests: testCases.length,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    }
  };

  const getStatusIcon = (passed: boolean, error?: string) => {
    if (error) {
      return <XCircle className="w-4 h-4 text-red-500" />;
    }
    return passed ? 
      <CheckCircle className="w-4 h-4 text-green-500" /> : 
      <XCircle className="w-4 h-4 text-red-500" />;
  };

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const formatMemory = (kb: number) => {
    if (kb < 1024) return `${kb}KB`;
    return `${(kb / 1024).toFixed(2)}MB`;
  };

  const visibleTestCases = testCases.filter(tc => !tc.isHidden);
  const successRate = currentResult ? (currentResult.passedTests / currentResult.totalTests) * 100 : 0;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Play className="w-5 h-5" />
            Test Cases
          </CardTitle>
          
          <Button
            onClick={handleRunTests}
            disabled={isRunning || !code.trim()}
            className="gap-2"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Run Tests
              </>
            )}
          </Button>
        </div>
        
        {currentResult && (
          <div className="flex items-center gap-4 mt-2">
            <Badge 
              variant={currentResult.status === 'success' ? 'default' : 'destructive'}
            >
              {currentResult.status.replace('_', ' ').toUpperCase()}
            </Badge>
            
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <CheckCircle className="w-4 h-4" />
              {currentResult.passedTests}/{currentResult.totalTests} passed
            </div>
            
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              {formatTime(currentResult.totalExecutionTime)}
            </div>
            
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MdMemory className="w-4 h-4" />
              {formatMemory(currentResult.totalMemoryUsed)}
            </div>
          </div>
        )}
      </CardHeader>
      
      <CardContent className="space-y-4">
        {currentResult && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Success Rate</span>
              <span>{successRate.toFixed(1)}%</span>
            </div>
            <Progress value={successRate} className="h-2" />
          </div>
        )}
        
        {currentResult?.error && (
          <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
            <CardContent className="p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                <div>
                  <h4 className="font-medium text-red-800 dark:text-red-200">
                    Execution Error
                  </h4>
                  <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                    {currentResult.error}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        
        {currentResult && currentResult.testResults.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold">Test Results</h3>
            
            {currentResult.testResults.map((result, index) => {
              const testCase = testCases[result.testCaseIndex];
              if (testCase?.isHidden) return null;
              
              return (
                <Card key={index} className={`border ${
                  result.passed 
                    ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950' 
                    : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950'
                }`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(result.passed, result.error)}
                        <span className="font-medium">
                          Test Case {index + 1}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{formatTime(result.executionTime)}</span>
                        <span>{formatMemory(result.memoryUsed)}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-3 text-sm">
                      <div>
                        <h4 className="font-medium mb-1">Input:</h4>
                        <code className="block p-2 bg-background rounded font-mono text-xs">
                          {testCase?.input}
                        </code>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <h4 className="font-medium mb-1">Expected:</h4>
                          <code className="block p-2 bg-background rounded font-mono text-xs">
                            {result.expectedOutput}
                          </code>
                        </div>
                        
                        <div>
                          <h4 className="font-medium mb-1">Actual:</h4>
                          <code className={`block p-2 rounded font-mono text-xs ${
                            result.passed 
                              ? 'bg-background' 
                              : 'bg-red-100 dark:bg-red-900'
                          }`}>
                            {result.actualOutput || 'No output'}
                          </code>
                        </div>
                      </div>
                      
                      {result.error && (
                        <div>
                          <h4 className="font-medium mb-1 text-red-600 dark:text-red-400">
                            Error:
                          </h4>
                          <code className="block p-2 bg-red-100 dark:bg-red-900 rounded font-mono text-xs text-red-800 dark:text-red-200">
                            {result.error}
                          </code>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
        
        {!currentResult && visibleTestCases.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold">Sample Test Cases</h3>
            <p className="text-sm text-muted-foreground">
              Click "Run Tests" to execute your code against these test cases.
            </p>
            
            {visibleTestCases.slice(0, 2).map((testCase, index) => (
              <Card key={index} className="bg-muted/30">
                <CardContent className="p-4">
                  <div className="space-y-2 text-sm">
                    <div>
                      <h4 className="font-medium mb-1">Input:</h4>
                      <code className="block p-2 bg-background rounded font-mono text-xs">
                        {testCase.input}
                      </code>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-1">Expected Output:</h4>
                      <code className="block p-2 bg-background rounded font-mono text-xs">
                        {testCase.expectedOutput}
                      </code>
                    </div>
                    
                    {testCase.explanation && (
                      <div>
                        <h4 className="font-medium mb-1">Explanation:</h4>
                        <p className="text-muted-foreground">
                          {testCase.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TestCaseRunner;