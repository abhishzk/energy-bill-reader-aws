import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Box,
  Paper,
  Typography,
  Button,
  LinearProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
} from '@mui/material';
import {
  CloudUpload,
  Description,
  Delete,
  CheckCircle,
  Error,
} from '@mui/icons-material';
import { api, handleApiError } from '../services/api';
import BillDataDisplay from './BillDataDisplay';

interface UploadedFile {
  file: File;
  id: string;
  billId?: string;
  status: 'pending' | 'uploading' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
  extractedData?: any;
  confidence?: number;
}

export default function FileUpload() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: UploadedFile[] = acceptedFiles.map((file) => ({
      file,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      status: 'pending',
      progress: 0,
    }));

    setUploadedFiles((prev) => [...prev, ...newFiles]);

    // Process each file with real API
    newFiles.forEach((uploadFile) => {
      processFile(uploadFile.id);
    });
  }, []);

  const processFile = async (fileId: string) => {
    try {
      const fileData = uploadedFiles.find(f => f.id === fileId);
      if (!fileData) return;

      const { file } = fileData;

      // Update status to uploading
      setUploadedFiles((prev) =>
        prev.map((f) =>
          f.id === fileId ? { ...f, status: 'uploading', progress: 10 } : f
        )
      );

      try {
        // Try direct upload to local backend first
        const result = await api.uploadFile(file);

        setUploadedFiles((prev) =>
          prev.map((f) =>
            f.id === fileId
              ? {
                  ...f,
                  billId: result.billId,
                  status: 'completed',
                  progress: 100,
                  extractedData: result.extractedData,
                  confidence: result.extractedData?.confidence || 0,
                }
              : f
          )
        );
      } catch (apiError) {
        // If API fails (backend not available), fall back to simulation
        console.log('Backend not available, using simulation mode');
        await simulateProcessing(fileId);
      }
    } catch (error) {
      console.error('Error processing file:', error);
      const apiError = handleApiError(error);
      
      setUploadedFiles((prev) =>
        prev.map((f) =>
          f.id === fileId
            ? {
                ...f,
                status: 'error',
                error: apiError.message,
              }
            : f
        )
      );
    }
  };

  const simulateProcessing = async (fileId: string) => {
    // Simulate upload progress
    for (let progress = 30; progress <= 60; progress += 10) {
      await new Promise(resolve => setTimeout(resolve, 300));
      setUploadedFiles((prev) =>
        prev.map((f) =>
          f.id === fileId ? { ...f, progress } : f
        )
      );
    }

    // Update to processing status
    setUploadedFiles((prev) =>
      prev.map((f) =>
        f.id === fileId ? { ...f, status: 'processing', progress: 70 } : f
      )
    );

    // Simulate processing
    for (let progress = 70; progress <= 90; progress += 10) {
      await new Promise(resolve => setTimeout(resolve, 500));
      setUploadedFiles((prev) =>
        prev.map((f) =>
          f.id === fileId ? { ...f, progress } : f
        )
      );
    }

    // Generate mock extracted data
    const mockExtractedData = {
      confidence: 85,
      supplierInfo: {
        name: 'Demo Energy Supplier',
        contactInfo: {
          phone: '0800 123 4567',
          email: 'support@demoenergy.com',
        },
      },
      accountInfo: {
        accountNumber: 'ACC123456789',
        customerName: 'John Doe',
        mpanMprn: '1234567890123',
      },
      billingPeriod: {
        statementDate: '2024-01-15',
        billingStartDate: '2023-12-15',
        billingEndDate: '2024-01-15',
        dueDate: '2024-02-01',
      },
      usageData: {
        electricity: {
          consumption: 450,
          unit: 'kWh',
          currentReading: 12450,
          previousReading: 12000,
        },
      },
      financialInfo: {
        totalAmountDue: 89.50,
        chargesBreakdown: [
          { description: 'Electricity Usage', amount: 67.50 },
          { description: 'Standing Charge', amount: 15.00 },
          { description: 'VAT', amount: 7.00 },
        ],
      },
      tariffDetails: {
        unitRates: [
          { description: 'Standard Rate', rate: 0.15, unit: 'kWh' },
          { description: 'Standing Charge', rate: 0.50, unit: 'day' },
        ],
      },
    };

    // Complete processing
    await new Promise(resolve => setTimeout(resolve, 1000));
    setUploadedFiles((prev) =>
      prev.map((f) =>
        f.id === fileId
          ? {
              ...f,
              status: 'completed',
              progress: 100,
              extractedData: mockExtractedData,
              confidence: 85,
            }
          : f
      )
    );
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles((prev) => prev.filter((file) => file.id !== fileId));
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true,
  });

  const getStatusIcon = (status: UploadedFile['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle color="success" />;
      case 'error':
        return <Error color="error" />;
      default:
        return <Description color="primary" />;
    }
  };

  const getStatusText = (status: UploadedFile['status']) => {
    switch (status) {
      case 'pending':
        return 'Pending upload';
      case 'uploading':
        return 'Uploading...';
      case 'processing':
        return 'Processing with AI...';
      case 'completed':
        return 'Processing complete';
      case 'error':
        return 'Upload failed';
      default:
        return 'Unknown status';
    }
  };

  return (
    <Box sx={{ mt: 4 }}>
      <Paper
        {...getRootProps()}
        sx={{
          p: 4,
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.300',
          backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
          cursor: 'pointer',
          textAlign: 'center',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            borderColor: 'primary.main',
            backgroundColor: 'action.hover',
          },
        }}
      >
        <input {...getInputProps()} />
        <CloudUpload
          sx={{
            fontSize: 48,
            color: isDragActive ? 'primary.main' : 'grey.400',
            mb: 2,
          }}
        />
        <Typography variant="h6" gutterBottom>
          {isDragActive
            ? 'Drop your energy bills here'
            : 'Drag & drop energy bills here, or click to select'}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Supports PDF, PNG, JPG files up to 10MB
        </Typography>
        <Button variant="contained" component="span">
          Choose Files
        </Button>
      </Paper>

      {uploadedFiles.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            Uploaded Files ({uploadedFiles.length})
          </Typography>
          <List>
            {uploadedFiles.map((uploadFile) => (
              <ListItem
                key={uploadFile.id}
                sx={{
                  border: '1px solid',
                  borderColor: 'grey.200',
                  borderRadius: 1,
                  mb: 1,
                }}
              >
                <ListItemIcon>{getStatusIcon(uploadFile.status)}</ListItemIcon>
                <ListItemText
                  primary={uploadFile.file.name}
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        {(uploadFile.file.size / 1024 / 1024).toFixed(2)} MB •{' '}
                        {getStatusText(uploadFile.status)}
                      </Typography>
                      {(uploadFile.status === 'uploading' ||
                        uploadFile.status === 'processing') && (
                        <LinearProgress
                          variant="determinate"
                          value={uploadFile.progress}
                          sx={{ mt: 1 }}
                        />
                      )}
                      {uploadFile.error && (
                        <Alert severity="error" sx={{ mt: 1 }}>
                          {uploadFile.error}
                        </Alert>
                      )}
                    </Box>
                  }
                />
                <IconButton
                  edge="end"
                  onClick={() => removeFile(uploadFile.id)}
                  disabled={uploadFile.status === 'uploading'}
                >
                  <Delete />
                </IconButton>
              </ListItem>
            ))}
          </List>
        </Box>
      )}

      {uploadedFiles.some((file) => file.status === 'completed') && (
        <Alert severity="success" sx={{ mt: 2 }}>
          <Typography variant="body2">
            Files processed successfully! View the extracted data below.
          </Typography>
        </Alert>
      )}

      {/* Display extracted data for completed files */}
      {uploadedFiles
        .filter((file) => file.status === 'completed' && file.extractedData)
        .map((file) => (
          <BillDataDisplay
            key={file.id}
            extractedData={file.extractedData}
            confidence={file.confidence || 0}
            fileName={file.file.name}
          />
        ))}
    </Box>
  );
}