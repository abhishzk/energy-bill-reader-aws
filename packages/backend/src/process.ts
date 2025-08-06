import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { TextractClient, AnalyzeDocumentCommand, AnalyzeExpenseCommand } from '@aws-sdk/client-textract';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand, GetCommand } from '@aws-sdk/lib-dynamodb';

const textractClient = new TextractClient({ region: process.env.AWS_REGION || 'eu-west-1' });
const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION || 'eu-west-1' });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

interface ProcessRequest {
  billId: string;
  s3Key: string;
}

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  console.log('Process handler invoked:', JSON.stringify(event, null, 2));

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

    const requestBody: ProcessRequest = JSON.parse(event.body);
    const { billId, s3Key } = requestBody;

    // Validate input
    if (!billId || !s3Key) {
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
            message: 'billId and s3Key are required',
          },
          timestamp: new Date().toISOString(),
        }),
      };
    }

    // Update status to processing
    await docClient.send(
      new UpdateCommand({
        TableName: process.env.BILLS_TABLE,
        Key: { billId, createdAt: await getBillCreatedAt(billId) },
        UpdateExpression: 'SET #status = :status, processedAt = :processedAt',
        ExpressionAttributeNames: {
          '#status': 'status',
        },
        ExpressionAttributeValues: {
          ':status': 'processing',
          ':processedAt': new Date().toISOString(),
        },
      })
    );

    // Analyze document with Textract
    const documentLocation = {
      S3Object: {
        Bucket: process.env.DOCUMENTS_BUCKET,
        Name: s3Key,
      },
    };

    // Use AnalyzeExpense for better extraction of bill data
    const expenseCommand = new AnalyzeExpenseCommand({
      Document: documentLocation,
    });

    const expenseResult = await textractClient.send(expenseCommand);

    // Also use AnalyzeDocument for additional text extraction
    const documentCommand = new AnalyzeDocumentCommand({
      Document: documentLocation,
      FeatureTypes: ['TABLES', 'FORMS'],
    });

    const documentResult = await textractClient.send(documentCommand);

    // Extract and parse the data
    const extractedData = await parseTextractResults(expenseResult, documentResult);

    // Update DynamoDB with extracted data
    await docClient.send(
      new UpdateCommand({
        TableName: process.env.BILLS_TABLE,
        Key: { billId, createdAt: await getBillCreatedAt(billId) },
        UpdateExpression: `
          SET #status = :status, 
              extractedData = :extractedData,
              supplierName = :supplierName,
              confidence = :confidence,
              completedAt = :completedAt
        `,
        ExpressionAttributeNames: {
          '#status': 'status',
        },
        ExpressionAttributeValues: {
          ':status': 'completed',
          ':extractedData': extractedData,
          ':supplierName': extractedData.supplierInfo?.name || 'Unknown',
          ':confidence': extractedData.confidence || 0,
          ':completedAt': new Date().toISOString(),
        },
      })
    );

    console.log('Document processed successfully:', { billId, confidence: extractedData.confidence });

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
          billId,
          status: 'completed',
          extractedData,
        },
        timestamp: new Date().toISOString(),
      }),
    };
  } catch (error) {
    console.error('Error in process handler:', error);

    // Update status to failed if we have billId
    try {
      const requestBody = JSON.parse(event.body || '{}');
      if (requestBody.billId) {
        await docClient.send(
          new UpdateCommand({
            TableName: process.env.BILLS_TABLE,
            Key: { billId: requestBody.billId, createdAt: await getBillCreatedAt(requestBody.billId) },
            UpdateExpression: 'SET #status = :status, errorMessage = :error',
            ExpressionAttributeNames: {
              '#status': 'status',
            },
            ExpressionAttributeValues: {
              ':status': 'failed',
              ':error': error instanceof Error ? error.message : 'Unknown error',
            },
          })
        );
      }
    } catch (updateError) {
      console.error('Error updating failed status:', updateError);
    }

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
          code: 'PROCESSING_ERROR',
          message: 'Failed to process document',
        },
        timestamp: new Date().toISOString(),
      }),
    };
  }
};

async function getBillCreatedAt(billId: string): Promise<string> {
  const result = await docClient.send(
    new GetCommand({
      TableName: process.env.BILLS_TABLE,
      Key: { billId },
    })
  );
  return result.Item?.createdAt || new Date().toISOString();
}

async function parseTextractResults(expenseResult: any, documentResult: any): Promise<any> {
  const extractedData: any = {
    confidence: 0,
    supplierInfo: {},
    accountInfo: {},
    billingPeriod: {},
    usageData: {},
    tariffDetails: {},
    financialInfo: {},
    technicalDetails: {},
  };

  let totalConfidence = 0;
  let confidenceCount = 0;

  // Parse expense analysis results
  if (expenseResult.ExpenseDocuments && expenseResult.ExpenseDocuments.length > 0) {
    const expenseDoc = expenseResult.ExpenseDocuments[0];
    
    // Extract summary fields
    if (expenseDoc.SummaryFields) {
      for (const field of expenseDoc.SummaryFields) {
        const type = field.Type?.Text?.toLowerCase() || '';
        const value = field.ValueDetection?.Text || '';
        const confidence = field.ValueDetection?.Confidence || 0;

        if (confidence > 0) {
          totalConfidence += confidence;
          confidenceCount++;
        }

        // Map common fields
        if (type.includes('vendor') || type.includes('supplier')) {
          extractedData.supplierInfo.name = value;
        } else if (type.includes('total') || type.includes('amount')) {
          extractedData.financialInfo.totalAmountDue = parseFloat(value.replace(/[^\d.-]/g, '')) || 0;
        } else if (type.includes('date')) {
          extractedData.billingPeriod.statementDate = value;
        }
      }
    }

    // Extract line items
    if (expenseDoc.LineItemGroups) {
      const charges: any[] = [];
      for (const group of expenseDoc.LineItemGroups) {
        if (group.LineItems) {
          for (const item of group.LineItems) {
            const charge: any = {};
            if (item.LineItemExpenseFields) {
              for (const field of item.LineItemExpenseFields) {
                const type = field.Type?.Text?.toLowerCase() || '';
                const value = field.ValueDetection?.Text || '';
                
                if (type.includes('item') || type.includes('description')) {
                  charge.description = value;
                } else if (type.includes('price') || type.includes('amount')) {
                  charge.amount = parseFloat(value.replace(/[^\d.-]/g, '')) || 0;
                }
              }
            }
            if (charge.description || charge.amount) {
              charges.push(charge);
            }
          }
        }
      }
      extractedData.financialInfo.chargesBreakdown = charges;
    }
  }

  // Parse document analysis results for additional data
  if (documentResult.Blocks) {
    const textBlocks = documentResult.Blocks.filter((block: any) => block.BlockType === 'LINE');
    const extractedText = textBlocks.map((block: any) => block.Text).join('\n');
    
    // Extract additional information using pattern matching
    extractAdditionalInfo(extractedText, extractedData);
  }

  // Calculate average confidence
  extractedData.confidence = confidenceCount > 0 ? totalConfidence / confidenceCount : 0;

  return extractedData;
}

function extractAdditionalInfo(text: string, extractedData: any) {
  const lines = text.split('\n');
  
  for (const line of lines) {
    const lowerLine = line.toLowerCase();
    
    // Extract account number
    const accountMatch = line.match(/account\s*(?:number|no\.?)\s*:?\s*([A-Z0-9]+)/i);
    if (accountMatch) {
      extractedData.accountInfo.accountNumber = accountMatch[1];
    }
    
    // Extract MPAN/MPRN
    const mpanMatch = line.match(/(?:mpan|mprn)\s*:?\s*([0-9\s]+)/i);
    if (mpanMatch) {
      extractedData.accountInfo.mpanMprn = mpanMatch[1].replace(/\s/g, '');
    }
    
    // Extract usage data
    const usageMatch = line.match(/(\d+(?:\.\d+)?)\s*kwh/i);
    if (usageMatch) {
      extractedData.usageData.electricity = {
        consumption: parseFloat(usageMatch[1]),
        unit: 'kWh',
      };
    }
    
    // Extract tariff information
    if (lowerLine.includes('tariff') || lowerLine.includes('rate')) {
      const rateMatch = line.match(/(\d+(?:\.\d+)?)\s*p(?:ence)?/i);
      if (rateMatch) {
        if (!extractedData.tariffDetails.unitRates) {
          extractedData.tariffDetails.unitRates = [];
        }
        extractedData.tariffDetails.unitRates.push({
          description: line.trim(),
          rate: parseFloat(rateMatch[1]) / 100, // Convert pence to pounds
          unit: 'kWh',
        });
      }
    }
  }
}