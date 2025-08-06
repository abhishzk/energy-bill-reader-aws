import { EnergyBill, BillProcessingStatus } from './energy-bill';

// API Request/Response types
export interface UploadBillRequest {
  fileName: string;
  fileSize: number;
  contentType: string;
}

export interface UploadBillResponse {
  uploadUrl: string;
  billId: string;
  s3Key: string;
}

export interface ProcessBillRequest {
  billId: string;
  s3Key: string;
}

export interface ProcessBillResponse {
  billId: string;
  status: BillProcessingStatus;
  message: string;
}

export interface GetBillRequest {
  billId: string;
}

export interface GetBillResponse {
  bill: EnergyBill;
}

export interface ListBillsRequest {
  limit?: number;
  nextToken?: string;
  status?: BillProcessingStatus;
}

export interface ListBillsResponse {
  bills: EnergyBill[];
  nextToken?: string;
  totalCount: number;
}

export interface DeleteBillRequest {
  billId: string;
}

export interface DeleteBillResponse {
  success: boolean;
  message: string;
}

// API Error types
export interface APIError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: APIError;
  timestamp: string;
}

// Textract processing types
export interface TextractAnalysisResult {
  documentText: string;
  confidence: number;
  blocks: TextractBlock[];
  keyValuePairs: KeyValuePair[];
  tables: TextractTable[];
}

export interface TextractBlock {
  id: string;
  blockType: 'LINE' | 'WORD' | 'KEY_VALUE_SET' | 'TABLE' | 'CELL';
  text?: string;
  confidence: number;
  geometry: {
    boundingBox: {
      width: number;
      height: number;
      left: number;
      top: number;
    };
  };
  relationships?: {
    type: string;
    ids: string[];
  }[];
}

export interface KeyValuePair {
  key: string;
  value: string;
  confidence: number;
}

export interface TextractTable {
  rows: TextractTableRow[];
  confidence: number;
}

export interface TextractTableRow {
  cells: TextractTableCell[];
}

export interface TextractTableCell {
  text: string;
  confidence: number;
  rowIndex: number;
  columnIndex: number;
}

// Webhook types for real-time updates
export interface WebhookPayload {
  billId: string;
  status: BillProcessingStatus;
  timestamp: string;
  data?: Partial<EnergyBill>;
  error?: string;
}