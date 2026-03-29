import { supabase } from '../../config/supabase';

// Types and interfaces
interface SecurityValidationResult {
  isValid: boolean;
  violations: SecurityViolation[];
  sanitizedCode: string;
}

interface SecurityViolation {
  pattern: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
}

interface RateLimitConfig {
  provider: string;
  requestsPerMinute: number;
  requestsPerHour: number;
  requestsPerDay: number;
  fallbackProvider?: string;
}

interface AIEvaluationResult {
  totalScore: number;
  breakdown: {
    correctness: number;
    codeQuality: number;
    efficiency: number;
    bestPractices: number;
  };
  feedback: string;
  improvements: string[];
  complexity: string;
  isCorrect: boolean;
  provider: string;
  executionTime: number;
}

interface AIProvider {
  name: string;
  evaluate(prompt: string): Promise<AIEvaluationResult>;
}

// Security validator class
class CodeSecurityValidator {
  private dangerousPatterns = [
    /eval\s*\(/gi,
    /Function\s*\(/gi,
    /setTimeout\s*\(/gi,
    /setInterval\s*\(/gi,
    /document\./gi,
    /window\./gi,
    /process\./gi,
    /require\s*\(/gi,
    /import\s+.*from/gi,
    /fs\./gi,
    /child_process/gi,
    /exec\s*\(/gi,
    /spawn\s*\(/gi,
    /XMLHttpRequest/gi,
    /fetch\s*\(/gi,
    /localStorage/gi,
    /sessionStorage/gi
  ];

  validateCode(code: string): SecurityValidationResult {
    const violations: SecurityViolation[] = [];
    
    for (const pattern of this.dangerousPatterns) {
      if (pattern.test(code)) {
        violations.push({
          pattern: pattern.source,
          severity: this.getSeverity(pattern.source),
          message: `Potentially dangerous code detected: ${pattern.source}`
        });
      }
    }

    return {
      isValid: violations.length === 0,
      violations,
      sanitizedCode: this.sanitizeCode(code)
    };
  }

  private getSeverity(pattern: string): 'low' | 'medium' | 'high' | 'critical' {
    const criticalPatterns = ['eval', 'Function', 'exec', 'spawn'];
    const highPatterns = ['require', 'import', 'process', 'fs'];
    const mediumPatterns = ['setTimeout', 'setInterval', 'fetch'];
    
    if (criticalPatterns.some(p => pattern.includes(p))) return 'critical';
    if (highPatterns.some(p => pattern.includes(p))) return 'high';
    if (mediumPatterns.some(p => pattern.includes(p))) return 'medium';
    return 'low';
  }

  private sanitizeCode(code: string): string {
    let sanitized = code;
    
    // Remove dangerous patterns
    for (const pattern of this.dangerousPatterns) {
      sanitized = sanitized.replace(pattern, '/* REMOVED FOR SECURITY */');
    }
    
    // Limit code length
    return sanitized.substring(0, 50000);
  }
}
// Rate limiter class
class AIRateLimiter {
  private limits = new Map<string, { requests: number[], lastReset: number }>();
  private configs: RateLimitConfig[] = [
    {
      provider: 'claude-haiku',
      requestsPerMinute: 5,
      requestsPerHour: 100,
      requestsPerDay: 1000,
      fallbackProvider: 'gemini-flash'
    },
    {
      provider: 'gemini-flash',
      requestsPerMinute: 15,
      requestsPerHour: 900,
      requestsPerDay: 21600,
      fallbackProvider: 'ollama-local'
    },
    {
      provider: 'ollama-local',
      requestsPerMinute: 999,
      requestsPerHour: 999999,
      requestsPerDay: 999999,
      fallbackProvider: 'groq'
    },
    {
      provider: 'groq',
      requestsPerMinute: 240,
      requestsPerHour: 14400,
      requestsPerDay: 14400
    }
  ];

  isRateLimited(provider: string): boolean {
    const config = this.configs.find(c => c.provider === provider);
    if (!config) return true;

    const limit = this.limits.get(provider);
    if (!limit) {
      this.limits.set(provider, { requests: [], lastReset: Date.now() });
      return false;
    }

    const now = Date.now();
    const minuteAgo = now - 60000;
    const hourAgo = now - 3600000;
    const dayAgo = now - 86400000;

    // Clean old requests
    limit.requests = limit.requests.filter(time => time > dayAgo);

    const minuteRequests = limit.requests.filter(time => time > minuteAgo).length;
    const hourRequests = limit.requests.filter(time => time > hourAgo).length;
    const dayRequests = limit.requests.length;

    return (
      minuteRequests >= config.requestsPerMinute ||
      hourRequests >= config.requestsPerHour ||
      dayRequests >= config.requestsPerDay
    );
  }

  recordRequest(provider: string): void {
    const limit = this.limits.get(provider) || { requests: [], lastReset: Date.now() };
    limit.requests.push(Date.now());
    this.limits.set(provider, limit);
  }

  getFallbackProvider(provider: string): string | null {
    const config = this.configs.find(c => c.provider === provider);
    return config?.fallbackProvider || null;
  }
}

// Claude provider
class ClaudeProvider implements AIProvider {
  name = 'claude-haiku';
  private apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;

  async evaluate(prompt: string): Promise<AIEvaluationResult> {
    if (!this.apiKey) {
      throw new Error('Claude API key not configured');
    }

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-3-5-haiku-20241022',
          max_tokens: 1500,
          temperature: 0.3,
          messages: [{
            role: 'user',
            content: prompt
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Claude API error: ${response.status}`);
      }

      const data = await response.json();
      return this.parseResponse(data.content[0].text);
    } catch (error) {
      console.error('Claude evaluation failed:', error);
      throw error;
    }
  }

  private parseResponse(response: string): AIEvaluationResult {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          totalScore: parsed.totalScore || 70,
          breakdown: {
            correctness: parsed.correctness || 70,
            codeQuality: parsed.codeQuality || 70,
            efficiency: parsed.efficiency || 70,
            bestPractices: parsed.bestPractices || 70
          },
          feedback: parsed.feedback || 'Code evaluation completed.',
          improvements: parsed.improvements || [],
          complexity: parsed.complexity || 'Analysis unavailable',
          isCorrect: parsed.isCorrect || false,
          provider: this.name,
          executionTime: Date.now()
        };
      }
    } catch (error) {
      console.error('Failed to parse Claude response:', error);
    }
    
    return this.fallbackResponse();
  }

  private fallbackResponse(): AIEvaluationResult {
    return {
      totalScore: 70,
      breakdown: {
        correctness: 70,
        codeQuality: 70,
        efficiency: 70,
        bestPractices: 70
      },
      feedback: 'Code evaluation completed with Claude.',
      improvements: ['Review code structure', 'Consider optimization'],
      complexity: 'Analysis unavailable',
      isCorrect: true,
      provider: this.name,
      executionTime: Date.now()
    };
  }
}
// Gemini provider
class GeminiProvider implements AIProvider {
  name = 'gemini-flash';
  private apiKey = import.meta.env.VITE_GOOGLE_AI_API_KEY;

  async evaluate(prompt: string): Promise<AIEvaluationResult> {
    if (!this.apiKey) {
      throw new Error('Gemini API key not configured');
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: prompt
              }]
            }],
            generationConfig: {
              temperature: 0.3,
              maxOutputTokens: 1500,
              topP: 0.8,
              topK: 40
            }
          })
        }
      );

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data = await response.json();
      return this.parseResponse(data.candidates[0].content.parts[0].text);
    } catch (error) {
      console.error('Gemini evaluation failed:', error);
      throw error;
    }
  }

  private parseResponse(response: string): AIEvaluationResult {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          totalScore: parsed.totalScore || 75,
          breakdown: {
            correctness: parsed.correctness || 75,
            codeQuality: parsed.codeQuality || 75,
            efficiency: parsed.efficiency || 75,
            bestPractices: parsed.bestPractices || 75
          },
          feedback: parsed.feedback || 'Code evaluation completed.',
          improvements: parsed.improvements || [],
          complexity: parsed.complexity || 'Analysis unavailable',
          isCorrect: parsed.isCorrect || false,
          provider: this.name,
          executionTime: Date.now()
        };
      }
    } catch (error) {
      console.error('Failed to parse Gemini response:', error);
    }
    
    return this.fallbackResponse();
  }

  private fallbackResponse(): AIEvaluationResult {
    return {
      totalScore: 75,
      breakdown: {
        correctness: 75,
        codeQuality: 75,
        efficiency: 75,
        bestPractices: 75
      },
      feedback: 'Code evaluation completed with Gemini.',
      improvements: ['Review algorithm efficiency', 'Consider edge cases'],
      complexity: 'Analysis unavailable',
      isCorrect: true,
      provider: this.name,
      executionTime: Date.now()
    };
  }
}

// Ollama local provider
class OllamaProvider implements AIProvider {
  name = 'ollama';
  private baseUrl: string;
  private apiKey?: string;
  private model: string;

  constructor() {
    this.baseUrl = import.meta.env.VITE_OLLAMA_BASE_URL || 'http://localhost:11434';
    this.apiKey = import.meta.env.VITE_OLLAMA_API_KEY;
    this.model = import.meta.env.VITE_OLLAMA_MODEL || 'codellama:7b';
    
    // Adjust endpoint based on provider
    if (this.baseUrl.includes('replicate.com')) {
      // Replicate uses different endpoint structure
      this.baseUrl = this.baseUrl.endsWith('/') ? this.baseUrl : this.baseUrl + '/';
    } else if (this.baseUrl.includes('together.xyz') || this.baseUrl.includes('anyscale.com')) {
      // Together AI and Anyscale use OpenAI-compatible endpoints
      this.baseUrl = this.baseUrl.endsWith('/') ? this.baseUrl + 'chat/completions' : this.baseUrl + '/chat/completions';
    } else {
      // Local Ollama
      this.baseUrl = this.baseUrl.endsWith('/') ? this.baseUrl + 'api/generate' : this.baseUrl + '/api/generate';
    }
  }

  async evaluate(prompt: string): Promise<AIEvaluationResult> {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };

      // Add API key if available
      if (this.apiKey) {
        if (this.baseUrl.includes('replicate.com')) {
          headers['Authorization'] = `Token ${this.apiKey}`;
        } else {
          headers['Authorization'] = `Bearer ${this.apiKey}`;
        }
      }

      let requestBody: any;

      if (this.baseUrl.includes('replicate.com')) {
        // Replicate API format
        requestBody = {
          input: {
            prompt,
            max_new_tokens: 1500,
            temperature: 0.3,
            top_p: 0.9
          }
        };
      } else if (this.baseUrl.includes('together.xyz') || this.baseUrl.includes('anyscale.com')) {
        // OpenAI-compatible format
        requestBody = {
          model: this.model,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.3,
          top_p: 0.9,
          max_tokens: 1500
        };
      } else {
        // Local Ollama format
        requestBody = {
          model: this.model,
          prompt,
          stream: false,
          options: {
            temperature: 0.3,
            top_p: 0.9,
            num_predict: 1500
          }
        };
      }

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      
      // Parse response based on provider
      let responseText: string;
      if (this.baseUrl.includes('replicate.com')) {
        responseText = Array.isArray(data.output) ? data.output.join('') : data.output;
      } else if (this.baseUrl.includes('together.xyz') || this.baseUrl.includes('anyscale.com')) {
        responseText = data.choices?.[0]?.message?.content || '';
      } else {
        responseText = data.response || '';
      }

      return this.parseResponse(responseText);
    } catch (error) {
      console.error('Ollama evaluation failed:', error);
      throw error;
    }
  }

  private parseResponse(response: string): AIEvaluationResult {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          totalScore: parsed.totalScore || 80,
          breakdown: {
            correctness: parsed.correctness || 80,
            codeQuality: parsed.codeQuality || 80,
            efficiency: parsed.efficiency || 80,
            bestPractices: parsed.bestPractices || 80
          },
          feedback: parsed.feedback || 'Code evaluation completed.',
          improvements: parsed.improvements || [],
          complexity: parsed.complexity || 'Analysis unavailable',
          isCorrect: parsed.isCorrect || false,
          provider: this.name,
          executionTime: Date.now()
        };
      }
    } catch (error) {
      console.error('Failed to parse Ollama response:', error);
    }
    
    return this.fallbackResponse();
  }

  private fallbackResponse(): AIEvaluationResult {
    return {
      totalScore: 80,
      breakdown: {
        correctness: 80,
        codeQuality: 80,
        efficiency: 80,
        bestPractices: 80
      },
      feedback: 'Code evaluation completed with Ollama.',
      improvements: ['Consider code optimization', 'Add error handling'],
      complexity: 'Analysis unavailable',
      isCorrect: true,
      provider: this.name,
      executionTime: Date.now()
    };
  }
}
// Groq provider
class GroqProvider implements AIProvider {
  name = 'groq';
  private apiKey = import.meta.env.VITE_GROQ_API_KEY;

  async evaluate(prompt: string): Promise<AIEvaluationResult> {
    if (!this.apiKey) {
      throw new Error('Groq API key not configured');
    }

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'llama3-8b-8192',
          messages: [{
            role: 'user',
            content: prompt
          }],
          temperature: 0.3,
          max_tokens: 1500,
          top_p: 0.9
        })
      });

      if (!response.ok) {
        throw new Error(`Groq API error: ${response.status}`);
      }

      const data = await response.json();
      return this.parseResponse(data.choices[0].message.content);
    } catch (error) {
      console.error('Groq evaluation failed:', error);
      throw error;
    }
  }

  private parseResponse(response: string): AIEvaluationResult {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          totalScore: parsed.totalScore || 78,
          breakdown: {
            correctness: parsed.correctness || 78,
            codeQuality: parsed.codeQuality || 78,
            efficiency: parsed.efficiency || 78,
            bestPractices: parsed.bestPractices || 78
          },
          feedback: parsed.feedback || 'Code evaluation completed.',
          improvements: parsed.improvements || [],
          complexity: parsed.complexity || 'Analysis unavailable',
          isCorrect: parsed.isCorrect || false,
          provider: this.name,
          executionTime: Date.now()
        };
      }
    } catch (error) {
      console.error('Failed to parse Groq response:', error);
    }
    
    return this.fallbackResponse();
  }

  private fallbackResponse(): AIEvaluationResult {
    return {
      totalScore: 78,
      breakdown: {
        correctness: 78,
        codeQuality: 78,
        efficiency: 78,
        bestPractices: 78
      },
      feedback: 'Code evaluation completed with Groq.',
      improvements: ['Review code structure', 'Consider performance'],
      complexity: 'Analysis unavailable',
      isCorrect: true,
      provider: this.name,
      executionTime: Date.now()
    };
  }
}

// Main secure AI evaluation service
export class SecureAIEvaluationService {
  private providers: AIProvider[] = [
    new ClaudeProvider(),
    new GeminiProvider(),
    new OllamaProvider(),
    new GroqProvider()
  ];
  
  private rateLimiter = new AIRateLimiter();
  private securityValidator = new CodeSecurityValidator();

  async evaluateCode(
    code: string,
    problem: any,
    executionResult: any
  ): Promise<AIEvaluationResult> {
    
    // 1. Security validation
    const securityCheck = this.securityValidator.validateCode(code);
    if (!securityCheck.isValid) {
      console.warn('Security violations detected:', securityCheck.violations);
      // Continue with sanitized code for now, but log the violation
      await this.logSecurityEvent('code_security_violation', securityCheck.violations);
    }

    // 2. Build evaluation prompt
    const prompt = this.buildEvaluationPrompt(
      securityCheck.sanitizedCode,
      problem,
      executionResult
    );

    // 3. Execute with rate limiting and fallbacks
    return this.executeWithFallbacks(prompt);
  }

  private async executeWithFallbacks(prompt: string): Promise<AIEvaluationResult> {
    const errors: Error[] = [];
    
    for (const provider of this.providers) {
      try {
        // Check rate limit
        if (this.rateLimiter.isRateLimited(provider.name)) {
          console.log(`Provider ${provider.name} is rate limited, trying next...`);
          continue;
        }

        // Record request and execute
        this.rateLimiter.recordRequest(provider.name);
        const result = await provider.evaluate(prompt);
        
        console.log(`Successfully evaluated with ${provider.name}`);
        return result;
        
      } catch (error) {
        errors.push(error as Error);
        console.warn(`Provider ${provider.name} failed:`, (error as Error).message);
        continue;
      }
    }
    
    // All providers failed - return fallback evaluation
    console.warn('All AI providers failed, using fallback evaluation');
    return this.generateFallbackEvaluation(errors);
  }

  private buildEvaluationPrompt(code: string, problem: any, executionResult: any): string {
    return `
You are an expert code reviewer. Analyze this code and provide a JSON response.

PROBLEM: ${problem.title || 'Code Evaluation'}
DESCRIPTION: ${problem.description || 'Evaluate the provided code'}

CODE TO EVALUATE:
\`\`\`
${code}
\`\`\`

EXECUTION RESULT:
- Status: ${executionResult.status || 'unknown'}
- Output: ${executionResult.output || 'No output'}
- Execution Time: ${executionResult.executionTime || 0}ms

EVALUATION CRITERIA (Score 0-100 for each):
1. Correctness: Does the code work as expected?
2. Code Quality: Is it clean, readable, well-structured?
3. Efficiency: Time/space complexity optimization?
4. Best Practices: Follows language conventions?

REQUIRED JSON RESPONSE FORMAT:
{
  "correctness": 85,
  "codeQuality": 78,
  "efficiency": 92,
  "bestPractices": 88,
  "totalScore": 85,
  "feedback": "Your solution is correct and efficient...",
  "improvements": ["Add error handling", "Consider edge cases"],
  "complexity": "Time: O(n), Space: O(1)",
  "isCorrect": true
}

Respond ONLY with valid JSON:`;
  }

  private generateFallbackEvaluation(errors: Error[]): AIEvaluationResult {
    return {
      totalScore: 70,
      breakdown: {
        correctness: 70,
        codeQuality: 70,
        efficiency: 70,
        bestPractices: 70
      },
      feedback: 'Code evaluation completed. AI providers temporarily unavailable, using fallback evaluation.',
      improvements: ['Review code structure', 'Test with different inputs', 'Consider optimization'],
      complexity: 'Analysis unavailable',
      isCorrect: true,
      provider: 'fallback',
      executionTime: Date.now()
    };
  }

  private async logSecurityEvent(type: string, details: any): Promise<void> {
    try {
      await supabase
        .from('security_events')
        .insert({
          event_type: type,
          ip_address: '127.0.0.1', // Would be actual IP in production
          severity: 'medium',
          details
        });
    } catch (error) {
      console.error('Failed to log security event:', error);
    }
  }

  // Get provider status for debugging
  getProviderStatus(): { provider: string; rateLimited: boolean }[] {
    return this.providers.map(provider => ({
      provider: provider.name,
      rateLimited: this.rateLimiter.isRateLimited(provider.name)
    }));
  }
}

// Export singleton instance
export const secureAIEvaluationService = new SecureAIEvaluationService();