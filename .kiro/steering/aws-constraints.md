# AWS Free Tier Constraints - Zero Cost Budget

## Hard Constraints (Non-Negotiable)

**CRITICAL: These constraints MUST be enforced to stay within AWS Free Tier limits and maintain $0 monthly costs.**

### Lambda Function Constraints
- **Memory**: 128 MB maximum (lowest possible setting)
- **Timeout**: 30 seconds maximum
- **Concurrent Executions**: 100 maximum (well below 1,000 free limit)
- **Monthly Invocations**: Stay under 800,000 (buffer below 1M free limit)
- **Architecture**: x86_64 only (ARM may have different pricing)

### DynamoDB Constraints
- **Capacity Mode**: Provisioned (NOT On-Demand)
- **Read Capacity Units (RCU)**: 1 RCU per table maximum
- **Write Capacity Units (WCU)**: 1 WCU per table maximum
- **Storage**: Stay under 20 GB (buffer below 25 GB free limit)
- **Global Secondary Indexes**: Maximum 2 per table
- **Auto-Scaling**: DISABLED (to prevent unexpected scaling costs)

### API Gateway Constraints
- **Request Throttling**: 
  - Burst Limit: 10 requests/second
  - Rate Limit: 5 requests/second
- **Monthly Requests**: Stay under 800,000 (buffer below 1M free limit)
- **Caching**: DISABLED (caching incurs costs)
- **Custom Domain**: NOT allowed (costs money)

### CloudFront CDN Constraints
- **Data Transfer**: Stay under 800 GB/month (buffer below 1 TB free limit)
- **HTTP/HTTPS Requests**: Stay under 8M/month (buffer below 10M free limit)
- **Price Class**: Use "Use Only US, Canada and Europe" (cheapest option)
- **Custom SSL**: NOT allowed (costs $600/month)

### ElastiCache/Redis Constraints
- **Instance Type**: cache.t2.micro ONLY
- **Node Count**: 1 node maximum
- **Multi-AZ**: DISABLED (costs extra)
- **Backup**: DISABLED (costs extra)
- **Encryption**: DISABLED (may incur costs)

### SQS Constraints
- **Message Requests**: Stay under 800,000/month (buffer below 1M free limit)
- **FIFO Queues**: NOT allowed (costs more than standard queues)
- **Dead Letter Queues**: Allowed (counts toward free tier limit)

### CloudWatch Constraints
- **Custom Metrics**: Maximum 10 (free tier limit)
- **Log Storage**: Stay under 4 GB (buffer below 5 GB free limit)
- **API Requests**: Stay under 800,000/month
- **Alarms**: Maximum 10 (free tier limit)

### S3 Storage Constraints (if used)
- **Storage**: Stay under 4 GB (buffer below 5 GB free limit)
- **GET Requests**: Stay under 15,000/month (buffer below 20,000 free limit)
- **PUT Requests**: Stay under 1,500/month (buffer below 2,000 free limit)

## Cost Prevention Measures

### Automatic Throttling
- API Gateway throttling acts as financial guardrail
- System returns 503 errors instead of scaling beyond free tier
- Better to have temporary service degradation than unexpected bills

### Monitoring and Alerts
- Set up CloudWatch alarms at 80% of free tier limits
- Monitor Lambda invocations, DynamoDB usage, API Gateway requests
- Alert when approaching free tier thresholds

### Resource Tagging
- Tag all resources with: `Project: MultiTierServerless`, `Budget: FreeTier`
- Use AWS Cost Explorer to track spending (should remain $0.00)

## Forbidden Resources (Will Incur Costs)

### Absolutely NOT Allowed
- **RDS/Aurora**: Even the smallest instance costs ~$15/month
- **EC2 Instances**: Any instance type beyond t2.micro (which we don't need)
- **Elastic Load Balancer**: Costs ~$18/month minimum
- **NAT Gateway**: Costs ~$45/month minimum
- **VPC Endpoints**: Cost per hour and per GB
- **Route 53 Hosted Zones**: $0.50/month per zone
- **Certificate Manager**: Free for AWS resources, but avoid custom domains
- **ElastiCache beyond t2.micro**: Larger instances cost money
- **DynamoDB On-Demand**: Can lead to unexpected costs under load
- **Lambda Provisioned Concurrency**: Costs extra beyond free tier

### Development Practices
- **Local Development**: Use LocalStack or AWS SAM Local for testing
- **Resource Cleanup**: Always delete unused resources immediately
- **Environment Separation**: Use resource prefixes instead of separate accounts

## Implementation Guidelines

### CDK/SAM Template Constraints
```typescript
// Example Lambda configuration
const lambdaFunction = new lambda.Function(this, 'MyFunction', {
  runtime: lambda.Runtime.NODEJS_18_X,
  memorySize: 128, // MAXIMUM allowed
  timeout: cdk.Duration.seconds(30), // MAXIMUM allowed
  reservedConcurrentExecutions: 100, // MAXIMUM allowed
});

// Example DynamoDB configuration
const table = new dynamodb.Table(this, 'MyTable', {
  billingMode: dynamodb.BillingMode.PROVISIONED,
  readCapacity: 1, // MAXIMUM allowed
  writeCapacity: 1, // MAXIMUM allowed
  removalPolicy: cdk.RemovalPolicy.DESTROY, // For dev environments
});

// Example API Gateway throttling
const api = new apigateway.RestApi(this, 'MyApi', {
  throttle: {
    rateLimit: 5, // MAXIMUM allowed
    burstLimit: 10, // MAXIMUM allowed
  },
});
```

### Monitoring Implementation
```typescript
// CloudWatch alarm for Lambda invocations
new cloudwatch.Alarm(this, 'LambdaInvocationsAlarm', {
  metric: lambdaFunction.metricInvocations(),
  threshold: 800000, // 80% of 1M free tier limit
  evaluationPeriods: 1,
});

// CloudWatch alarm for DynamoDB consumed capacity
new cloudwatch.Alarm(this, 'DynamoDBReadAlarm', {
  metric: table.metricConsumedReadCapacityUnits(),
  threshold: 0.8, // 80% of 1 RCU
  evaluationPeriods: 1,
});
```

## Emergency Procedures

### If Approaching Free Tier Limits
1. **Immediate**: Reduce API Gateway throttling limits
2. **Short-term**: Implement request queuing/buffering
3. **Long-term**: Optimize code to reduce resource consumption

### If Costs Are Detected
1. **Stop all resources immediately**
2. **Review AWS Cost Explorer**
3. **Delete any resources outside free tier**
4. **Implement stricter monitoring**

## Success Metrics
- **Monthly AWS Bill**: $0.00 (anything above this is a failure)
- **Free Tier Usage**: Stay below 80% of all limits
- **System Availability**: Maintain functionality within constraints
- **Performance**: Acceptable response times despite resource limits

This steering file ensures that every infrastructure decision prioritizes staying within the AWS Free Tier while maintaining a functional, scalable serverless architecture.