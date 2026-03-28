// AWS Lambda Function for Authentication
// Optimized for 128MB memory and 30s timeout
const AWS = require('aws-sdk');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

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

// DynamoDB connection reuse
const TABLE_NAME = process.env.DYNAMODB_TABLE;

// JWT configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = '24h';

// Rate limiting using Redis
const rateLimiter = async (userId, action = 'auth') => {
  const client = await getRedisClient();
  const key = `rate_limit:${action}:${userId}`;
  const current = await client.incr(key);
  
  if (current === 1) {
    await client.expire(key, 900); // 15 minutes
  }
  
  // Allow 10 auth attempts per 15 minutes
  if (current > 10) {
    throw new Error('Rate limit exceeded');
  }
  
  return current;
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

// User registration
const register = async (email, password, displayName) => {
  try {
    // Check rate limiting
    await rateLimiter(email, 'register');
    
    // Check if user exists
    const existingUser = await dynamodb.get({
      TableName: TABLE_NAME,
      Key: {
        PK: `USER#${email}`,
        SK: 'PROFILE'
      }
    }).promise();
    
    if (existingUser.Item) {
      throw new Error('User already exists');
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const user = {
      PK: `USER#${email}`,
      SK: 'PROFILE',
      GSI1PK: `USER#${userId}`,
      GSI1SK: 'PROFILE',
      userId,
      email,
      displayName,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      isActive: true,
      profileComplete: false
    };
    
    await dynamodb.put({
      TableName: TABLE_NAME,
      Item: user
    }).promise();
    
    // Generate JWT
    const token = jwt.sign(
      { userId, email, displayName },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    
    // Cache user session in Redis
    const client = await getRedisClient();
    await client.setex(`session:${userId}`, 86400, JSON.stringify({
      userId, email, displayName, isActive: true
    }));
    
    return {
      user: { userId, email, displayName, profileComplete: false },
      token
    };
    
  } catch (error) {
    throw error;
  }
};

// User login
const login = async (email, password) => {
  try {
    // Check rate limiting
    await rateLimiter(email, 'login');
    
    // Get user from DynamoDB
    const result = await dynamodb.get({
      TableName: TABLE_NAME,
      Key: {
        PK: `USER#${email}`,
        SK: 'PROFILE'
      }
    }).promise();
    
    if (!result.Item) {
      throw new Error('Invalid credentials');
    }
    
    const user = result.Item;
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }
    
    if (!user.isActive) {
      throw new Error('Account is deactivated');
    }
    
    // Generate JWT
    const token = jwt.sign(
      { userId: user.userId, email: user.email, displayName: user.displayName },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    
    // Cache user session in Redis
    const client = await getRedisClient();
    await client.setex(`session:${user.userId}`, 86400, JSON.stringify({
      userId: user.userId,
      email: user.email,
      displayName: user.displayName,
      isActive: user.isActive,
      profileComplete: user.profileComplete
    }));
    
    return {
      user: {
        userId: user.userId,
        email: user.email,
        displayName: user.displayName,
        profileComplete: user.profileComplete
      },
      token
    };
    
  } catch (error) {
    throw error;
  }
};

// Token verification
const verifyToken = async (token) => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Check Redis cache first
    const client = await getRedisClient();
    const cachedUser = await client.get(`session:${decoded.userId}`);
    
    if (cachedUser) {
      return JSON.parse(cachedUser);
    }
    
    // Fallback to DynamoDB
    const result = await dynamodb.get({
      TableName: TABLE_NAME,
      Key: {
        PK: `USER#${decoded.email}`,
        SK: 'PROFILE'
      }
    }).promise();
    
    if (!result.Item || !result.Item.isActive) {
      throw new Error('Invalid token');
    }
    
    return {
      userId: result.Item.userId,
      email: result.Item.email,
      displayName: result.Item.displayName,
      isActive: result.Item.isActive,
      profileComplete: result.Item.profileComplete
    };
    
  } catch (error) {
    throw new Error('Invalid token');
  }
};

// Main Lambda handler
exports.handler = async (event) => {
  try {
    const { httpMethod, path, body, headers } = event;
    const parsedBody = body ? JSON.parse(body) : {};
    
    // Handle CORS preflight
    if (httpMethod === 'OPTIONS') {
      return response(200, { message: 'CORS preflight' });
    }
    
    // Route handling
    if (httpMethod === 'POST' && path.includes('/register')) {
      const { email, password, displayName } = parsedBody;
      
      if (!email || !password || !displayName) {
        return response(400, { error: 'Missing required fields' });
      }
      
      const result = await register(email, password, displayName);
      return response(201, result);
    }
    
    if (httpMethod === 'POST' && path.includes('/login')) {
      const { email, password } = parsedBody;
      
      if (!email || !password) {
        return response(400, { error: 'Missing email or password' });
      }
      
      const result = await login(email, password);
      return response(200, result);
    }
    
    if (httpMethod === 'GET' && path.includes('/verify')) {
      const token = headers.Authorization?.replace('Bearer ', '');
      
      if (!token) {
        return response(401, { error: 'No token provided' });
      }
      
      const user = await verifyToken(token);
      return response(200, { user });
    }
    
    if (httpMethod === 'POST' && path.includes('/logout')) {
      const token = headers.Authorization?.replace('Bearer ', '');
      
      if (token) {
        try {
          const decoded = jwt.verify(token, JWT_SECRET);
          const client = await getRedisClient();
          await client.del(`session:${decoded.userId}`);
        } catch (error) {
          // Token might be invalid, but logout should still succeed
        }
      }
      
      return response(200, { message: 'Logged out successfully' });
    }
    
    return response(404, { error: 'Route not found' });
    
  } catch (error) {
    console.error('Auth function error:', error);
    
    if (error.message === 'Rate limit exceeded') {
      return response(429, { error: 'Too many requests. Please try again later.' });
    }
    
    if (error.message === 'User already exists') {
      return response(409, { error: 'User already exists' });
    }
    
    if (error.message === 'Invalid credentials') {
      return response(401, { error: 'Invalid email or password' });
    }
    
    if (error.message === 'Account is deactivated') {
      return response(403, { error: 'Account is deactivated' });
    }
    
    return response(500, { error: 'Internal server error' });
  }
};