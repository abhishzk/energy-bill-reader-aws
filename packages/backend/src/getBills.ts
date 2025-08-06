import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand, GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';

const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION || 'eu-west-1' });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  console.log('GetBills handler invoked:', JSON.stringify(event, null, 2));

  try {
    const { pathParameters, queryStringParameters } = event;
    const billId = pathParameters?.id;

    // If billId is provided, get specific bill
    if (billId) {
      return await getSingleBill(billId);
    }

    // Otherwise, list bills with optional filtering
    return await listBills(queryStringParameters);
  } catch (error) {
    console.error('Error in getBills handler:', error);

    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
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

async function getSingleBill(billId: string): Promise<APIGatewayProxyResult> {
  try {
    const result = await docClient.send(
      new GetCommand({
        TableName: process.env.BILLS_TABLE,
        Key: { billId },
      })
    );

    if (!result.Item) {
      return {
        statusCode: 404,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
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

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
      },
      body: JSON.stringify({
        success: true,
        data: {
          bill: result.Item,
        },
        timestamp: new Date().toISOString(),
      }),
    };
  } catch (error) {
    console.error('Error getting single bill:', error);
    throw error;
  }
}

async function listBills(queryParams: any): Promise<APIGatewayProxyResult> {
  try {
    const limit = queryParams?.limit ? parseInt(queryParams.limit) : 50;
    const status = queryParams?.status;
    const supplier = queryParams?.supplier;

    let command;
    let items: any[] = [];

    if (status) {
      // Query by status using GSI
      command = new QueryCommand({
        TableName: process.env.BILLS_TABLE,
        IndexName: 'StatusIndex',
        KeyConditionExpression: '#status = :status',
        ExpressionAttributeNames: {
          '#status': 'status',
        },
        ExpressionAttributeValues: {
          ':status': status,
        },
        Limit: limit,
        ScanIndexForward: false, // Most recent first
      });
    } else if (supplier) {
      // Query by supplier using GSI
      command = new QueryCommand({
        TableName: process.env.BILLS_TABLE,
        IndexName: 'SupplierIndex',
        KeyConditionExpression: 'supplierName = :supplier',
        ExpressionAttributeValues: {
          ':supplier': supplier,
        },
        Limit: limit,
        ScanIndexForward: false, // Most recent first
      });
    } else {
      // Scan all bills
      command = new ScanCommand({
        TableName: process.env.BILLS_TABLE,
        Limit: limit,
      });
    }

    const result = await docClient.send(command);
    items = result.Items || [];

    // Sort by createdAt descending if not already sorted
    if (!status && !supplier) {
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    // Calculate summary statistics
    const totalCount = items.length;
    const statusCounts = items.reduce((acc: any, item: any) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {});

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
      },
      body: JSON.stringify({
        success: true,
        data: {
          bills: items,
          totalCount,
          statusCounts,
          nextToken: result.LastEvaluatedKey,
        },
        timestamp: new Date().toISOString(),
      }),
    };
  } catch (error) {
    console.error('Error listing bills:', error);
    throw error;
  }
}