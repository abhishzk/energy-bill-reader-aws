export interface EnergyBill {
  id: string;
  uploadedAt: string;
  processedAt?: string;
  status: BillProcessingStatus;
  originalFileName: string;
  s3Key: string;
  supplierInfo: SupplierInfo;
  accountInfo: AccountInfo;
  billingPeriod: BillingPeriod;
  usageData: UsageData;
  tariffDetails: TariffDetails;
  financialInfo: FinancialInfo;
  technicalDetails: TechnicalDetails;
  extractedText?: string;
  confidence?: number;
  errors?: string[];
}

export enum BillProcessingStatus {
  UPLOADED = 'uploaded',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

export interface SupplierInfo {
  name: string;
  contactInfo?: {
    phone?: string;
    email?: string;
    website?: string;
    address?: string;
  };
  logo?: string;
}

export interface AccountInfo {
  accountNumber: string;
  customerName: string;
  customerAddress: string;
  mpanMprn?: string; // Meter Point Administration Number / Meter Point Reference Number
  propertyAddress?: string;
}

export interface BillingPeriod {
  statementDate: string;
  billingStartDate: string;
  billingEndDate: string;
  dueDate: string;
  paymentTerms?: string;
  previousBalance?: number;
  paymentsReceived?: number;
}

export interface UsageData {
  electricity?: ElectricityUsage;
  gas?: GasUsage;
  estimatedReadings?: boolean;
}

export interface ElectricityUsage {
  currentReading: number;
  previousReading: number;
  consumption: number; // kWh
  unit: 'kWh';
  peakUsage?: number;
  offPeakUsage?: number;
  dailyAverage?: number;
  monthlyPattern?: MonthlyUsage[];
}

export interface GasUsage {
  currentReading: number;
  previousReading: number;
  consumption: number;
  unit: 'cubic_meters' | 'therms';
  calorificValue?: number;
  conversionFactor?: number;
  dailyAverage?: number;
  monthlyPattern?: MonthlyUsage[];
}

export interface MonthlyUsage {
  month: string;
  usage: number;
  cost: number;
}

export interface TariffDetails {
  tariffName: string;
  tariffType: 'fixed' | 'variable' | 'economy7' | 'time_of_use';
  unitRates: UnitRate[];
  standingCharge: number;
  standingChargeFrequency: 'daily' | 'monthly' | 'quarterly';
  contractEndDate?: string;
  priceGuarantee?: string;
}

export interface UnitRate {
  description: string;
  rate: number;
  unit: string;
  timeOfUse?: 'peak' | 'off_peak' | 'night' | 'day';
  applicablePeriod?: string;
}

export interface FinancialInfo {
  totalAmountDue: number;
  currency: string;
  chargesBreakdown: ChargeItem[];
  vatDetails?: VATDetails;
  paymentHistory?: PaymentHistoryItem[];
  credits?: number;
  adjustments?: number;
}

export interface ChargeItem {
  description: string;
  amount: number;
  quantity?: number;
  rate?: number;
  period?: string;
}

export interface VATDetails {
  vatRate: number;
  vatAmount: number;
  netAmount: number;
}

export interface PaymentHistoryItem {
  date: string;
  amount: number;
  method: string;
  reference?: string;
}

export interface TechnicalDetails {
  meterSerialNumbers: string[];
  supplyCapacity?: string;
  voltageLevel?: string;
  phaseType?: 'single' | 'three';
  meterType?: 'smart' | 'traditional';
  nextMeterReading?: string;
  carbonFootprint?: CarbonFootprint;
}

export interface CarbonFootprint {
  co2Emissions: number;
  unit: 'kg' | 'tonnes';
  comparisonData?: {
    averageHousehold: number;
    previousPeriod: number;
  };
}