#!/usr/bin/env node
import "source-map-support/register";
import * as cdk from "aws-cdk-lib";
import { PortfolioApiStack } from "../lib/api-stack";
import { PortfolioFrontendStack } from "../lib/frontend-stack";

const app = new cdk.App();

// -----------------------------------------------------------------------
// Environment config
// Customize these values before deploying.
// -----------------------------------------------------------------------
const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION ?? "ap-northeast-1",
};

// ACM cert for CloudFront must be in us-east-1
const usEast1Env = { account: env.account, region: "us-east-1" };

const domainName = process.env.DOMAIN_NAME ?? "yourdomain.com";
const hostedZoneId = process.env.HOSTED_ZONE_ID ?? "ZXXXXXXXXXXXXX";

// API stack (Lambda + DynamoDB + API Gateway) — primary region
const apiStack = new PortfolioApiStack(app, "PortfolioApiStack", {
  env,
  description: "Portfolio: API Gateway + Lambda + DynamoDB",
  domainName,
});

// Frontend stack (S3 + CloudFront + ACM + Route53)
new PortfolioFrontendStack(app, "PortfolioFrontendStack", {
  env,
  description: "Portfolio: S3 + CloudFront + Route53",
  domainName,
  hostedZoneId,
  apiUrl: apiStack.apiUrl,
  crossRegionReferences: true,
});
