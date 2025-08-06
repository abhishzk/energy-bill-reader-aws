#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { EnergyBillReaderStack } from '../lib/energy-bill-reader-stack';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = new cdk.App();

const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.AWS_REGION || 'eu-west-1',
};

const stage = process.env.STAGE || 'dev';

new EnergyBillReaderStack(app, `EnergyBillReaderStack-${stage}`, {
  env,
  stage,
  description: `Energy Bill Reader Stack for ${stage} environment`,
  tags: {
    Project: 'EnergyBillReader',
    Environment: stage,
    ManagedBy: 'CDK',
  },
});