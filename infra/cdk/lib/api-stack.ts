import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as apigateway from "aws-cdk-lib/aws-apigateway";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as iam from "aws-cdk-lib/aws-iam";
import * as logs from "aws-cdk-lib/aws-logs";
import * as path from "path";

interface ApiStackProps extends cdk.StackProps {
  domainName: string;
}

export class PortfolioApiStack extends cdk.Stack {
  /** Exported API Gateway URL (used by FrontendStack as env var) */
  public readonly apiUrl: string;

  constructor(scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props);

    // -----------------------------------------------------------------------
    // DynamoDB — TrainingInquiries table
    // -----------------------------------------------------------------------
    const table = new dynamodb.Table(this, "TrainingInquiriesTable", {
      tableName: "TrainingInquiries",
      partitionKey: { name: "inquiryId", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST, // free-tier friendly
      removalPolicy: cdk.RemovalPolicy.RETAIN, // keep data on stack destroy
      pointInTimeRecovery: true,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      // TTL: optional, e.g., auto-expire old inquiries after 1 year
      // timeToLiveAttribute: "ttl",
    });

    // GSI — query by email
    table.addGlobalSecondaryIndex({
      indexName: "email-index",
      partitionKey: { name: "email", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "createdAt", type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // -----------------------------------------------------------------------
    // Lambda — Training inquiry handler
    // -----------------------------------------------------------------------
    const allowedOrigins = `https://${props.domainName}`;

    const trainingFn = new lambda.Function(this, "TrainingInquiryFn", {
      functionName: "portfolio-training-inquiry",
      runtime: lambda.Runtime.PYTHON_3_12,
      handler: "app.handler",
      code: lambda.Code.fromAsset(
        path.join(__dirname, "../../../backend/lambda/training")
      ),
      memorySize: 256,
      timeout: cdk.Duration.seconds(10),
      environment: {
        DYNAMODB_TABLE: table.tableName,
        ALLOWED_ORIGINS: allowedOrigins,
      },
      logRetention: logs.RetentionDays.ONE_MONTH,
      description: "Handles training inquiry form submissions",
    });

    // Grant Lambda read/write to the table
    table.grantWriteData(trainingFn);

    // -----------------------------------------------------------------------
    // API Gateway — REST API
    // -----------------------------------------------------------------------
    const logGroup = new logs.LogGroup(this, "ApiGwAccessLogs", {
      logGroupName: "/aws/apigateway/portfolio",
      retention: logs.RetentionDays.ONE_MONTH,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const api = new apigateway.RestApi(this, "PortfolioApi", {
      restApiName: "portfolio-api",
      description: "Portfolio API",
      defaultCorsPreflightOptions: {
        allowOrigins: [allowedOrigins, "http://localhost:3000"],
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: [
          "Content-Type",
          "X-Amz-Date",
          "Authorization",
          "X-Api-Key",
        ],
        maxAge: cdk.Duration.hours(1),
      },
      deployOptions: {
        stageName: "prod",
        accessLogDestination: new apigateway.LogGroupLogDestination(logGroup),
        accessLogFormat: apigateway.AccessLogFormat.jsonWithStandardFields(),
        loggingLevel: apigateway.MethodLoggingLevel.INFO,
        dataTraceEnabled: false,
        throttlingBurstLimit: 50,
        throttlingRateLimit: 20,
      },
    });

    // POST /training/inquiries
    const trainingResource = api.root.addResource("training");
    const inquiriesResource = trainingResource.addResource("inquiries");

    const lambdaIntegration = new apigateway.LambdaIntegration(trainingFn, {
      proxy: true,
    });

    inquiriesResource.addMethod("POST", lambdaIntegration, {
      methodResponses: [
        { statusCode: "201" },
        { statusCode: "400" },
        { statusCode: "500" },
      ],
    });

    // -----------------------------------------------------------------------
    // Outputs
    // -----------------------------------------------------------------------
    this.apiUrl = api.url;

    new cdk.CfnOutput(this, "ApiEndpoint", {
      value: api.url,
      description: "API Gateway endpoint URL",
      exportName: "PortfolioApiEndpoint",
    });

    new cdk.CfnOutput(this, "TrainingInquiryEndpoint", {
      value: `${api.url}training/inquiries`,
      description: "POST endpoint for training inquiries",
    });

    new cdk.CfnOutput(this, "DynamoDBTableName", {
      value: table.tableName,
      description: "DynamoDB table name",
    });
  }
}
