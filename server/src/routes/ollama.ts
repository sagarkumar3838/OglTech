import express, { Request, Response } from 'express';
import fetch from 'node-fetch';

const router = express.Router();

// Ollama configuration
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'codellama:7b';

// Type for Ollama API response
interface OllamaTagsResponse {
  models?: Array<{
    name: string;
    modified_at: string;
    size: number;
    digest: string;
  }>;
}

interface OllamaGenerateResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  prompt_eval_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

/**
 * Check if Ollama is available
 */
router.get('/health', async (req: Request, res: Response) => {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
    
    if (response.ok) {
      const data = await response.json() as OllamaTagsResponse;
      res.json({
        status: 'available',
        baseUrl: OLLAMA_BASE_URL,
        model: OLLAMA_MODEL,
        models: data.models || []
      });
    } else {
      res.status(503).json({
        status: 'unavailable',
        error: 'Ollama service not responding'
      });
    }
  } catch (error) {
    res.status(503).json({
      status: 'unavailable',
      error: 'Cannot connect to Ollama',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Generate text using Ollama
 */
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const { prompt, model = OLLAMA_MODEL, options = {} } = req.body;

    if (!prompt) {
      return res.status(400).json({
        error: 'Prompt is required'
      });
    }

    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
        options: {
          temperature: 0.1,
          top_p: 0.9,
          top_k: 40,
          ...options
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data = await response.json() as OllamaGenerateResponse;
    
    res.json({
      success: true,
      response: data.response,
      model: data.model,
      created_at: data.created_at,
      done: data.done,
      total_duration: data.total_duration,
      load_duration: data.load_duration,
      prompt_eval_count: data.prompt_eval_count,
      prompt_eval_duration: data.prompt_eval_duration,
      eval_count: data.eval_count,
      eval_duration: data.eval_duration
    });

  } catch (error) {
    console.error('Ollama generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate response',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Evaluate code using Ollama
 */
router.post('/evaluate', async (req: Request, res: Response) => {
  try {
    const { code, language, criteria } = req.body;

    if (!code) {
      return res.status(400).json({
        error: 'Code is required'
      });
    }

    const prompt = `
You are an expert code reviewer. Please evaluate the following ${language || 'code'}:

CODE:
\`\`\`${language || ''}
${code}
\`\`\`

EVALUATION CRITERIA:
${criteria ? JSON.stringify(criteria, null, 2) : 'General code quality, readability, efficiency, and best practices'}

Please provide evaluation in this JSON format:
{
  "overall_score": <number 0-100>,
  "criteria_scores": {
    "readability": <score 0-100>,
    "efficiency": <score 0-100>,
    "correctness": <score 0-100>,
    "best_practices": <score 0-100>
  },
  "strengths": [<list of strengths>],
  "improvements": [<list of improvement areas>],
  "detailed_feedback": "<comprehensive feedback>"
}
`;

    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        stream: false,
        options: {
          temperature: 0.1,
          top_p: 0.9,
          top_k: 40,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data = await response.json() as OllamaGenerateResponse;
    
    // Try to parse JSON from response
    let evaluation;
    try {
      const jsonMatch = data.response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        evaluation = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      // Fallback if JSON parsing fails
      evaluation = {
        overall_score: 75,
        criteria_scores: {
          readability: 75,
          efficiency: 75,
          correctness: 75,
          best_practices: 75
        },
        strengths: ['Code provided for evaluation'],
        improvements: ['Manual review recommended'],
        detailed_feedback: data.response
      };
    }

    res.json({
      success: true,
      evaluation,
      raw_response: data.response,
      model: data.model
    });

  } catch (error) {
    console.error('Ollama evaluation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to evaluate code',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;