import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, DeleteCommand, GetCommand } from '@aws-sdk/lib-dynamodb';

const s3Client = new S3Client({ region: process.env.AWS_REGION || 'eu-west-1' });
const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION || 'eu-west-1' });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  console.log('DeleteBill handler invoked:', JSON.stringify(event, null, 2));

  try {
    const { pathParameters } = event;
    const billId = pathParameters?.id;

    if (!billId) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'DELETE, OPTIONS',
        },
        body: JSON.stringify({
          success: false,
          error: {
            code: 'MISSING_BILL_ID',
            message: 'Bill ID is required',
          },
          timestamp: new Date().toISOString(),
        }),
      };
    }

    // Get the bill record first to get the S3 key
    const getBillResult = await docClient.send(
      new GetCommand({
        TableName: process.env.BILLS_TABLE,
        Key: { billId },
      })
    );

    if (!getBillResult.Item) {
      return {
        statusCode: 404,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'DELETE, OPTIONS',
        },
        body: JSON.stringify({
          success: false,
          error: {
            code: 'BILL_NOT_FOUND',
            message: 'Bill not found',
          },
          timestamp: new Date().toISOString(),
        }),
      };
    }

    const bill = getBillResult.Item;
    const s3Key = bill.s3Key;
    const createdAt = bill.createdAt;

    // Delete the file from S3
    if (s3Key) {
      try {
        await s3Client.send(
          new DeleteObjectCommand({
            Bucket: process.env.DOCUMENTS_BUCKET,
            Key: s3Key,
          })
        );
        console.log('File deleted from S3:', s3Key);
      } catch (s3Error) {
        console.error('Error deleting file from S3:', s3Error);
        // Continue with DynamoDB deletion even if S3 deletion fails
      }
    }

    // Delete the record from DynamoDB
    await docClient.send(
      new DeleteCommand({
        TableName: process.env.BILLS_TABLE,
        Key: { billId, createdAt },
      })
    );

    console.log('Bill deleted successfully:', billId);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'DELETE, OPTIONS',
      },
      body: JSON.stringify({
        success: true,
        data: {
          message: 'Bill deleted successfully',
          billId,
        },
        timestamp: new Date().toISOString(),
      }),
    };
  } catch (error) {
    console.error('Error in deleteBill handler:', error);

    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'DELETE, OPTIONS',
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