import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as cloudfront from "aws-cdk-lib/aws-cloudfront";
import * as origins from "aws-cdk-lib/aws-cloudfront-origins";
import * as acm from "aws-cdk-lib/aws-certificatemanager";
import * as route53 from "aws-cdk-lib/aws-route53";
import * as route53Targets from "aws-cdk-lib/aws-route53-targets";
import * as s3deploy from "aws-cdk-lib/aws-s3-deployment";
import * as path from "path";

interface FrontendStackProps extends cdk.StackProps {
  domainName: string;
  hostedZoneId: string;
  apiUrl: string;
}

export class PortfolioFrontendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: FrontendStackProps) {
    super(scope, id, props);

    const { domainName, hostedZoneId, apiUrl } = props;
    const wwwDomain = `www.${domainName}`;

    // -----------------------------------------------------------------------
    // Route53 — import existing hosted zone
    // -----------------------------------------------------------------------
    const hostedZone = route53.HostedZone.fromHostedZoneAttributes(
      this,
      "HostedZone",
      {
        hostedZoneId,
        zoneName: domainName,
      }
    );

    // -----------------------------------------------------------------------
    // ACM — SSL certificate (must be us-east-1 for CloudFront)
    // CloudFront requires the cert to live in us-east-1, but this stack
    // can deploy to any region. We use DnsValidatedCertificate which
    // automatically creates the certificate in us-east-1 when the stack
    // region is ap-northeast-1.
    // -----------------------------------------------------------------------
    const certificate = new acm.Certificate(this, "SiteCertificate", {
      domainName,
      subjectAlternativeNames: [wwwDomain],
      validation: acm.CertificateValidation.fromDns(hostedZone),
    });

    // -----------------------------------------------------------------------
    // S3 — static hosting bucket (private, access via OAC only)
    // -----------------------------------------------------------------------
    const siteBucket = new s3.Bucket(this, "SiteBucket", {
      bucketName: `portfolio-${this.account}-${this.region}`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      versioned: false,
    });

    // -----------------------------------------------------------------------
    // CloudFront OAC (Origin Access Control)
    // -----------------------------------------------------------------------
    const oac = new cloudfront.S3OriginAccessControl(this, "SiteOAC", {
      description: "OAC for portfolio S3 bucket",
      signing: cloudfront.Signing.SIGV4_NO_OVERRIDE,
    });

    // -----------------------------------------------------------------------
    // CloudFront — distribution
    // -----------------------------------------------------------------------
    const distribution = new cloudfront.Distribution(this, "SiteDistribution", {
      comment: "Portfolio site distribution",
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(siteBucket, {
          originAccessControl: oac,
        }),
        viewerProtocolPolicy:
          cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD,
        cachedMethods: cloudfront.CachedMethods.CACHE_GET_HEAD,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
        compress: true,
      },
      domainNames: [domainName, wwwDomain],
      certificate,
      defaultRootObject: "index.html",
      errorResponses: [
        // SPA / SSG fallback — Next.js generates 404.html
        {
          httpStatus: 403,
          responseHttpStatus: 404,
          responsePagePath: "/404.html",
          ttl: cdk.Duration.seconds(10),
        },
        {
          httpStatus: 404,
          responseHttpStatus: 404,
          responsePagePath: "/404.html",
          ttl: cdk.Duration.seconds(10),
        },
      ],
      priceClass: cloudfront.PriceClass.PRICE_CLASS_200, // US, CA, EU, Asia
      enableLogging: false, // Enable if you need access logs
      httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
      minimumProtocolVersion:
        cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
    });

    // -----------------------------------------------------------------------
    // Route53 — A records (apex + www → CloudFront)
    // -----------------------------------------------------------------------
    new route53.ARecord(this, "SiteAliasRecord", {
      zone: hostedZone,
      recordName: domainName,
      target: route53.RecordTarget.fromAlias(
        new route53Targets.CloudFrontTarget(distribution)
      ),
    });

    new route53.ARecord(this, "WwwAliasRecord", {
      zone: hostedZone,
      recordName: wwwDomain,
      target: route53.RecordTarget.fromAlias(
        new route53Targets.CloudFrontTarget(distribution)
      ),
    });

    // -----------------------------------------------------------------------
    // S3 Deployment — upload frontend build output
    // The frontend must be built first: cd frontend && npm run build
    // -----------------------------------------------------------------------
    new s3deploy.BucketDeployment(this, "DeploySite", {
      sources: [
        s3deploy.Source.asset(
          path.join(__dirname, "../../../frontend/out")
        ),
      ],
      destinationBucket: siteBucket,
      distribution,
      distributionPaths: ["/*"], // Invalidate entire cache on deploy
      memoryLimit: 512,
    });

    // -----------------------------------------------------------------------
    // Outputs
    // -----------------------------------------------------------------------
    new cdk.CfnOutput(this, "DistributionId", {
      value: distribution.distributionId,
      description: "CloudFront Distribution ID",
    });

    new cdk.CfnOutput(this, "DistributionDomain", {
      value: distribution.distributionDomainName,
      description: "CloudFront Distribution domain",
    });

    new cdk.CfnOutput(this, "SiteBucketName", {
      value: siteBucket.bucketName,
      description: "S3 bucket name",
    });

    new cdk.CfnOutput(this, "SiteUrl", {
      value: `https://${domainName}`,
      description: "Site URL",
    });

    new cdk.CfnOutput(this, "ApiUrl", {
      value: apiUrl,
      description: "API Gateway URL (set as NEXT_PUBLIC_API_URL)",
    });
  }
}
