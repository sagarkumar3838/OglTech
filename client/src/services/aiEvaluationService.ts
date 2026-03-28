// ============================================================================
// AI EVALUATION SERVICE - GEMINI INTEGRATION
// ============================================================================
// This service handles AI evaluation of scenario-based questions using Gemini
// It provides structured evaluation with scoring and feedback

import { supabase } from '../config/supabase';

// Types for AI evaluation
export interface ScenarioEvaluation {
  score: number;
  feedback: string;
  criteria_scores: Record<string, number>;
  strengths: string[];
  improvements: string[];
}

export interface EvaluationRequest {
  questionId: string;
  userAnswer: string;
  evaluationCriteria: any;
  sampleGoodAnswer?: string;
}

export class AIEvaluationService {
  private static readonly GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
  private static readonly GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

  /**
   * Evaluate scenario-based answer using Gemini AI
   */
  static async evaluateScenarioAnswer(request: EvaluationRequest): Promise<ScenarioEvaluation> {
    try {
      // Create evaluation prompt
      const prompt = this.createEvaluationPrompt(request);
      
      // Call Gemini API
      const aiResponse = await this.callGeminiAPI(prompt);
      
      // Parse AI response
      const evaluation = this.parseAIResponse(aiResponse);
      
      // Log evaluation for audit
      await this.logEvaluation(request, prompt, aiResponse, evaluation);
      
      return evaluation;
    } catch (error) {
      console.error('AI Evaluation failed:', error);
      throw new Error('Failed to evaluate answer with AI');
    }
  }

  /**
   * Create structured prompt for Gemini evaluation
   */
  private static createEvaluationPrompt(request: EvaluationRequest): string {
    const { userAnswer, evaluationCriteria, sampleGoodAnswer } = request;
    
    return `
You are an expert evaluator for technical scenario-based questions. Please evaluate the following answer:

USER ANSWER:
${userAnswer}

EVALUATION CRITERIA:
${JSON.stringify(evaluationCriteria, null, 2)}

${sampleGoodAnswer ? `SAMPLE GOOD ANSWER (for reference):
${sampleGoodAnswer}` : ''}

Please provide evaluation in this EXACT JSON format:
{
  "overall_score": <number 0-100>,
  "criteria_scores": {
    <criterion_name>: <score 0-100>,
    ...
  },
  "strengths": [<list of strengths>],
  "improvements": [<list of improvement areas>],
  "detailed_feedback": "<comprehensive feedback>"
}

Focus on:
1. Technical accuracy and feasibility
2. Problem-solving approach
3. Communication clarity
4. Practical implementation
5. Consideration of edge cases and scalability
`;
  }

  /**
   * Call Gemini API with the evaluation prompt
   */
  private static async callGeminiAPI(prompt: string): Promise<string> {
    if (!this.GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured');
    }

    const response = await fetch(`${this.GEMINI_API_URL}?key=${this.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.1,
          topK: 1,
          topP: 1,
          maxOutputTokens: 2048,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  }

  /**
   * Parse AI response and extract structured evaluation
   */
  private static parseAIResponse(aiResponse: string): ScenarioEvaluation {
    try {
      // Extract JSON from AI response
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in AI response');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      return {
        score: parsed.overall_score || 0,
        feedback: parsed.detailed_feedback || 'No feedback provided',
        criteria_scores: parsed.criteria_scores || {},
        strengths: parsed.strengths || [],
        improvements: parsed.improvements || []
      };
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      // Return default evaluation if parsing fails
      return {
        score: 50,
        feedback: 'Unable to parse AI evaluation. Please review manually.',
        criteria_scores: {},
        strengths: [],
        improvements: ['Answer requires manual review']
      };
    }
  }

  /**
   * Log evaluation for audit and improvement
   */
  private static async logEvaluation(
    request: EvaluationRequest,
    prompt: string,
    aiResponse: string,
    evaluation: ScenarioEvaluation
  ): Promise<void> {
    try {
      await supabase.from('ai_evaluation_logs').insert({
        submission_type: 'scenario',
        ai_model: 'gemini-pro',
        prompt_used: prompt,
        ai_response: aiResponse,
        parsed_score: evaluation.score,
        parsed_feedback: evaluation.feedback,
        success: true,
        tokens_used: prompt.length + aiResponse.length, // Approximate
      });
    } catch (error) {
      console.error('Failed to log AI evaluation:', error);
      // Don't throw error - logging failure shouldn't break evaluation
    }
  }

  /**
   * Batch evaluate multiple answers (for admin use)
   */
  static async batchEvaluate(requests: EvaluationRequest[]): Promise<ScenarioEvaluation[]> {
    const results: ScenarioEvaluation[] = [];
    
    for (const request of requests) {
      try {
        const evaluation = await this.evaluateScenarioAnswer(request);
        results.push(evaluation);
        
        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Failed to evaluate answer for question ${request.questionId}:`, error);
        results.push({
          score: 0,
          feedback: 'Evaluation failed',
          criteria_scores: {},
          strengths: [],
          improvements: ['Manual review required']
        });
      }
    }
    
    return results;
  }
}