---
inclusion: manual
---

# Technology Stack Guidelines

## Core AWS Infrastructure

### Compute Layer
- **AWS Lambda**: Serverless functions for API endpoints and business logic
- **Amazon API Gateway**: RESTful API management and routing
- **AWS Fargate**: Container orchestration for stateful services (if needed)

### Data Layer
- **Amazon DynamoDB**: Primary NoSQL database for high-performance, scalable data storage
- **Amazon Aurora Serverless**: Relational database for complex queries and ACID transactions
- **Amazon ElastiCache (Redis)**: Distributed caching and session management

### Additional AWS Services
- **Amazon CloudFront**: CDN for static asset delivery
- **Amazon S3**: Object storage for files, images, and static content
- **AWS Cognito**: User authentication and authorization
- **Amazon CloudWatch**: Monitoring, logging, and alerting
- **AWS X-Ray**: Distributed tracing and performance monitoring

## Technology Choices

### Database Strategy
- **DynamoDB**: Primary choice for high-traffic, simple queries
  - Single-table design patterns
  - Global Secondary Indexes (GSI) for query flexibility
  - Auto-scaling enabled
  - Point-in-time recovery enabled

- **Aurora Serverless**: For complex relational data
  - Auto-scaling compute and storage
  - Multi-AZ deployment for high availability
  - Read replicas for read-heavy workloads

### Caching Strategy
- **Redis (ElastiCache)**: 
  - Session storage (stateless requirement)
  - Query result caching
  - Rate limiting counters
  - Real-time data caching
  - Cluster mode enabled for high availability

### API Architecture
- **API Gateway**:
  - RESTful API design
  - Request/response transformation
  - Built-in throttling and rate limiting
  - API key management
  - CORS configuration
  - Request validation

### Lambda Best Practices
- **Function Design**:
  - Single responsibility principle
  - Stateless execution
  - Environment variables for configuration
  - Connection pooling for database access
  - Proper error handling and retries

- **Performance Optimization**:
  - Provisioned concurrency for critical functions
  - Memory allocation based on CPU requirements
  - Cold start minimization strategies
  - Async processing for non-critical operations

## Development Standards

### Infrastructure as Code
- **AWS CDK** or **Terraform** for infrastructure provisioning
- **AWS SAM** for serverless application deployment
- Version-controlled infrastructure definitions
- Environment-specific configurations

### Monitoring and Observability
- **CloudWatch Metrics**: Custom metrics for business KPIs
- **CloudWatch Logs**: Structured logging with correlation IDs
- **X-Ray Tracing**: End-to-end request tracing
- **CloudWatch Alarms**: Proactive alerting on thresholds

### Security Implementation
- **IAM Roles**: Least privilege access principles
- **VPC**: Network isolation and security groups
- **AWS Secrets Manager**: Secure credential storage
- **AWS WAF**: Web application firewall protection
- **Encryption**: At-rest and in-transit encryption enabled

## Scalability Patterns

### Auto-Scaling Configuration
- **Lambda**: Concurrent execution limits and reserved concurrency
- **DynamoDB**: On-demand billing with auto-scaling
- **ElastiCache**: Cluster auto-scaling based on CPU/memory
- **API Gateway**: Built-in scaling with throttling controls

### Performance Optimization
- **Connection Pooling**: Reuse database connections across Lambda invocations
- **Batch Processing**: Group operations to reduce API calls
- **Async Processing**: Use SQS/SNS for decoupled processing
- **Edge Caching**: CloudFront for global content delivery

## Cost Optimization
- **Reserved Capacity**: For predictable workloads
- **Spot Instances**: For batch processing workloads
- **S3 Intelligent Tiering**: Automatic cost optimization for storage
- **Lambda Provisioned Concurrency**: Only for critical, latency-sensitive functions