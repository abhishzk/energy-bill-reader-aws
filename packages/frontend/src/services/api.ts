import axios from 'axios';

// API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

// Types
export interface UploadRequest {
  fileName: string;
  fileSize: number;
  contentType: string;
}

export interface UploadResponse {
  uploadUrl: string;
  billId: string;
  s3Key: string;
}

export interface ProcessRequest {
  billId: string;
  s3Key: string;
}

export interface ProcessResponse {
  billId: string;
  status: string;
  extractedData?: any;
}

export interface Bill {
  billId: string;
  createdAt: string;
  status: string;
  originalFileName: string;
  s3Key: string;
  fileSize: number;
  contentType: string;
  supplierName?: string;
  extractedData?: any;
  confidence?: number;
  processedAt?: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface ListBillsResponse {
  bills: Bill[];
  totalCount: number;
  statusCounts: Record<string, number>;
  nextToken?: string;
}

// API functions
export const api = {
  // Direct file upload for local development
  async uploadFile(file: File): Promise<ProcessResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000, // 1 minute timeout for file upload
    });
    return response.data.data;
  },

  // Get presigned URL for file upload (for AWS compatibility)
  async getUploadUrl(request: UploadRequest): Promise<UploadResponse> {
    const response = await apiClient.post('/upload', request);
    return response.data.data;
  },

  // Process uploaded bill (for AWS compatibility)
  async processBill(request: ProcessRequest): Promise<ProcessResponse> {
    const response = await apiClient.post('/process', request);
    return response.data.data;
  },

  // Get list of bills
  async getBills(params?: {
    limit?: number;
    status?: string;
    supplier?: string;
  }): Promise<ListBillsResponse> {
    const response = await apiClient.get('/bills', { params });
    return response.data.data;
  },

  // Get specific bill
  async getBill(billId: string): Promise<Bill> {
    const response = await apiClient.get(`/bills/${billId}`);
    return response.data.data.bill;
  },

  // Delete bill
  async deleteBill(billId: string): Promise<void> {
    await apiClient.delete(`/bills/${billId}`);
  },

  // Poll bill status
  async pollBillStatus(billId: string, maxAttempts = 30, interval = 2000): Promise<Bill> {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const bill = await this.getBill(billId);
      
      if (bill.status === 'completed' || bill.status === 'failed') {
        return bill;
      }
      
      // Wait before next poll
      await new Promise(resolve => setTimeout(resolve, interval));
    }
    
    throw new Error('Polling timeout: Bill processing took too long');
  },
};

// Error handling utility
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Transform axios errors to ApiError
export function handleApiError(error: any): ApiError {
  if (error.response) {
    const { status, data } = error.response;
    return new ApiError(
      data?.error?.message || 'An API error occurred',
      status,
      data?.error?.code,
      data?.error?.details
    );
  } else if (error.request) {
    return new ApiError('Network error: Unable to reach the server');
  } else {
    return new ApiError(error.message || 'An unknown error occurred');
  }
}

export default api;