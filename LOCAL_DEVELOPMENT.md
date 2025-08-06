# 🚀 Local Development Guide

## Running the Backend Locally

Your energy bill reader now has a **complete local development backend** that simulates the AWS services without requiring any cloud deployment!

## ✅ What's Set Up

- ✅ **Local Express Server**: Runs on `http://localhost:3001`
- ✅ **File Upload Processing**: Direct file upload with realistic data extraction
- ✅ **Mock Data Generation**: Realistic energy bill data simulation
- ✅ **In-Memory Storage**: Bills stored locally (resets on server restart)
- ✅ **All API Endpoints**: Upload, process, get bills, delete bills
- ✅ **Frontend Integration**: Configured to use local backend

## 🏃‍♂️ Quick Start

### 1. Start the Backend Server
```bash
# From project root
yarn workspace @energy-bill-reader/backend dev
```

**Expected Output:**
```
🚀 Energy Bill Reader Local Backend Server
📍 Server running at: http://localhost:3001
🏥 Health check: http://localhost:3001/health
📁 Upload endpoint: POST http://localhost:3001/upload
⚡ Process endpoint: POST http://localhost:3001/process
📊 Get bills: GET http://localhost:3001/bills
🗑️  Delete bill: DELETE http://localhost:3001/bills/:billId

💡 Set VITE_API_URL=http://localhost:3001 in your frontend .env.local
🎭 Mode: Local Simulation (realistic mock data)
📝 Bills stored in memory (will reset on server restart)
```

### 2. Start the Frontend (in a new terminal)
```bash
# From project root
yarn workspace @energy-bill-reader/frontend dev
```

### 3. Test the Application
1. **Open**: `http://localhost:3000` in your browser
2. **Upload**: Drag and drop any PDF or image file
3. **Watch**: Realistic bill data extraction in action!

## 🎯 Local Backend Features

### **Realistic Data Simulation**
- **Random Suppliers**: British Gas, EDF Energy, E.ON, Scottish Power, SSE, Octopus Energy
- **Realistic Usage**: 200-700 kWh consumption with proper calculations
- **Accurate Pricing**: Unit rates, standing charges, total amounts
- **Complete Bill Data**: All fields from account info to technical details
- **High Confidence**: 80-99% confidence scores like real Textract

### **API Endpoints**

#### **Health Check**
```bash
GET http://localhost:3001/health
```

#### **Upload & Process File**
```bash
POST http://localhost:3001/upload
Content-Type: multipart/form-data
Body: file (PDF/PNG/JPEG)
```

#### **Get All Bills**
```bash
GET http://localhost:3001/bills
Query params: ?limit=50&status=completed&supplier=British Gas
```

#### **Get Single Bill**
```bash
GET http://localhost:3001/bills/:billId
```

#### **Delete Bill**
```bash
DELETE http://localhost:3001/bills/:billId
```

## 🔧 Development Workflow

### **Frontend Development**
1. **Start Backend**: `yarn workspace @energy-bill-reader/backend dev`
2. **Start Frontend**: `yarn workspace @energy-bill-reader/frontend dev`
3. **Upload Files**: Test with any PDF/image files
4. **View Results**: See extracted data immediately

### **Backend Development**
- **File**: `packages/backend/src/local-server.ts`
- **Hot Reload**: Server restarts automatically on changes
- **Logs**: Console shows detailed processing information
- **Storage**: In-memory (data resets on restart)

### **Testing Different Scenarios**
- **Multiple Files**: Upload different file types
- **Error Handling**: Try invalid files or large files
- **API Testing**: Use Postman/curl to test endpoints directly

## 📊 Mock Data Structure

Each uploaded file generates realistic data including:

```typescript
{
  confidence: 85,
  supplierInfo: {
    name: "British Gas",
    address: "British Gas House, Energy Street, London, EC1A 1AA",
    phone: "0800 123 4567",
    email: "customer.service@britishgas.co.uk"
  },
  accountInfo: {
    accountNumber: "ACC12345678",
    customerName: "John Smith",
    serviceAddress: "123 Main Street, London, SW1A 1AA",
    mpanMprn: "1234567890123"
  },
  usageData: {
    electricity: {
      consumption: 450,
      unit: "kWh",
      meterReadings: { /* ... */ }
    }
  },
  financialInfo: {
    totalAmountDue: 89.50,
    currency: "GBP",
    chargesBreakdown: [ /* ... */ ]
  }
  // ... and much more
}
```

## 🛠️ Available Commands

### **Backend Commands**
```bash
# Start development server
yarn workspace @energy-bill-reader/backend dev

# Build TypeScript
yarn workspace @energy-bill-reader/backend build

# Type check
yarn workspace @energy-bill-reader/backend type-check

# Run tests
yarn workspace @energy-bill-reader/backend test
```

### **Frontend Commands**
```bash
# Start development server
yarn workspace @energy-bill-reader/frontend dev

# Build for production
yarn workspace @energy-bill-reader/frontend build

# Preview production build
yarn workspace @energy-bill-reader/frontend preview
```

## 🔍 Debugging

### **Backend Logs**
The server provides detailed console output:
```
📄 Processing file: energy-bill.pdf (1.2MB)
✅ Bill processed successfully: abc-123-def (87% confidence)
🗑️  Bill deleted: abc-123-def
```

### **Frontend Network Tab**
- Check browser DevTools → Network tab
- Verify API calls to `http://localhost:3001`
- Inspect request/response data

### **Common Issues**

**Backend not starting?**
```bash
# Check if dependencies are installed
yarn workspace @energy-bill-reader/backend install

# Check for port conflicts
lsof -i :3001  # macOS/Linux
netstat -ano | findstr :3001  # Windows
```

**Frontend not connecting?**
- Verify `.env.local` exists in `packages/frontend/`
- Check `VITE_API_URL=http://localhost:3001`
- Restart frontend dev server after env changes

## 🚀 Next Steps

### **Ready for Production?**
When you're ready to deploy to AWS:
1. **Deploy Infrastructure**: `yarn workspace @energy-bill-reader/infrastructure deploy`
2. **Update Frontend**: Set `VITE_API_URL` to your API Gateway URL
3. **Real Processing**: Switch from simulation to actual AWS Textract

### **Development Features to Add**
- **Authentication**: Add user login/signup
- **File Persistence**: Store files locally during development
- **Database**: Add SQLite for local data persistence
- **Testing**: Add unit and integration tests
- **Monitoring**: Add request logging and metrics

## 🎉 Success!

Your local development environment is now fully functional! You can:
- ✅ Upload energy bills and see realistic extracted data
- ✅ Test all API endpoints without AWS deployment
- ✅ Develop frontend features with real backend responses
- ✅ Debug and iterate quickly in local environment

**Happy coding! 🚀**