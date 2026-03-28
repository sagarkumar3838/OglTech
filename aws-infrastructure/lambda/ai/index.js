// AWS Lambda Function for AI Services
// Optimized for 256MB memory and 30s timeout
const AWS = require('aws-sdk');
const axios = require('axios');

const dynamodb = new AWS.DynamoDB.DocumentClient();
const redis = require('redis');

// Redis client with connection pooling
let redisClient;
const getRedisClient = async () => {
  if (!redisClient) {
    redisClient = redis.createClient({
      host: process.env.REDIS_ENDPOINT,
      port: 6379,
      retry_unfulfilled_commands: true,
      retry_delay_on_failover: 100,
      max_attempts: 3
    });
    await redisClient.connect();
  }
  return redisClient;
};

const TABLE_NAME = process.env.DYNAMODB_TABLE;

// Free AI Providers Configuration
const AI_PROVIDERS = {
  // Ollama - Free local deployment
  ollama: {
    url: process.env.OLLAMA_URL || 'http://localhost:11434/api/generate',
    models: {
      chat: 'llama2:7b-chat',
      code: 'codellama:7b',
      general: 'llama2:7b'
    }
  },
  
  // Hugging Face - Free tier
  huggingface: {
    url: 'https://api-inference.huggingface.co/models',
    models: {
      chat: 'microsoft/DialoGPT-medium',
      code: 'Salesforce/codegen-350M-mono',
      general: 'gpt2'
    },
    headers: { 'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}` }
  },
  
  // Groq - Free tier available
  groq: {
    url: 'https://api.groq.com/openai/v1/chat/completions',
    model: 'llama3-8b-8192',
    headers: { 
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    }
  }
};

// Helper function for responses
const response = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  },
  body: JSON.stringify(body)
});

// Rate limiting for AI requests
const checkRateLimit = async (userId, action = 'ai_request') => {
  const client = await getRedisClient();
  const key = `rate_limit:${action}:${userId}`;
  const current = await client.incr(key);
  
  if (current === 1) {
    await client.expire(key, 3600); // 1 hour window
  }
  
  // Allow 20 AI requests per hour per user (free tier friendly)
  if (current > 20) {
    throw new Error('AI rate limit exceeded. Please try again later.');
  }
  
  return current;
};

// Call Ollama API
const callOllama = async (prompt, model = 'llama2:7b') => {
  try {
    const response = await axios.post(AI_PROVIDERS.ollama.url, {
      model,
      prompt,
      stream: false,
      options: {
        temperature: 0.7,
        top_p: 0.9,
        max_tokens: 500
      }
    }, { timeout: 25000 });
    
    return response.data.response;
  } catch (error) {
    console.error('Ollama API error:', error.message);
    throw error;
  }
};

// Call Hugging Face API
const callHuggingFace = async (prompt, model = 'microsoft/DialoGPT-medium') => {
  try {
    const response = await axios.post(
      `${AI_PROVIDERS.huggingface.url}/${model}`,
      { inputs: prompt },
      { 
        headers: AI_PROVIDERS.huggingface.headers,
        timeout: 20000
      }
    );
    
    return response.data[0]?.generated_text || response.data.generated_text || '';
  } catch (error) {
    console.error('Hugging Face API error:', error.message);
    throw error;
  }
};

// Call Groq API
const callGroq = async (prompt, model = 'llama3-8b-8192') => {
  try {
    const response = await axios.post(
      AI_PROVIDERS.groq.url,
      {
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 500
      },
      { 
        headers: AI_PROVIDERS.groq.headers,
        timeout: 20000
      }
    );
    
    return response.data.choices[0]?.message?.content || '';
  } catch (error) {
    console.error('Groq API error:', error.message);
    throw error;
  }
};

// AI Provider with fallback strategy
const callAI = async (prompt, type = 'general') => {
  const providers = ['ollama', 'groq', 'huggingface'];
  
  for (const provider of providers) {
    try {
      switch (provider) {
        case 'ollama':
          if (process.env.OLLAMA_URL) {
            const model = AI_PROVIDERS.ollama.models[type] || AI_PROVIDERS.ollama.models.general;
            return await callOllama(prompt, model);
          }
          break;
          
        case 'groq':
          if (process.env.GROQ_API_KEY) {
            return await callGroq(prompt);
          }
          break;
          
        case 'huggingface':
          if (process.env.HUGGINGFACE_API_KEY) {
            const model = AI_PROVIDERS.huggingface.models[type] || AI_PROVIDERS.huggingface.models.general;
            return await callHuggingFace(prompt, model);
          }
          break;
      }
    } catch (error) {
      console.log(`${provider} failed, trying next provider:`, error.message);
      continue;
    }
  }
  
  throw new Error('All AI providers failed');
};

// Chat with AI assistant
const chatWithAI = async (userId, message, context = '') => {
  try {
    await checkRateLimit(userId, 'chat');
    
    // Get conversation history from Redis
    const client = await getRedisClient();
    const historyKey = `chat_history:${userId}`;
    const history = await client.lrange(historyKey, -5, -1); // Last 5 messages
    
    // Build context-aware prompt
    const contextPrompt = `
You are a helpful AI assistant for a skill evaluation platform. 
Help users learn programming concepts, debug code, and improve their technical skills.

Context: ${context}
Recent conversation: ${history.join('\n')}
User question: ${message}

Provide a helpful, concise response focused on learning and skill development.
`;
    
    const aiResponse = await callAI(contextPrompt, 'chat');
    
    // Store conversation in Redis (expire after 24 hours)
    await client.lpush(historyKey, `User: ${message}`);
    await client.lpush(historyKey, `AI: ${aiResponse}`);
    await client.expire(historyKey, 86400);
    
    // Log interaction in DynamoDB
    await dynamodb.put({
      TableName: TABLE_NAME,
      Item: {
        PK: `CHAT#${userId}`,
        SK: `${Date.now()}`,
        message,
        response: aiResponse,
        timestamp: new Date().toISOString(),
        type: 'chat'
      }
    }).promise();
    
    return aiResponse;
    
  } catch (error) {
    console.error('Chat error:', error);
    throw error;
  }
};

// Evaluate code submission
const evaluateCode = async (userId, code, language, problem) => {
  try {
    await checkRateLimit(userId, 'code_eval');
    
    const evaluationPrompt = `
Evaluate this ${language} code solution for the following problem:

Problem: ${problem}

Code:
\`\`\`${language}
${code}
\`\`\`

Provide feedback on:
1. Correctness (does it solve the problem?)
2. Code quality (readability, best practices)
3. Performance (time/space complexity)
4. Suggestions for improvement

Format as JSON: {"score": 0-100, "feedback": "detailed feedback", "suggestions": ["suggestion1", "suggestion2"]}
`;
    
    const aiResponse = await callAI(evaluationPrompt, 'code');
    
    try {
      const evaluation = JSON.parse(aiResponse);
      
      // Store evaluation in DynamoDB
      await dynamodb.put({
        TableName: TABLE_NAME,
        Item: {
          PK: `CODE_EVAL#${userId}`,
          SK: `${Date.now()}`,
          code,
          language,
          problem,
          evaluation,
          timestamp: new Date().toISOString(),
          type: 'code_evaluation'
        }
      }).promise();
      
      return evaluation;
      
    } catch (parseError) {
      // If JSON parsing fails, return structured response
      return {
        score: 75,
        feedback: aiResponse,
        suggestions: ["Review the AI feedback for detailed suggestions"]
      };
    }
    
  } catch (error) {
    console.error('Code evaluation error:', error);
    throw error;
  }
};

// Generate learning recommendations
const generateRecommendations = async (userId, skillLevel, weakAreas) => {
  try {
    await checkRateLimit(userId, 'recommendations');
    
    const recommendationPrompt = `
Generate personalized learning recommendations for a user with:
- Current skill level: ${skillLevel}
- Weak areas: ${weakAreas.join(', ')}

Provide 5 specific, actionable recommendations with:
1. Learning resource (book, course, tutorial)
2. Practice exercises
3. Time estimate
4. Difficulty level

Format as JSON array: [{"title": "...", "description": "...", "resource": "...", "timeEstimate": "...", "difficulty": "..."}]
`;
    
    const aiResponse = await callAI(recommendationPrompt, 'general');
    
    try {
      const recommendations = JSON.parse(aiResponse);
      
      // Store recommendations in DynamoDB
      await dynamodb.put({
        TableName: TABLE_NAME,
        Item: {
          PK: `RECOMMENDATIONS#${userId}`,
          SK: `${Date.now()}`,
          skillLevel,
          weakAreas,
          recommendations,
          timestamp: new Date().toISOString(),
          type: 'learning_recommendations'
        }
      }).promise();
      
      return recommendations;
      
    } catch (parseError) {
      // Return fallback recommendations
      return [
        {
          title: "Practice Fundamentals",
          description: "Focus on core concepts and basic problem-solving",
          resource: "Online coding platforms",
          timeEstimate: "2-3 hours daily",
          difficulty: "Beginner"
        }
      ];
    }
    
  } catch (error) {
    console.error('Recommendations error:', error);
    throw error;
  }
};

// Main Lambda handler
exports.handler = async (event) => {
  try {
    const { httpMethod, path, body, headers } = event;
    const parsedBody = body ? JSON.parse(body) : {};
    
    // Extract user ID from JWT token (simplified)
    const token = headers.Authorization?.replace('Bearer ', '');
    const userId = token ? 'user_' + Buffer.from(token.split('.')[1], 'base64').toString() : 'anonymous';
    
    // Handle CORS preflight
    if (httpMethod === 'OPTIONS') {
      return response(200, { message: 'CORS preflight' });
    }
    
    // Route: Chat with AI
    if (httpMethod === 'POST' && path.includes('/chat')) {
      const { message, context } = parsedBody;
      
      if (!message) {
        return response(400, { error: 'Message is required' });
      }
      
      const aiResponse = await chatWithAI(userId, message, context);
      return response(200, { response: aiResponse });
    }
    
    // Route: Evaluate code
    if (httpMethod === 'POST' && path.includes('/evaluate-code')) {
      const { code, language, problem } = parsedBody;
      
      if (!code || !language || !problem) {
        return response(400, { error: 'Code, language, and problem are required' });
      }
      
      const evaluation = await evaluateCode(userId, code, language, problem);
      return response(200, evaluation);
    }
    
    // Route: Generate recommendations
    if (httpMethod === 'POST' && path.includes('/recommendations')) {
      const { skillLevel, weakAreas } = parsedBody;
      
      if (!skillLevel || !weakAreas) {
        return response(400, { error: 'Skill level and weak areas are required' });
      }
      
      const recommendations = await generateRecommendations(userId, skillLevel, weakAreas);
      return response(200, { recommendations });
    }
    
    // Route: Health check
    if (httpMethod === 'GET' && path.includes('/health')) {
      return response(200, { 
        status: 'healthy',
        providers: {
          ollama: !!process.env.OLLAMA_URL,
          groq: !!process.env.GROQ_API_KEY,
          huggingface: !!process.env.HUGGINGFACE_API_KEY
        },
        timestamp: new Date().toISOString()
      });
    }
    
    return response(404, { error: 'Route not found' });
    
  } catch (error) {
    console.error('AI function error:', error);
    
    if (error.message.includes('rate limit')) {
      return response(429, { error: error.message });
    }
    
    return response(500, { error: 'AI service temporarily unavailable' });
  }
};