# Energy Bill Reader - Deployment Guide

## 🚀 Backend Connected Successfully!

Your energy bill reader application now has a complete backend integration with AWS Lambda functions, Textract processing, and data extraction capabilities.

## 📋 What's Ready for Deployment

### ✅ **Complete Backend Implementation**
- **Upload Handler**: Generates presigned S3 URLs for secure file uploads
- **Process Handler**: Uses AWS Textract for OCR and data extraction
- **GetBills Handler**: Retrieves processed bills with filtering options
- **DeleteBill Handler**: Removes bills and associated S3 files
- **Data Parsing**: Extracts comprehensive energy bill information

### ✅ **Frontend Integration**
- **Real API Calls**: Frontend now connects to actual backend services
- **File Upload**: Direct S3 upload with progress tracking
- **Data Display**: Rich UI showing extracted bill information
- **Error Handling**: Proper error messages and status updates

## 🏗️ Deployment Steps

### Prerequisites
```bash
# Install AWS CLI and configure credentials
aws configure

# Install AWS CDK CLI globally
npm install -g aws-cdk

# Bootstrap CDK (one-time setup per AWS account/region)
cdk bootstrap
```

### 1. Build All Packages
```bash
# From project root
yarn build
```

### 2. Deploy Infrastructure
```bash
# Deploy to AWS
yarn workspace @energy-bill-reader/infrastructure deploy

# Or deploy with specific stage
STAGE=prod yarn workspace @energy-bill-reader/infrastructure deploy
```

### 3. Configure Frontend Environment
Create `.env.local` in `packages/frontend/`:
```env
VITE_API_URL=https://your-api-gateway-url.amazonaws.com/dev
```

### 4. Build and Deploy Frontend
```bash
# Build frontend for production
yarn workspace @energy-bill-reader/frontend build

# Deploy to S3 + CloudFront (optional)
# Or serve from any static hosting service
```

## 🔧 Environment Configuration

### Infrastructure Environment Variables
Create `packages/infrastructure/.env`:
```env
AWS_REGION=eu-west-1
STAGE=dev
CDK_DEFAULT_ACCOUNT=your-account-id
```

### AWS Permissions Required
Your AWS user/role needs permissions for:
- S3 (create buckets, upload/download objects)
- DynamoDB (create tables, read/write data)
- Lambda (create/update functions)
- API Gateway (create APIs)
- Textract (analyze documents)
- IAM (create roles and policies)
- CloudFormation (deploy stacks)

## 📊 Architecture Overview

```
Frontend (React) → API Gateway → Lambda Functions → AWS Services
                                      ↓
                              ┌─────────────────┐
                              │   S3 Bucket     │ ← File Storage
                              │   DynamoDB      │ ← Data Storage  
                              │   Textract      │ ← OCR Processing
                              └─────────────────┘
```

## 🔍 Testing the Deployment

### 1. Test File Upload
- Upload a PDF or image energy bill
- Verify file appears in S3 bucket
- Check DynamoDB for bill record

### 2. Test Processing
- Monitor Lambda logs in CloudWatch
- Verify Textract is called successfully
- Check extracted data in DynamoDB

### 3. Test Data Display
- Confirm extracted data appears in frontend
- Verify all bill information sections
- Test confidence scoring display

## 📈 Monitoring and Logs

### CloudWatch Logs
- `/aws/lambda/energy-bill-upload-{stage}`
- `/aws/lambda/energy-bill-process-{stage}`
- `/aws/lambda/energy-bill-get-{stage}`
- `/aws/lambda/energy-bill-delete-{stage}`

### Metrics to Monitor
- Lambda invocation count and errors
- API Gateway request count and latency
- S3 upload success rate
- Textract processing time
- DynamoDB read/write capacity

## 🛠️ Troubleshooting

### Common Issues

**1. CORS Errors**
- Ensure API Gateway CORS is configured
- Check frontend API_URL environment variable

**2. Lambda Timeout**
- Increase timeout for processing function
- Monitor CloudWatch logs for performance

**3. Textract Permissions**
- Verify Lambda execution role has Textract permissions
- Check S3 bucket permissions for Textract access

**4. DynamoDB Errors**
- Verify table exists and has correct schema
- Check Lambda role has DynamoDB permissions

### Debug Commands
```bash
# Check CDK diff before deployment
yarn workspace @energy-bill-reader/infrastructure diff

# View CloudFormation stack
aws cloudformation describe-stacks --stack-name EnergyBillReaderStack-dev

# Test Lambda function locally (if using SAM)
sam local invoke ProcessHandler --event test-event.json
```

## 🔒 Security Considerations

### Production Checklist
- [ ] Remove `autoDeleteObjects: true` from S3 bucket
- [ ] Change `removalPolicy` to `RETAIN` for production data
- [ ] Restrict CORS origins to your domain
- [ ] Enable API Gateway throttling
- [ ] Set up proper IAM roles with minimal permissions
- [ ] Enable CloudTrail for audit logging
- [ ] Configure VPC endpoints if needed
- [ ] Set up backup policies for DynamoDB

## 💰 Cost Optimization

### AWS Services Costs
- **Lambda**: Pay per request and execution time
- **S3**: Storage and request costs
- **DynamoDB**: On-demand billing for reads/writes
- **Textract**: Per page processed
- **API Gateway**: Per API call

### Cost Reduction Tips
- Use S3 lifecycle policies for old files
- Implement DynamoDB TTL for temporary data
- Monitor and optimize Lambda memory allocation
- Consider reserved capacity for high usage

Your energy bill reader is now ready for production deployment! 🎉