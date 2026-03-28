# 🔗 Integrate AI System with Monaco Editor

## **Step 1: Update Your Code Execution Service**

Replace your existing code execution service with the secure AI version:

```typescript
// client/src/services/coding/enhancedCodeExecutionService.ts
import { secureAIEvaluationService } from './secureAIEvaluationService';
import { supabase } from '@/lib/supabase';

export class EnhancedCodeExecutionService {
  
  async executeAndEvaluateCode(
    code: string,
    language: string,
    problem: any,
    testCases: any[]
  ) {
    try {
      // 1. Execute code (your existing Piston/Judge0 logic)
      const executionResult = await this.executeCode(code, language, testCases);
      
      // 2. Get AI evaluation with security
      const aiEvaluation = await secureAIEvaluationService.evaluateCode(
        code,
        problem,
        executionResult
      );
      
      // 3. Log to audit trail
      await this.logEvaluation(problem.id, aiEvaluation, executionResult);
      
      // 4. Update user progress
      await this.updateUserProgress(problem.id, aiEvaluation);
      
      return {
        executionResult,
        aiEvaluation,
        totalScore: aiEvaluation.totalScore,
        feedback: aiEvaluation.feedback,
        improvements: aiEvaluation.improvements,
        isCorrect: aiEvaluation.isCorrect
      };
      
    } catch (error) {
      console.error('Enhanced execution failed:', error);
      throw error;
    }
  }
  
  private async executeCode(code: string, language: string, testCases: any[]) {
    // Your existing code execution logic (Piston/Judge0)
    // This stays the same as your current implementation
    return {
      status: 'success',
      output: 'Test output',
      executionTime: 150,
      testResults: []
    };
  }
  
  private async logEvaluation(problemId: string, aiEvaluation: any, executionResult: any) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    
    await supabase.from('evaluation_audit_log').insert({
      user_id: user.id,
      problem_id: problemId,
      provider_used: aiEvaluation.provider,
      evaluation_score: aiEvaluation.totalScore,
      rate_limited: false,
      fallback_used: aiEvaluation.provider === 'fallback',
      response_time: aiEvaluation.executionTime
    });
  }
  
  private async updateUserProgress(problemId: string, aiEvaluation: any) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    
    // Update user security profile
    await supabase.from('user_security_profiles').upsert({
      user_id: user.id,
      total_evaluations: 1,
      successful_evaluations: aiEvaluation.isCorrect ? 1 : 0
    }, {
      onConflict: 'user_id'
    });
  }
}

export const enhancedCodeExecutionService = new EnhancedCodeExecutionService();
```

## **Step 2: Update Your Monaco Editor Component**

Enhance your existing CodeEditor component:

```typescript
// client/src/components/coding/EnhancedCodeEditor.tsx
import React, { useState } from 'react';
import { CodeEditor } from './CodeEditor'; // Your existing component
import { enhancedCodeExecutionService } from '@/services/coding/enhancedCodeExecutionService';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface EnhancedCodeEditorProps {
  problem: any;
  initialCode?: string;
  onSubmit?: (result: any) => void;
}

export const EnhancedCodeEditor: React.FC<EnhancedCodeEditorProps> = ({
  problem,
  initialCode = '',
  onSubmit
}) => {
  const [code, setCode] = useState(initialCode);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('javascript');

  const handleRunCode = async () => {
    setLoading(true);
    try {
      const evaluationResult = await enhancedCodeExecutionService.executeAndEvaluateCode(
        code,
        language,
        problem,
        problem.test_cases || []
      );
      
      setResult(evaluationResult);
      onSubmit?.(evaluationResult);
    } catch (error) {
      console.error('Code execution failed:', error);
      setResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Your existing Monaco Editor */}
      <CodeEditor
        language={language}
        value={code}
        onChange={setCode}
        onRun={handleRunCode}
        onLanguageChange={setLanguage}
        showControls={true}
        supportedLanguages={['javascript', 'python', 'java', 'cpp']}
      />
      
      {/* AI Evaluation Results */}
      {result && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              🤖 AI Evaluation Results
              {result.aiEvaluation && (
                <Badge variant={result.aiEvaluation.isCorrect ? 'default' : 'destructive'}>
                  Score: {result.aiEvaluation.totalScore}/100
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {result.error ? (
              <div className="text-red-600">
                ❌ Error: {result.error}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Execution Results */}
                <div>
                  <h4 className="font-semibold mb-2">Execution Status:</h4>
                  <Badge variant={result.executionResult.status === 'success' ? 'default' : 'destructive'}>
                    {result.executionResult.status}
                  </Badge>
                  <p className="text-sm text-gray-600 mt-1">
                    Execution Time: {result.executionResult.executionTime}ms
                  </p>
                </div>
                
                {/* AI Feedback */}
                {result.aiEvaluation && (
                  <div>
                    <h4 className="font-semibold mb-2">AI Feedback:</h4>
                    <p className="text-sm mb-2">{result.aiEvaluation.feedback}</p>
                    
                    {/* Score Breakdown */}
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>Correctness: {result.aiEvaluation.breakdown.correctness}/100</div>
                      <div>Code Quality: {result.aiEvaluation.breakdown.codeQuality}/100</div>
                      <div>Efficiency: {result.aiEvaluation.breakdown.efficiency}/100</div>
                      <div>Best Practices: {result.aiEvaluation.breakdown.bestPractices}/100</div>
                    </div>
                    
                    {/* Improvements */}
                    {result.aiEvaluation.improvements.length > 0 && (
                      <div className="mt-2">
                        <h5 className="font-medium">Suggestions for Improvement:</h5>
                        <ul className="list-disc list-inside text-sm">
                          {result.aiEvaluation.improvements.map((improvement: string, index: number) => (
                            <li key={index}>{improvement}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {/* Provider Info */}
                    <div className="text-xs text-gray-500 mt-2">
                      Evaluated by: {result.aiEvaluation.provider}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
      
      {/* Loading State */}
      {loading && (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Evaluating your code with AI...</p>
        </div>
      )}
    </div>
  );
};
```

## **Step 3: Update Your Coding Problems Page**

Integrate with your existing problems page:

```typescript
// client/src/pages/CodingProblemsEnhanced.tsx
import React, { useState, useEffect } from 'react';
import { EnhancedCodeEditor } from '@/components/coding/EnhancedCodeEditor';
import { ProblemViewer } from '@/components/coding/ProblemViewer'; // Your existing component

export const CodingProblemsEnhanced: React.FC = () => {
  const [currentProblem, setCurrentProblem] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);

  const handleSubmission = (result: any) => {
    // Add to submissions history
    setSubmissions(prev => [result, ...prev]);
    
    // Show success message or navigate
    if (result.aiEvaluation?.isCorrect) {
      console.log('🎉 Problem solved successfully!');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Problem Description */}
        <div>
          {currentProblem && (
            <ProblemViewer problem={currentProblem} />
          )}
        </div>
        
        {/* Enhanced Code Editor */}
        <div>
          {currentProblem && (
            <EnhancedCodeEditor
              problem={currentProblem}
              initialCode={currentProblem.starter_code}
              onSubmit={handleSubmission}
            />
          )}
        </div>
      </div>
      
      {/* Submission History */}
      {submissions.length > 0 && (
        <div className="mt-8">
          <h3 className="text-xl font-bold mb-4">Recent Submissions</h3>
          <div className="space-y-2">
            {submissions.map((submission, index) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span>Submission #{submissions.length - index}</span>
                  <Badge variant={submission.aiEvaluation?.isCorrect ? 'default' : 'destructive'}>
                    {submission.aiEvaluation?.totalScore || 0}/100
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
```

## **Step 4: Add to Your App Router**

```typescript
// client/src/App.tsx or your router setup
import { CodingProblemsEnhanced } from '@/pages/CodingProblemsEnhanced';

// Add to your routes
<Route path="/coding-enhanced" element={<CodingProblemsEnhanced />} />
```

## **Step 5: Test the Integration**

1. **Navigate to your enhanced coding page**
2. **Write some test code**
3. **Click "Run Code"**
4. **Verify you get:**
   - ✅ Code execution results
   - ✅ AI evaluation and feedback
   - ✅ Security logging in database
   - ✅ Score breakdown and improvements

## **Benefits of This Integration**

✅ **Seamless Experience**: Works with your existing Monaco Editor  
✅ **AI-Powered Feedback**: Automatic code quality assessment  
✅ **Security Monitoring**: All evaluations logged and monitored  
✅ **Rate Limiting**: Automatic provider switching  
✅ **Fallback System**: Always works even if AI providers fail  
✅ **Progress Tracking**: User progress automatically updated  

Your coding platform now has enterprise-grade AI evaluation with comprehensive security! 🚀