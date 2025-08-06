import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';

const s3Client = new S3Client({ region: process.env.AWS_REGION || 'eu-west-1' });
const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION || 'eu-west-1' });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

interface UploadRequest {
  fileName: string;
  fileSize: number;
  contentType: string;
}

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  console.log('Upload handler invoked:', JSON.stringify(event, null, 2));

  try {
    // Parse request body
    if (!event.body) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
        },
        body: JSON.stringify({
          success: false,
          error: {
            code: 'MISSING_BODY',
            message: 'Request body is required',
          },
          timestamp: new Date().toISOString(),
        }),
      };
    }

    const requestBody: UploadRequest = JSON.parse(event.body);
    const { fileName, fileSize, contentType } = requestBody;

    // Validate input
    if (!fileName || !fileSize || !contentType) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
        },
        body: JSON.stringify({
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'fileName, fileSize, and contentType are required',
          },
          timestamp: new Date().toISOString(),
        }),
      };
    }

    // Validate file size (10MB limit)
    const maxFileSize = 10 * 1024 * 1024; // 10MB
    if (fileSize > maxFileSize) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
        },
        body: JSON.stringify({
          success: false,
          error: {
            code: 'FILE_TOO_LARGE',
            message: 'File size exceeds 10MB limit',
          },
          timestamp: new Date().toISOString(),
        }),
      };
    }

    // Validate content type
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    if (!allowedTypes.includes(contentType)) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
        },
        body: JSON.stringify({
          success: false,
          error: {
            code: 'INVALID_FILE_TYPE',
            message: 'Only PDF, PNG, and JPEG files are allowed',
          },
          timestamp: new Date().toISOString(),
        }),
      };
    }

    // Generate unique identifiers
    const billId = uuidv4();
    const timestamp = new Date().toISOString();
    const s3Key = `bills/${billId}/${fileName}`;

    // Create presigned URL for S3 upload
    const putObjectCommand = new PutObjectCommand({
      Bucket: process.env.DOCUMENTS_BUCKET,
      Key: s3Key,
      ContentType: contentType,
      Metadata: {
        billId,
        originalFileName: fileName,
        uploadedAt: timestamp,
      },
    });

    const uploadUrl = await getSignedUrl(s3Client, putObjectCommand, {
      expiresIn: 300, // 5 minutes
    });

    // Create initial record in DynamoDB
    const billRecord = {
      billId,
      createdAt: timestamp,
      status: 'uploaded',
      originalFileName: fileName,
      s3Key,
      fileSize,
      contentType,
      supplierName: 'unknown', // Will be updated after processing
    };

    await docClient.send(
      new PutCommand({
        TableName: process.env.BILLS_TABLE,
        Item: billRecord,
      })
    );

    console.log('Upload URL generated successfully:', { billId, s3Key });

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
      },
      body: JSON.stringify({
        success: true,
        data: {
          uploadUrl,
          billId,
          s3Key,
        },
        timestamp: new Date().toISOString(),
      }),
    };
  } catch (error) {
    console.error('Error in upload handler:', error);

    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
      },
      body: JSON.stringify({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An internal error occurred',
        },
        timestamp: new Date().toISOString(),
      }),
    };
  }
};