# AWS Serverless Architecture - Zero Cost Deployment

This directory contains the complete AWS serverless infrastructure for the Skill Evaluation Platform, designed to operate within AWS Free Tier limits at zero cost.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   CloudFront    │────│   API Gateway   │────│     Lambda      │
│   (CDN/Cache)   │    │  (Rate Limited) │    │   (128MB/30s)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                       ┌─────────────────┐    ┌─────────────────┐
                       │   ElastiCache   │────│    DynamoDB     │
                       │  (Redis t2.micro)│    │  (1 RCU/WCU)   │
                       └─────────────────┘    └─────────────────┘
```

## 💰 Cost Optimization Features

### AWS Free Tier Compliance
- **Lambda**: 128MB memory, 30s timeout, 100 concurrent executions
- **DynamoDB**: 1 RCU/WCU provisioned capacity
- **ElastiCache**: Single t2.micro Redis node
- **API Gateway**: 5 req/sec rate limit, 10 burst limit
- **CloudWatch**: 10 custom metrics, 5GB log storage

### Automatic Cost Controls
- Rate limiting prevents unexpected scaling
- Reserved concurrency caps Lambda executions
- Provisioned capacity prevents DynamoDB auto-scaling
- CloudWatch alarms monitor free tier usage

## 🚀 Quick Deployment

### Prerequisites
```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Install SAM CLI
pip install aws-sam-cli

# Configure AWS credentials
aws configure
```

### Deploy Infrastructure
```bash
# Make deployment script executable
chmod +x deploy.sh

# Deploy to AWS
./deploy.sh
```

### Environment Variables
After deployment, update your frontend `.env` file:
```env
VITE_AWS_API_URL=https://your-api-gateway-url.execute-api.us-east-1.amazonaws.com/dev
```

## 🔧 Lambda Functions

### 1. Authentication Function (`lambda/auth/`)
- **Memory**: 128MB
- **Timeout**: 30s
- **Features**: JWT auth, bcrypt hashing, Redis sessions
- **Endpoints**: `/auth/login`, `/auth/register`, `/auth/verify`

### 2. Questions Function (`lambda/questions/`)
- **Memory**: 128MB
- **Timeout**: 30s
- **Features**: AI question generation, caching, fallback templates
- **Endpoints**: `/questions/generate`, `/questions/skill`, `/questions/stats`

### 3. AI Function (`lambda/ai/`)
- **Memory**: 256MB (higher for AI processing)
- **Timeout**: 30s
- **Features**: Multi-provider AI, code evaluation, chat assistance
- **Endpoints**: `/ai/chat`, `/ai/evaluate-code`, `/ai/recommendations`

## 🗄️ Database Design

### DynamoDB Single-Table Design
```
PK                    SK                    GSI1PK              GSI1SK
USER#email           PROFILE               USER#userId         PROFILE
USER#email           PROGRESS#skill        SKILL#JavaScript    USER#userId
QUESTION#id          METADATA              SKILL#React         LEVEL#Beginner#id
CHAT#userId          timestamp             -                   -
```

### Redis Cache Structure
```
session:userId          -> User session data (24h TTL)
questions:skill:level   -> Cached questions (1h TTL)
rate_limit:action:user  -> Rate limiting counters (15min TTL)
chat_history:userId     -> Conversation history (24h TTL)
```

## 🤖 AI Integration

### Free AI Providers
1. **Ollama** (Local deployment)
   - Models: llama2:7b, codellama:7b
   - Cost: $0 (self-hosted)

2. **Hugging Face** (Free tier)
   - Models: DialoGPT, CodeGen
   - Limit: 1000 requests/month

3. **Groq** (Free tier)
   - Model: llama3-8b-8192
   - Limit: 14,400 requests/day

### Fallback Strategy
- Automatic provider rotation on failure
- Template-based fallback for questions
- Graceful degradation for AI features

## 📊 Monitoring & Alerts

### CloudWatch Alarms
- Lambda invocations approaching 800K/month (80% of free tier)
- DynamoDB capacity utilization > 80%
- API Gateway requests approaching 800K/month
- ElastiCache memory utilization > 80%

### Cost Monitoring
```bash
# Check current costs
aws ce get-cost-and-usage \
  --time-period Start=2024-01-01,End=2024-01-31 \
  --granularity MONTHLY \
  --metrics BlendedCost

# Set up billing alerts
aws budgets create-budget \
  --account-id YOUR_ACCOUNT_ID \
  --budget file://budget.json
```

## 🔒 Security Features

### Authentication
- JWT tokens with 24h expiration
- bcrypt password hashing (10 rounds)
- Redis session management
- Rate limiting (10 auth attempts per 15 minutes)

### API Security
- CORS configuration
- Request validation
- Rate limiting per user and globally
- Input sanitization

### Infrastructure Security
- VPC with private subnets
- Security groups with minimal access
- IAM roles with least privilege
- Encryption at rest and in transit

## 🚦 Rate Limiting

### API Gateway Throttling
- Rate Limit: 5 requests/second
- Burst Limit: 10 requests
- Prevents unexpected scaling costs

### Application-Level Limits
- Auth: 10 attempts per 15 minutes
- AI Chat: 20 requests per hour
- Code Evaluation: 20 requests per hour
- Question Generation: 50 requests per hour

## 📈 Scaling Strategy

### Current Capacity (Free Tier)
- **Users**: 500-1000 concurrent
- **Requests**: 432,000 per day (5 req/sec)
- **Questions**: 10,000+ cached
- **AI Requests**: 20 per user per hour

### Scaling Checkpoints
1. **500 Users**: Current free tier configuration
2. **2,000 Users**: Increase DynamoDB capacity to 5 RCU/WCU
3. **10,000 Users**: Add Aurora Serverless, increase Lambda memory

## 🛠️ Development Workflow

### Local Development
```bash
# Start local services
docker-compose up -d  # Redis, DynamoDB Local

# Run SAM local
sam local start-api --port 3001

# Test endpoints
curl http://localhost:3001/auth/health
```

### Testing
```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# Load testing
artillery run load-test.yml
```

### Deployment Pipeline
1. **Development**: Local testing with SAM
2. **Staging**: Deploy to staging stack
3. **Production**: Deploy with blue-green strategy

## 📋 Maintenance Tasks

### Daily
- Monitor CloudWatch alarms
- Check free tier usage
- Review error logs

### Weekly
- Analyze performance metrics
- Update AI provider keys if needed
- Review security logs

### Monthly
- Cost analysis and optimization
- Update dependencies
- Security audit

## 🆘 Troubleshooting

### Common Issues

1. **Lambda Timeout**
   - Increase timeout (max 30s for free tier)
   - Optimize code performance
   - Use async processing for heavy tasks

2. **DynamoDB Throttling**
   - Check capacity utilization
   - Optimize query patterns
   - Use exponential backoff

3. **Redis Connection Issues**
   - Check security group rules
   - Verify VPC configuration
   - Monitor connection pool

4. **AI Provider Failures**
   - Check API keys and quotas
   - Verify fallback strategy
   - Monitor rate limits

### Debug Commands
```bash
# Check Lambda logs
aws logs tail /aws/lambda/skill-eval-platform-dev-AuthFunction --follow

# Monitor DynamoDB metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/DynamoDB \
  --metric-name ConsumedReadCapacityUnits \
  --dimensions Name=TableName,Value=skill-eval-platform-dev

# Test API endpoints
curl -X POST https://your-api-url/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

## 📚 Additional Resources

- [AWS Free Tier Documentation](https://aws.amazon.com/free/)
- [AWS SAM Developer Guide](https://docs.aws.amazon.com/serverless-application-model/)
- [DynamoDB Best Practices](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html)
- [Lambda Performance Optimization](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Test locally with SAM
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**⚠️ Important**: This architecture is optimized for AWS Free Tier. Monitor your usage regularly to avoid unexpected charges. Set up billing alerts and review costs monthly.