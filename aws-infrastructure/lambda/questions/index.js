// AWS Lambda Function for Question Management
// Optimized for 128MB memory and 30s timeout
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

// AI Provider configuration for zero-cost approach
const AI_PROVIDERS = {
  // Using free tiers and open source models
  huggingface: {
    url: 'https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium',
    headers: { 'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}` }
  },
  ollama: {
    url: process.env.OLLAMA_URL || 'http://localhost:11434/api/generate',
    model: 'llama2:7b'  // Free local model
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

// Generate questions using free AI providers
const generateQuestionsWithAI = async (skill, level, count = 10) => {
  try {
    const prompt = `Generate ${count} multiple choice questions for ${skill} at ${level} level. 
    Format as JSON array with: question, options (array of 4), correct_answer (index), explanation.
    Make questions practical and relevant to real-world scenarios.`;
    
    // Try Ollama first (free local model)
    if (process.env.OLLAMA_URL) {
      try {
        const response = await axios.post(AI_PROVIDERS.ollama.url, {
          model: AI_PROVIDERS.ollama.model,
          prompt,
          stream: false
        }, { timeout: 25000 }); // Leave 5s buffer for Lambda timeout
        
        const generatedText = response.data.response;
        const questions = JSON.parse(generatedText);
        return questions.slice(0, count);
      } catch (ollamaError) {
        console.log('Ollama failed, trying Hugging Face:', ollamaError.message);
      }
    }
    
    // Fallback to Hugging Face (free tier)
    if (process.env.HUGGINGFACE_API_KEY) {
      try {
        const response = await axios.post(
          AI_PROVIDERS.huggingface.url,
          { inputs: prompt },
          { 
            headers: AI_PROVIDERS.huggingface.headers,
            timeout: 20000
          }
        );
        
        // Parse Hugging Face response and format as questions
        const generatedText = response.data[0]?.generated_text || '';
        // Simple parsing - in production, use more robust parsing
        const questions = parseGeneratedQuestions(generatedText, skill, level);
        return questions.slice(0, count);
      } catch (hfError) {
        console.log('Hugging Face failed:', hfError.message);
      }
    }
    
    // Fallback to predefined question templates
    return generateFallbackQuestions(skill, level, count);
    
  } catch (error) {
    console.error('AI generation failed:', error);
    return generateFallbackQuestions(skill, level, count);
  }
};

// Fallback question generation using templates
const generateFallbackQuestions = (skill, level, count) => {
  const questionTemplates = {
    javascript: {
      beginner: [
        {
          question: "What is the correct way to declare a variable in JavaScript?",
          options: ["var x = 5;", "variable x = 5;", "v x = 5;", "declare x = 5;"],
          correct_answer: 0,
          explanation: "The 'var' keyword is used to declare variables in JavaScript."
        },
        {
          question: "Which method is used to add an element to the end of an array?",
          options: ["push()", "add()", "append()", "insert()"],
          correct_answer: 0,
          explanation: "The push() method adds one or more elements to the end of an array."
        }
      ],
      intermediate: [
        {
          question: "What is a closure in JavaScript?",
          options: [
            "A function that has access to variables in its outer scope",
            "A way to close a program",
            "A type of loop",
            "A method to hide variables"
          ],
          correct_answer: 0,
          explanation: "A closure is a function that has access to variables in its outer (enclosing) scope even after the outer function has returned."
        }
      ]
    },
    react: {
      beginner: [
        {
          question: "What is JSX in React?",
          options: [
            "A syntax extension for JavaScript",
            "A new programming language",
            "A database query language",
            "A CSS framework"
          ],
          correct_answer: 0,
          explanation: "JSX is a syntax extension for JavaScript that allows you to write HTML-like code in your JavaScript files."
        }
      ]
    }
  };
  
  const skillTemplates = questionTemplates[skill.toLowerCase()] || questionTemplates.javascript;
  const levelTemplates = skillTemplates[level.toLowerCase()] || skillTemplates.beginner;
  
  // Repeat templates to reach desired count
  const questions = [];
  for (let i = 0; i < count; i++) {
    const template = levelTemplates[i % levelTemplates.length];
    questions.push({
      ...template,
      id: `${skill}_${level}_${i + 1}`,
      skill,
      level,
      type: 'mcq'
    });
  }
  
  return questions;
};

// Parse AI-generated text into structured questions
const parseGeneratedQuestions = (text, skill, level) => {
  try {
    // Simple parsing logic - in production, use more robust parsing
    const questions = [];
    const lines = text.split('\n').filter(line => line.trim());
    
    let currentQuestion = null;
    let optionIndex = 0;
    
    for (const line of lines) {
      if (line.includes('?')) {
        if (currentQuestion) {
          questions.push(currentQuestion);
        }
        currentQuestion = {
          question: line.trim(),
          options: [],
          correct_answer: 0,
          explanation: `This tests your knowledge of ${skill} at ${level} level.`,
          skill,
          level,
          type: 'mcq'
        };
        optionIndex = 0;
      } else if (currentQuestion && line.match(/^[A-D]\)/)) {
        currentQuestion.options.push(line.substring(2).trim());
        if (line.startsWith('A)')) {
          currentQuestion.correct_answer = optionIndex;
        }
        optionIndex++;
      }
    }
    
    if (currentQuestion) {
      questions.push(currentQuestion);
    }
    
    return questions;
  } catch (error) {
    console.error('Parsing error:', error);
    return [];
  }
};

// Get questions from cache or database
const getQuestions = async (skill, level, count = 10) => {
  try {
    const cacheKey = `questions:${skill}:${level}:${count}`;
    
    // Check Redis cache first
    const client = await getRedisClient();
    const cachedQuestions = await client.get(cacheKey);
    
    if (cachedQuestions) {
      return JSON.parse(cachedQuestions);
    }
    
    // Query DynamoDB for existing questions
    const result = await dynamodb.query({
      TableName: TABLE_NAME,
      IndexName: 'GSI1',
      KeyConditionExpression: 'GSI1PK = :skill AND begins_with(GSI1SK, :level)',
      ExpressionAttributeValues: {
        ':skill': `SKILL#${skill.toUpperCase()}`,
        ':level': `LEVEL#${level.toUpperCase()}`
      },
      Limit: count
    }).promise();
    
    let questions = result.Items || [];
    
    // If not enough questions in database, generate with AI
    if (questions.length < count) {
      const needed = count - questions.length;
      const aiQuestions = await generateQuestionsWithAI(skill, level, needed);
      
      // Store AI-generated questions in database for future use
      for (const question of aiQuestions) {
        const questionId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const item = {
          PK: `QUESTION#${questionId}`,
          SK: 'METADATA',
          GSI1PK: `SKILL#${skill.toUpperCase()}`,
          GSI1SK: `LEVEL#${level.toUpperCase()}#${questionId}`,
          ...question,
          id: questionId,
          createdAt: new Date().toISOString(),
          source: 'ai_generated'
        };
        
        await dynamodb.put({
          TableName: TABLE_NAME,
          Item: item
        }).promise();
        
        questions.push(item);
      }
    }
    
    // Shuffle questions for variety
    const shuffledQuestions = questions.sort(() => Math.random() - 0.5).slice(0, count);
    
    // Cache for 1 hour
    await client.setex(cacheKey, 3600, JSON.stringify(shuffledQuestions));
    
    return shuffledQuestions;
    
  } catch (error) {
    console.error('Error getting questions:', error);
    // Return fallback questions on error
    return generateFallbackQuestions(skill, level, count);
  }
};

// Get question statistics
const getQuestionStats = async () => {
  try {
    const cacheKey = 'question_stats';
    
    // Check cache first
    const client = await getRedisClient();
    const cachedStats = await client.get(cacheKey);
    
    if (cachedStats) {
      return JSON.parse(cachedStats);
    }
    
    // Query DynamoDB for stats
    const result = await dynamodb.scan({
      TableName: TABLE_NAME,
      FilterExpression: 'begins_with(PK, :prefix)',
      ExpressionAttributeValues: {
        ':prefix': 'QUESTION#'
      },
      Select: 'COUNT'
    }).promise();
    
    const stats = {
      totalQuestions: result.Count,
      lastUpdated: new Date().toISOString()
    };
    
    // Cache for 5 minutes
    await client.setex(cacheKey, 300, JSON.stringify(stats));
    
    return stats;
    
  } catch (error) {
    console.error('Error getting stats:', error);
    return { totalQuestions: 0, lastUpdated: new Date().toISOString() };
  }
};

// Main Lambda handler
exports.handler = async (event) => {
  try {
    const { httpMethod, path, body, queryStringParameters } = event;
    const parsedBody = body ? JSON.parse(body) : {};
    const params = queryStringParameters || {};
    
    // Handle CORS preflight
    if (httpMethod === 'OPTIONS') {
      return response(200, { message: 'CORS preflight' });
    }
    
    // Route: Generate questions
    if (httpMethod === 'POST' && path.includes('/generate')) {
      const { skill, level, count = 10 } = parsedBody;
      
      if (!skill || !level) {
        return response(400, { error: 'Missing skill or level' });
      }
      
      const questions = await getQuestions(skill, level, parseInt(count));
      return response(200, { questions, count: questions.length });
    }
    
    // Route: Get question statistics
    if (httpMethod === 'GET' && path.includes('/stats')) {
      const stats = await getQuestionStats();
      return response(200, stats);
    }
    
    // Route: Get questions by skill and level
    if (httpMethod === 'GET' && path.includes('/skill')) {
      const { skill, level, count = 10 } = params;
      
      if (!skill || !level) {
        return response(400, { error: 'Missing skill or level parameters' });
      }
      
      const questions = await getQuestions(skill, level, parseInt(count));
      return response(200, { questions, count: questions.length });
    }
    
    return response(404, { error: 'Route not found' });
    
  } catch (error) {
    console.error('Questions function error:', error);
    return response(500, { error: 'Internal server error' });
  }
};