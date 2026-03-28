@echo off
REM AWS Serverless Deployment Script for Windows
REM Zero-cost deployment following AWS Free Tier constraints

echo 🚀 Starting AWS Serverless Deployment...

REM Check prerequisites
echo 📋 Checking prerequisites...

where aws >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ AWS CLI not found. Please install AWS CLI first.
    exit /b 1
)

where sam >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ AWS SAM CLI not found. Please install SAM CLI first.
    exit /b 1
)

aws sts get-caller-identity >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ AWS credentials not configured. Please run 'aws configure' first.
    exit /b 1
)

echo ✅ Prerequisites check passed

REM Set environment variables
echo 🔧 Setting up environment...

if not defined AWS_REGION set AWS_REGION=us-east-1
if not defined ENVIRONMENT set ENVIRONMENT=dev
if not defined PROJECT_NAME set PROJECT_NAME=skill-eval-platform

echo Region: %AWS_REGION%
echo Environment: %ENVIRONMENT%
echo Project: %PROJECT_NAME%

REM Install Lambda dependencies
echo 📦 Installing Lambda dependencies...

cd lambda\auth
if not exist package.json npm init -y
npm install aws-sdk jsonwebtoken bcryptjs redis axios --save
cd ..\..

cd lambda\questions
if not exist package.json npm init -y
npm install aws-sdk redis axios --save
cd ..\..

cd lambda\ai
if not exist package.json npm init -y
npm install aws-sdk redis axios --save
cd ..\..

echo ✅ Dependencies installed

REM Build and package
echo 🔨 Building and packaging...
sam build --template-file serverless-architecture.yml
echo ✅ Build completed

REM Deploy to AWS
echo 🚀 Deploying to AWS...
sam deploy --template-file serverless-architecture.yml --stack-name "%PROJECT_NAME%-%ENVIRONMENT%" --capabilities CAPABILITY_IAM --region %AWS_REGION% --parameter-overrides Environment=%ENVIRONMENT% ProjectName=%PROJECT_NAME% --no-confirm-changeset --no-fail-on-empty-changeset

echo ✅ Deployment completed

REM Get stack outputs
echo 📋 Getting stack outputs...

for /f "tokens=*" %%i in ('aws cloudformation describe-stacks --stack-name "%PROJECT_NAME%-%ENVIRONMENT%" --region %AWS_REGION% --query "Stacks[0].Outputs[?OutputKey==`ApiGatewayUrl`].OutputValue" --output text') do set API_URL=%%i

for /f "tokens=*" %%i in ('aws cloudformation describe-stacks --stack-name "%PROJECT_NAME%-%ENVIRONMENT%" --region %AWS_REGION% --query "Stacks[0].Outputs[?OutputKey==`DynamoDBTableName`].OutputValue" --output text') do set DYNAMODB_TABLE=%%i

for /f "tokens=*" %%i in ('aws cloudformation describe-stacks --stack-name "%PROJECT_NAME%-%ENVIRONMENT%" --region %AWS_REGION% --query "Stacks[0].Outputs[?OutputKey==`RedisEndpoint`].OutputValue" --output text') do set REDIS_ENDPOINT=%%i

echo 🌐 API Gateway URL: %API_URL%
echo 🗄️ DynamoDB Table: %DYNAMODB_TABLE%
echo 🔴 Redis Endpoint: %REDIS_ENDPOINT%

REM Save to environment file
(
echo # AWS Deployment Configuration
echo AWS_REGION=%AWS_REGION%
echo ENVIRONMENT=%ENVIRONMENT%
echo API_GATEWAY_URL=%API_URL%
echo DYNAMODB_TABLE=%DYNAMODB_TABLE%
echo REDIS_ENDPOINT=%REDIS_ENDPOINT%
echo.
echo # Lambda Environment Variables
echo NODE_ENV=%ENVIRONMENT%
echo JWT_SECRET=your-super-secret-jwt-key-change-in-production
echo CORS_ORIGIN=*
echo.
echo # AI Provider Keys ^(add your keys^)
echo OLLAMA_URL=http://localhost:11434
echo HUGGINGFACE_API_KEY=your-huggingface-key
echo GROQ_API_KEY=your-groq-key
) > .env.aws

echo ✅ Environment configuration saved to .env.aws

echo 🎉 Deployment completed successfully!
echo.
echo 📋 Next Steps:
echo 1. Update your frontend .env file with the API_GATEWAY_URL
echo 2. Configure AI provider API keys in Lambda environment variables
echo 3. Test the API endpoints using the provided URLs
echo 4. Monitor usage in CloudWatch to stay within free tier limits

pause