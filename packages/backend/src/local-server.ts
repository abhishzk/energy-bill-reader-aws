import express, { Request, Response } from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for file uploads
const upload = multer({ 
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// In-memory storage for local development (replace with real database in production)
const billsStorage: any[] = [];

// Mock data generator for realistic bill extraction
const generateMockBillData = (_fileName: string) => {
  const suppliers = [
    'British Gas', 'EDF Energy', 'E.ON', 'Scottish Power', 'SSE', 'Octopus Energy'
  ];
  
  const randomSupplier = suppliers[Math.floor(Math.random() * suppliers.length)];
  const consumption = Math.floor(Math.random() * 500) + 200; // 200-700 kWh
  const unitRate = (Math.random() * 0.15 + 0.20).toFixed(4); // 20-35p per kWh
  const standingCharge = (Math.random() * 10 + 20).toFixed(2); // £20-30 per month
  const totalAmount = (consumption * parseFloat(unitRate) + parseFloat(standingCharge)).toFixed(2);

  return {
    confidence: Math.floor(Math.random() * 20) + 80, // 80-99% confidence
    supplierInfo: {
      name: randomSupplier,
      address: `${randomSupplier} House, Energy Street, London, EC1A 1AA`,
      phone: '0800 123 4567',
      email: `customer.service@${randomSupplier.toLowerCase().replace(/\s+/g, '')}.co.uk`,
      website: `www.${randomSupplier.toLowerCase().replace(/\s+/g, '')}.co.uk`
    },
    accountInfo: {
      accountNumber: `ACC${Math.floor(Math.random() * 1000000).toString().padStart(8, '0')}`,
      customerName: 'John Smith',
      serviceAddress: '123 Main Street, London, SW1A 1AA',
      mpanMprn: `${Math.floor(Math.random() * 10000000000000).toString().padStart(13, '0')}`
    },
    billingPeriod: {
      statementDate: new Date().toISOString().split('T')[0],
      billingPeriodStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      billingPeriodEnd: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      paymentTerms: '14 days from statement date'
    },
    usageData: {
      electricity: {
        consumption: consumption,
        unit: 'kWh',
        meterReadings: {
          previous: Math.floor(Math.random() * 10000),
          current: Math.floor(Math.random() * 10000) + consumption,
          readingDate: new Date().toISOString().split('T')[0]
        },
        peakUsage: Math.floor(consumption * 0.6),
        offPeakUsage: Math.floor(consumption * 0.4)
      }
    },
    tariffDetails: {
      tariffName: `${randomSupplier} Standard Variable`,
      unitRates: [
        {
          description: 'Electricity Unit Rate',
          rate: parseFloat(unitRate),
          unit: 'kWh'
        }
      ],
      standingCharges: [
        {
          description: 'Daily Standing Charge',
          amount: parseFloat(standingCharge),
          frequency: 'daily'
        }
      ]
    },
    financialInfo: {
      totalAmountDue: parseFloat(totalAmount),
      currency: 'GBP',
      chargesBreakdown: [
        {
          description: 'Electricity Charges',
          amount: (consumption * parseFloat(unitRate)).toFixed(2),
          quantity: consumption,
          rate: parseFloat(unitRate)
        },
        {
          description: 'Standing Charge',
          amount: standingCharge,
          quantity: 30,
          rate: parseFloat(standingCharge) / 30
        }
      ],
      previousBalance: (Math.random() * 50).toFixed(2),
      payments: (Math.random() * 100).toFixed(2),
      adjustments: (Math.random() * 10 - 5).toFixed(2)
    },
    technicalDetails: {
      meterType: 'Smart Meter',
      meterSerialNumber: `SM${Math.floor(Math.random() * 1000000).toString().padStart(8, '0')}`,
      supplyCapacity: '100A',
      voltageLevel: '230V'
    }
  };
};

// Routes

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    service: 'energy-bill-reader-local',
    mode: 'simulation'
  });
});

// Upload endpoint - POST for direct file upload (simplified for local dev)
app.post('/upload', upload.single('file') as any, async (req: any, res: any): Promise<void> => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILE',
          message: 'No file uploaded'
        }
      });
    }

    const billId = uuidv4();
    const timestamp = new Date().toISOString();

    // Simulate file processing
    console.log(`📄 Processing file: ${req.file.originalname} (${req.file.size} bytes)`);
    
    // Generate mock extracted data
    const extractedData = generateMockBillData(req.file.originalname);
    
    // Store in memory (simulate database)
    const billRecord = {
      billId,
      createdAt: timestamp,
      status: 'completed',
      originalFileName: req.file.originalname,
      fileSize: req.file.size,
      contentType: req.file.mimetype,
      supplierName: extractedData.supplierInfo.name,
      extractedData,
      confidence: extractedData.confidence,
      completedAt: timestamp
    };

    billsStorage.push(billRecord);

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    console.log(`✅ Bill processed successfully: ${billId} (${extractedData.confidence}% confidence)`);

    res.json({
      success: true,
      data: {
        billId,
        status: 'completed',
        extractedData
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Upload/Process error:', error);
    res.status(500).json({ 
      success: false,
      error: {
        code: 'PROCESSING_ERROR',
        message: 'Failed to process file'
      }
    });
  }
});

// Process endpoint - for compatibility with existing frontend
app.post('/process', upload.single('file') as any, async (req: any, res: any): Promise<void> => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        error: {
          code: 'NO_FILE',
          message: 'No file uploaded'
        }
      });
    }

    const billId = uuidv4();
    const timestamp = new Date().toISOString();

    // Simulate file processing
    console.log(`📄 Processing file: ${req.file.originalname} (${req.file.size} bytes)`);
    
    // Generate mock extracted data
    const extractedData = generateMockBillData(req.file.originalname);
    
    // Store in memory (simulate database)
    const billRecord = {
      billId,
      createdAt: timestamp,
      status: 'completed',
      originalFileName: req.file.originalname,
      fileSize: req.file.size,
      contentType: req.file.mimetype,
      supplierName: extractedData.supplierInfo.name,
      extractedData,
      confidence: extractedData.confidence,
      completedAt: timestamp
    };

    billsStorage.push(billRecord);

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    console.log(`✅ Bill processed successfully: ${billId} (${extractedData.confidence}% confidence)`);

    res.json({
      success: true,
      data: {
        billId,
        status: 'completed',
        extractedData
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Process error:', error);
    res.status(500).json({ 
      success: false,
      error: {
        code: 'PROCESSING_ERROR',
        message: 'Failed to process file'
      }
    });
  }
});

// Get bills endpoint
app.get('/bills', async (req: any, res: any): Promise<void> => {
  try {
    const { limit = '50', status, supplier } = req.query;
    
    let filteredBills = [...billsStorage];
    
    // Apply filters
    if (status) {
      filteredBills = filteredBills.filter((bill: any) => bill.status === status);
    }
    
    if (supplier) {
      filteredBills = filteredBills.filter((bill: any) => 
        bill.supplierName.toLowerCase().includes((supplier as string).toLowerCase())
      );
    }
    
    // Sort by creation date (newest first)
    filteredBills.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    // Apply limit
    const limitNum = parseInt(limit as string);
    filteredBills = filteredBills.slice(0, limitNum);
    
    // Calculate statistics
    const statusCounts = billsStorage.reduce((acc: any, bill: any) => {
      acc[bill.status] = (acc[bill.status] || 0) + 1;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        bills: filteredBills,
        totalCount: filteredBills.length,
        statusCounts
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Get bills error:', error);
    res.status(500).json({ 
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to retrieve bills'
      }
    });
  }
});

// Get single bill
app.get('/bills/:billId', async (req: any, res: any): Promise<void> => {
  try {
    const { billId } = req.params;
    const bill = billsStorage.find((b: any) => b.billId === billId);
    
    if (!bill) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'BILL_NOT_FOUND',
          message: 'Bill not found'
        }
      });
    }
    
    res.json({
      success: true,
      data: { bill },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Get bill error:', error);
    res.status(500).json({ 
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to retrieve bill'
      }
    });
  }
});

// Delete bill endpoint
app.delete('/bills/:billId', async (req: any, res: any): Promise<void> => {
  try {
    const { billId } = req.params;
    const billIndex = billsStorage.findIndex((b: any) => b.billId === billId);
    
    if (billIndex === -1) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'BILL_NOT_FOUND',
          message: 'Bill not found'
        }
      });
    }
    
    // Remove from storage
    billsStorage.splice(billIndex, 1);
    
    console.log(`🗑️  Bill deleted: ${billId}`);
    
    res.json({
      success: true,
      data: {
        message: 'Bill deleted successfully',
        billId
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Delete bill error:', error);
    res.status(500).json({ 
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to delete bill'
      }
    });
  }
});

// Error handling middleware
app.use((error: any, _req: any, res: any, _next: any) => {
  console.error('🚨 Server error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

// 404 handler
app.use('*', (_req: any, res: any) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Energy Bill Reader Local Backend Server`);
  console.log(`📍 Server running at: http://localhost:${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
  console.log(`📁 Upload endpoint: POST http://localhost:${PORT}/upload`);
  console.log(`⚡ Process endpoint: POST http://localhost:${PORT}/process`);
  console.log(`📊 Get bills: GET http://localhost:${PORT}/bills`);
  console.log(`🗑️  Delete bill: DELETE http://localhost:${PORT}/bills/:billId`);
  console.log(`\n💡 Set VITE_API_URL=http://localhost:${PORT} in your frontend .env.local`);
  console.log(`🎭 Mode: Local Simulation (realistic mock data)`);
  console.log(`📝 Bills stored in memory (will reset on server restart)`);
  console.log(`\n🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n🛑 SIGINT received, shutting down gracefully');
  process.exit(0);
});