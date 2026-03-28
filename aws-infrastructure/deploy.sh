#!/bin/bash

# AWS Serverless Deployment Script
# Zero-cost deployment following AWS Free Tier constraints

set -e

echo "🚀 Starting AWS Serverless Deployment..."

# Check prerequisites
check_prerequisites() {
    echo "📋 Checking prerequisites..."
    
    if ! command -v aws &> /dev/null; then
        echo "❌ AWS CLI not found. Please install AWS CLI first."
        exit 1
    fi
    
    if ! command -v sam &> /dev/null; then
        echo "❌ AWS SAM CLI not found. Please install SAM CLI first."
        exit 1
    fi
    
    if ! aws sts get-caller-identity &> /dev/null; then
        echo "❌ AWS credentials not configured. Please run 'aws configure' first."
        exit 1
    fi
    
    echo "✅ Prerequisites check passed"
}

# Set environment variables
set_environment() {
    echo "🔧 Setting up environment..."
    
    export AWS_REGION=${AWS_REGION:-us-east-1}
    export ENVIRONMENT=${ENVIRONMENT:-dev}
    export PROJECT_NAME=${PROJECT_NAME:-skill-eval-platform}
    
    echo "Region: $AWS_REGION"
    echo "Environment: $ENVIRONMENT"
    echo "Project: $PROJECT_NAME"
}

# Install Lambda dependencies
install_dependencies() {
    echo "📦 Installing Lambda dependencies..."
    
    # Auth function dependencies
    cd lambda/auth
    npm init -y
    npm install aws-sdk jsonwebtoken bcryptjs redis axios --save
    cd ../..
    
    # Questions function dependencies
    cd lambda/questions
    npm init -y
    npm install aws-sdk redis axios --save
    cd ../..
    
    # AI function dependencies
    cd lambda/ai
    npm init -y
    npm install aws-sdk redis axios --save
    cd ../..
    
    echo "✅ Dependencies installed"
}

# Build and package
build_package() {
    echo "🔨 Building and packaging..."
    
    sam build --template-file serverless-architecture.yml
    
    echo "✅ Build completed"
}

# Deploy to AWS
deploy_to_aws() {
    echo "🚀 Deploying to AWS..."
    
    sam deploy \
        --template-file serverless-architecture.yml \
        --stack-name "${PROJECT_NAME}-${ENVIRONMENT}" \
        --capabilities CAPABILITY_IAM \
        --region $AWS_REGION \
        --parameter-overrides \
            Environment=$ENVIRONMENT \
            ProjectName=$PROJECT_NAME \
        --no-confirm-changeset \
        --no-fail-on-empty-changeset
    
    echo "✅ Deployment completed"
}

# Get stack outputs
get_outputs() {
    echo "📋 Getting stack outputs..."
    
    API_URL=$(aws cloudformation describe-stacks \
        --stack-name "${PROJECT_NAME}-${ENVIRONMENT}" \
        --region $AWS_REGION \
        --query 'Stacks[0].Outputs[?OutputKey==`ApiGatewayUrl`].OutputValue' \
        --output text)
    
    DYNAMODB_TABLE=$(aws cloudformation describe-stacks \
        --stack-name "${PROJECT_NAME}-${ENVIRONMENT}" \
        --region $AWS_REGION \
        --query 'Stacks[0].Outputs[?OutputKey==`DynamoDBTableName`].OutputValue' \
        --output text)
    
    REDIS_ENDPOINT=$(aws cloudformation describe-stacks \
        --stack-name "${PROJECT_NAME}-${ENVIRONMENT}" \
        --region $AWS_REGION \
        --query 'Stacks[0].Outputs[?OutputKey==`RedisEndpoint`].OutputValue' \
        --output text)
    
    echo "🌐 API Gateway URL: $API_URL"
    echo "🗄️  DynamoDB Table: $DYNAMODB_TABLE"
    echo "🔴 Redis Endpoint: $REDIS_ENDPOINT"
    
    # Save to environment file
    cat > .env.aws << EOF
# AWS Deployment Configuration
AWS_REGION=$AWS_REGION
ENVIRONMENT=$ENVIRONMENT
API_GATEWAY_URL=$API_URL
DYNAMODB_TABLE=$DYNAMODB_TABLE
REDIS_ENDPOINT=$REDIS_ENDPOINT

# Lambda Environment Variables
NODE_ENV=$ENVIRONMENT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
CORS_ORIGIN=*

# AI Provider Keys (add your keys)
OLLAMA_URL=http://localhost:11434
HUGGINGFACE_API_KEY=your-huggingface-key
GROQ_API_KEY=your-groq-key
EOF
    
    echo "✅ Environment configuration saved to .env.aws"
}

# Setup monitoring
setup_monitoring() {
    echo "📊 Setting up monitoring..."
    
    # Create CloudWatch dashboard
    aws cloudwatch put-dashboard \
        --dashboard-name "${PROJECT_NAME}-${ENVIRONMENT}" \
        --dashboard-body '{
            "widgets": [
                {
                    "type": "metric",
                    "properties": {
                        "metrics": [
                            ["AWS/Lambda", "Invocations", "FunctionName", "'${PROJECT_NAME}'-'${ENVIRONMENT}'-AuthFunction"],
                            ["AWS/Lambda", "Errors", "FunctionName", "'${PROJECT_NAME}'-'${ENVIRONMENT}'-AuthFunction"],
                            ["AWS/Lambda", "Duration", "FunctionName", "'${PROJECT_NAME}'-'${ENVIRONMENT}'-AuthFunction"]
                        ],
                        "period": 300,
                        "stat": "Sum",
                        "region": "'$AWS_REGION'",
                        "title": "Lambda Metrics"
                    }
                },
                {
                    "type": "metric",
                    "properties": {
                        "metrics": [
                            ["AWS/DynamoDB", "ConsumedReadCapacityUnits", "TableName", "'$DYNAMODB_TABLE'"],
                            ["AWS/DynamoDB", "ConsumedWriteCapacityUnits", "TableName", "'$DYNAMODB_TABLE'"]
                        ],
                        "period": 300,
                        "stat": "Sum",
                        "region": "'$AWS_REGION'",
                        "title": "DynamoDB Capacity"
                    }
                }
            ]
        }' \
        --region $AWS_REGION
    
    echo "✅ CloudWatch dashboard created"
}

# Verify deployment
verify_deployment() {
    echo "🔍 Verifying deployment..."
    
    # Test API Gateway health endpoint
    if curl -f "$API_URL/health" > /dev/null 2>&1; then
        echo "✅ API Gateway is responding"
    else
        echo "⚠️  API Gateway health check failed"
    fi
    
    # Check DynamoDB table
    if aws dynamodb describe-table --table-name "$DYNAMODB_TABLE" --region $AWS_REGION > /dev/null 2>&1; then
        echo "✅ DynamoDB table is accessible"
    else
        echo "⚠️  DynamoDB table check failed"
    fi
    
    echo "✅ Deployment verification completed"
}

# Main deployment flow
main() {
    echo "🎯 AWS Serverless Deployment - Zero Cost Architecture"
    echo "=================================================="
    
    check_prerequisites
    set_environment
    install_dependencies
    build_package
    deploy_to_aws
    get_outputs
    setup_monitoring
    verify_deployment
    
    echo ""
    echo "🎉 Deployment completed successfully!"
    echo ""
    echo "📋 Next Steps:"
    echo "1. Update your frontend .env file with the API_GATEWAY_URL"
    echo "2. Configure AI provider API keys in Lambda environment variables"
    echo "3. Test the API endpoints using the provided URLs"
    echo "4. Monitor usage in CloudWatch to stay within free tier limits"
    echo ""
    echo "💰 Cost Monitoring:"
    echo "- All resources are configured for AWS Free Tier"
    echo "- Monitor usage in AWS Cost Explorer"
    echo "- Set up billing alerts for any unexpected charges"
    echo ""
    echo "🔗 Useful Links:"
    echo "- API Gateway: $API_URL"
    echo "- CloudWatch Dashboard: https://console.aws.amazon.com/cloudwatch/home?region=$AWS_REGION#dashboards:name=${PROJECT_NAME}-${ENVIRONMENT}"
    echo "- DynamoDB Console: https://console.aws.amazon.com/dynamodb/home?region=$AWS_REGION#tables:selected=$DYNAMODB_TABLE"
}

# Run main function
main "$@"