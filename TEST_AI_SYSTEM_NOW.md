# 🧪 Test Your AI Coding System

## **Step 1: Install Dependencies**

```bash
# Navigate to your project
cd your-project-directory

# Install AI provider dependencies
npm install @anthropic-ai/sdk @google/generative-ai groq-sdk

# Install security dependencies
npm install crypto-js rate-limiter-flexible helmet express-rate-limit

# Install Monaco Editor (if not already installed)
npm install @monaco-editor/react monaco-editor
```

## **Step 2: Test the Secure AI Service**

Create a test file to verify everything works:

```typescript
// test-ai-evaluation.ts
import { secureAIEvaluationService } from './client/src/services/coding/secureAIEvaluationService';

async function testAIEvaluation() {
  console.log('🧪 Testing AI Evaluation System...');
  
  // Test code to evaluate
  const testCode = `
function reverseArray(arr) {
  return arr.reverse();
}

console.log(reverseArray([4, 56, 78, 2, 1]));
  `;
  
  // Mock problem
  const testProblem = {
    title: 'Reverse Array',
    description: 'Write a function to reverse an array [4,56,78,2,1]',
    input_data: [4, 56, 78, 2, 1],
    expected_output: [1, 2, 78, 56, 4]
  };
  
  // Mock execution result
  const testExecutionResult = {
    status: 'success',
    output: '[1, 2, 78, 56, 4]',
    executionTime: 150
  };
  
  try {
    const result = await secureAIEvaluationService.evaluateCode(
      testCode,
      testProblem,
      testExecutionResult
    );
    
    console.log('✅ AI Evaluation Result:', result);
    console.log('🎯 Total Score:', result.totalScore);
    console.log('🤖 Provider Used:', result.provider);
    console.log('💬 Feedback:', result.feedback);
    
    return result;
  } catch (error) {
    console.error('❌ AI Evaluation Failed:', error);
    throw error;
  }
}

// Run the test
testAIEvaluation()
  .then(() => console.log('🎉 All tests passed!'))
  .catch(error => console.error('💥 Test failed:', error));
```

## **Step 3: Test in Your React App**

Add this to a test component:

```typescript
// TestAIComponent.tsx
import React, { useState } from 'react';
import { secureAIEvaluationService } from '@/services/coding/secureAIEvaluationService';
import { Button } from '@/components/ui/button';

export const TestAIComponent: React.FC = () => {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testAI = async () => {
    setLoading(true);
    try {
      const testResult = await secureAIEvaluationService.evaluateCode(
        'function reverseArray(arr) { return arr.reverse(); }',
        {
          title: 'Test Problem',
          description: 'Reverse an array',
          input_data: [1, 2, 3],
          expected_output: [3, 2, 1]
        },
        {
          status: 'success',
          output: '[3, 2, 1]',
          executionTime: 100
        }
      );
      setResult(testResult);
    } catch (error) {
      console.error('Test failed:', error);
      setResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">🧪 AI System Test</h2>
      
      <Button onClick={testAI} disabled={loading} className="mb-4">
        {loading ? 'Testing...' : 'Test AI Evaluation'}
      </Button>
      
      {result && (
        <div className="bg-gray-100 p-4 rounded-lg">
          <h3 className="font-semibold mb-2">Test Result:</h3>
          <pre className="text-sm overflow-auto">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};
```

## **Step 4: Verify Database Integration**

Run this in Supabase SQL Editor to check everything is working:

```sql
-- Check security tables
SELECT 'Security Events' as table_name, COUNT(*) as records FROM security_events
UNION ALL
SELECT 'User Security Profiles', COUNT(*) FROM user_security_profiles
UNION ALL  
SELECT 'Rate Limits', COUNT(*) FROM rate_limits
UNION ALL
SELECT 'AI Provider Stats', COUNT(*) FROM ai_provider_stats;

-- Test security function
SELECT cleanup_old_rate_limits() as cleaned_records;

-- Check provider status (should show 0 initially)
SELECT provider, requests_count, successful_requests 
FROM ai_provider_stats 
ORDER BY provider;
```

## **Step 5: Monitor AI Provider Status**

Add this to check which providers are working:

```typescript
// Check provider status
const providerStatus = secureAIEvaluationService.getProviderStatus();
console.log('Provider Status:', providerStatus);

// Expected output:
// [
//   { provider: 'claude-haiku', rateLimited: false },
//   { provider: 'gemini-flash', rateLimited: false },
//   { provider: 'ollama-local', rateLimited: false },
//   { provider: 'groq', rateLimited: false }
// ]
```

## **Expected Results**

✅ **AI Evaluation Working**: You should get scores and feedback  
✅ **Security Logging**: Events logged in database  
✅ **Rate Limiting**: Automatic provider switching  
✅ **Fallback System**: Works even if some providers fail  

## **Troubleshooting**

### **If AI providers fail:**
- Check your API keys are correct
- Verify internet connection
- Check rate limits haven't been exceeded

### **If database errors:**
- Verify migration completed successfully
- Check RLS policies are working
- Ensure user authentication is set up

### **If Ollama fails:**
- Make sure Ollama is running: `ollama serve`
- Check model is downloaded: `ollama list`
- Test manually: `ollama run codellama:7b "test"`

Once all tests pass, your Enterprise AI Coding System is ready for production! 🚀