---
inclusion: manual
---

# Core System Design Architecture

## High-Traffic Production Architecture (500-10,000 Users)

This architecture is designed to handle high-traffic loads through cloud-native principles that ensure automatic scaling, fault tolerance, and optimal performance.

## 1. Stateless Compute Layer

### AWS Lambda Functions
- **Principle**: Every request is treated as a new interaction with no local session storage
- **Implementation**: 
  - JWT tokens for authentication state (stored in request headers)
  - No server-side session variables or in-memory state
  - Database queries for all persistent data retrieval
  - Environment variables for configuration only

```typescript
// Example: Stateless Lambda function
export const handler = async (event: APIGatewayEvent) => {
  // Extract JWT from headers (no session storage)
  const token = event.headers.Authorization;
  const userId = validateJWT(token); // Stateless validation
  
  // All data from database (no local cache)
  const userData = await dynamodb.get({ userId }).promise();
  
  return {
    statusCode: 200,
    body: JSON.stringify(userData)
  };
};
```

### Auto-Scaling Configuration
- **Concurrent Executions**: 1000 reserved, 10000 burst capacity
- **Memory Allocation**: 512MB-3008MB based on function complexity
- **Timeout**: 30 seconds max for API endpoints
- **Cold Start Optimization**: Provisioned concurrency for critical functions

## 2. Serverless Execution Strategy

### Lambda Function Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Gateway   │────│  Lambda Layer   │────│  Database Layer │
│                 │    │                 │    │                 │
│ • Rate Limiting │    │ • Auth Service  │    │ • DynamoDB      │
│ • Request Val.  │    │ • User Service  │    │ • Aurora        │
│ • CORS Config   │    │ • Quiz Service  │    │ • ElastiCache   │
│ • Throttling    │    │ • Admin Service │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Function Separation by Domain
- **Authentication Service**: `/auth/*` routes
- **User Management**: `/users/*` routes  
- **Quiz Engine**: `/quiz/*` routes
- **Admin Operations**: `/admin/*` routes
- **File Processing**: `/media/*` routes

## 3. Asynchronous Processing with Queues

### Amazon SQS Implementation
```
Heavy Tasks → SQS Queue → Lambda Worker → Database
```

### Queue-Based Operations
- **Email Notifications**: User registration, quiz completion
- **Report Generation**: Performance analytics, progress reports
- **Bulk Data Processing**: CSV imports, user data exports
- **Image/Video Processing**: Media optimization, thumbnail generation

```typescript
// Example: Async email processing
export const sendEmailHandler = async (event: SQSEvent) => {
  for (const record of event.Records) {
    const emailData = JSON.parse(record.body);
    
    // Process email asynchronously
    await ses.sendEmail({
      Source: 'noreply@skilleval.com',
      Destination: { ToAddresses: [emailData.recipient] },
      Message: emailData.message
    }).promise();
    
    // Update status in database
    await dynamodb.update({
      TableName: 'EmailQueue',
      Key: { id: emailData.id },
      UpdateExpression: 'SET #status = :status',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':status': 'sent' }
    }).promise();
  }
};
```

## 4. Database Scalability Strategy

### Primary: Amazon DynamoDB
- **Single-Table Design**: All entities in one table with GSIs
- **Partition Key Strategy**: User-based partitioning for even distribution
- **Auto-Scaling**: Read/Write capacity scales 0-40,000 units
- **Global Tables**: Multi-region replication for disaster recovery

```typescript
// DynamoDB Table Design
interface SkillEvalTable {
  PK: string;        // USER#123, QUIZ#456, QUESTION#789
  SK: string;        // PROFILE, PROGRESS#SKILL#React, ANSWER#123
  GSI1PK: string;    // SKILL#React, DIFFICULTY#Beginner
  GSI1SK: string;    // QUESTION#789, USER#123
  data: any;         // Entity-specific data
  ttl?: number;      // Auto-expiration for temporary data
}
```

### Secondary: Amazon Aurora Serverless
- **Complex Queries**: Analytics, reporting, admin dashboards
- **ACID Transactions**: Critical operations requiring consistency
- **Read Replicas**: Separate read traffic from write operations
- **Auto-Scaling**: 0.5-128 ACUs based on demand

### Connection Pooling Strategy
```typescript
// Reuse connections across Lambda invocations
let dbConnection: any;

export const handler = async (event: any) => {
  if (!dbConnection) {
    dbConnection = new RDSDataService({
      region: 'us-east-1',
      resourceArn: process.env.AURORA_ARN,
      secretArn: process.env.SECRET_ARN
    });
  }
  
  // Use existing connection
  const result = await dbConnection.executeStatement({
    sql: 'SELECT * FROM users WHERE id = :userId',
    parameters: [{ name: 'userId', value: { stringValue: userId } }]
  }).promise();
  
  return result;
};
```

## 5. Caching & CDN Strategy

### Amazon ElastiCache (Redis)
- **Session Storage**: JWT refresh tokens, user preferences
- **Query Caching**: Frequently accessed quiz questions, user progress
- **Rate Limiting**: API request counters per user/IP
- **Real-time Data**: Leaderboards, live quiz sessions

```typescript
// Redis Caching Pattern
const getQuizQuestions = async (skillId: string, level: string) => {
  const cacheKey = `quiz:${skillId}:${level}`;
  
  // Try cache first
  let questions = await redis.get(cacheKey);
  if (questions) {
    return JSON.parse(questions);
  }
  
  // Fallback to database
  questions = await dynamodb.query({
    TableName: 'SkillEval',
    IndexName: 'GSI1',
    KeyConditionExpression: 'GSI1PK = :skill AND begins_with(GSI1SK, :level)',
    ExpressionAttributeValues: {
      ':skill': `SKILL#${skillId}`,
      ':level': `LEVEL#${level}`
    }
  }).promise();
  
  // Cache for 1 hour
  await redis.setex(cacheKey, 3600, JSON.stringify(questions.Items));
  return questions.Items;
};
```

### Amazon CloudFront CDN
- **Static Assets**: Images, videos, CSS, JavaScript files
- **API Caching**: GET endpoints with 5-minute TTL
- **Global Distribution**: Edge locations for reduced latency
- **Compression**: Automatic gzip compression for 40-50% size reduction

## 6. Performance Optimization Patterns

### API Response Time Targets
- **Authentication**: < 100ms (cached JWT validation)
- **Quiz Loading**: < 200ms (cached questions)
- **Progress Updates**: < 150ms (DynamoDB single-item writes)
- **Dashboard Data**: < 300ms (Aurora read replicas)

### Database Query Optimization
```typescript
// Batch operations for efficiency
const batchUpdateProgress = async (updates: ProgressUpdate[]) => {
  const batches = chunk(updates, 25); // DynamoDB batch limit
  
  for (const batch of batches) {
    await dynamodb.batchWrite({
      RequestItems: {
        'SkillEval': batch.map(update => ({
          PutRequest: { Item: update }
        }))
      }
    }).promise();
  }
};
```

### Connection Limits & Pooling
- **DynamoDB**: 1000 concurrent connections per Lambda
- **Aurora**: 100 connections per instance (with pooling)
- **Redis**: 65,000 connections per cluster node
- **API Gateway**: 10,000 requests/second burst capacity

## 7. Monitoring & Health Checks

### CloudWatch Metrics
- **Custom Metrics**: Quiz completion rates, user engagement
- **Performance Metrics**: Lambda duration, DynamoDB throttling
- **Error Tracking**: 4xx/5xx response rates, failed authentications
- **Business KPIs**: Daily active users, skill progression rates

### Health Check Endpoints
```typescript
// Health check for each service
export const healthCheck = async () => {
  const checks = await Promise.allSettled([
    dynamodb.describeTable({ TableName: 'SkillEval' }).promise(),
    redis.ping(),
    aurora.describeDBClusters().promise()
  ]);
  
  return {
    statusCode: checks.every(c => c.status === 'fulfilled') ? 200 : 503,
    body: JSON.stringify({
      dynamodb: checks[0].status,
      redis: checks[1].status,
      aurora: checks[2].status,
      timestamp: new Date().toISOString()
    })
  };
};
```

## 8. Scalability Checkpoints

### 500 Users (Current Target)
- **Lambda**: 50 concurrent executions
- **DynamoDB**: 100 RCU, 50 WCU
- **Redis**: Single node (1.5GB memory)
- **Aurora**: 1 ACU minimum

### 2,000 Users (Growth Phase)
- **Lambda**: 200 concurrent executions
- **DynamoDB**: 500 RCU, 200 WCU
- **Redis**: 2-node cluster (6GB memory)
- **Aurora**: 2-8 ACUs auto-scaling

### 10,000 Users (Scale Target)
- **Lambda**: 1000 concurrent executions
- **DynamoDB**: 2000 RCU, 1000 WCU
- **Redis**: 3-node cluster (15GB memory)
- **Aurora**: 8-32 ACUs auto-scaling

This architecture ensures your system can handle the specified user load while maintaining sub-200ms response times and 99.9% uptime through cloud-native, stateless design principles.