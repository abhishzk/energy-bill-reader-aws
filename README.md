# Energy Bill Reader AWS

A full-stack TypeScript application for extracting and analyzing data from energy bills using AWS Textract and serverless architecture.

## Architecture

- **Frontend**: React + TypeScript + Vite + Material-UI
- **Backend**: AWS Lambda functions with TypeScript
- **Infrastructure**: AWS CDK for Infrastructure as Code
- **Storage**: AWS S3 for documents, DynamoDB for extracted data
- **Processing**: AWS Textract for OCR and data extraction

## Project Structure

```
energy-bill-reader-aws/
├── packages/
│   ├── frontend/          # React application
│   ├── backend/           # Lambda functions
│   └── infrastructure/    # AWS CDK code
├── shared/               # Shared TypeScript types
├── package.json         # Root package.json with workspaces
└── README.md
```

## Features

- **Comprehensive Data Extraction**: Extract account info, usage data, tariff details, financial information, and technical details
- **Multi-Supplier Support**: Process bills from various energy suppliers
- **Real-time Processing**: Serverless architecture with automatic scaling
- **Modern UI**: Responsive React interface with drag-and-drop file upload
- **Type Safety**: Full TypeScript support across frontend and backend

## Getting Started

### Prerequisites

- Node.js 18+
- Yarn package manager
- AWS CLI configured
- AWS CDK CLI installed

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd energy-bill-reader-aws
```

2. Install dependencies:
```bash
yarn install
```

3. Build shared types:
```bash
yarn workspace @energy-bill-reader/shared build
```

### Development

1. Start the frontend development server:
```bash
yarn dev
```

2. Build all packages:
```bash
yarn build
```

3. Deploy infrastructure:
```bash
yarn deploy
```

### Environment Variables

Create a `.env` file in the infrastructure package:

```
AWS_REGION=eu-west-1
STAGE=dev
```

## Data Extraction Capabilities

The system extracts comprehensive data from energy bills including:

- **Account Information**: Account numbers, customer details, property addresses
- **Billing Period**: Statement dates, billing periods, due dates
- **Usage Data**: Meter readings, consumption amounts, daily/monthly patterns
- **Tariff Details**: Unit rates, standing charges, contract information
- **Financial Information**: Total amounts, charge breakdowns, VAT details
- **Technical Details**: Meter serial numbers, supply capacity, carbon footprint

## API Endpoints

- `POST /upload` - Get presigned URL for file upload
- `POST /process` - Process uploaded bill
- `GET /bills` - List processed bills
- `GET /bills/{id}` - Get specific bill data
- `DELETE /bills/{id}` - Delete bill and associated data

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details