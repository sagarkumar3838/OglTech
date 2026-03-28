#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { MultiTierServerlessStack } from './lib/multi-tier-serverless-stack';

const app = new cdk.App();

// Environment configuration
const environments = {
  dev: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
  },
  staging: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
  },
  prod: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
  }
};

// Deploy stacks for each environment
Object.entries(environments).forEach(([envName, env]) => {
  new MultiTierServerlessStack(app, `MultiTierServerless-${envName}`, {
    env,
    stackName: `multi-tier-serverless-${envName}`,
    environment: envName,
    description: `Multi-Tier Serverless Architecture - ${envName.toUpperCase()} environment`,
    tags: {
      Environment: envName,
      Project: 'MultiTierServerless',
      ManagedBy: 'CDK'
    }
  });
});

app.synth();