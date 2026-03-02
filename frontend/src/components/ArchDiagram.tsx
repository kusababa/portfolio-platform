export default function ArchDiagram() {
  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden">
      {/* Title bar */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-background">
        <div className="w-3 h-3 rounded-full bg-red-500/70" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
        <div className="w-3 h-3 rounded-full bg-green-500/70" />
        <span className="ml-2 text-xs font-mono text-muted">
          aws-architecture.txt
        </span>
      </div>

      {/* Diagram */}
      <pre className="p-6 font-mono text-xs text-text-secondary leading-relaxed overflow-x-auto">
        {`
  ┌─────────────────────────────────────────────────────────────────┐
  │                         AWS Cloud                               │
  │                                                                 │
  │  ┌─────────┐    ┌──────────────┐    ┌──────────────────────┐   │
  │  │ Route53 │───▶│     ACM      │    │      CloudFront      │   │
  │  │  (DNS)  │    │   (SSL/TLS)  │    │   (CDN / Edge)       │   │
  │  └─────────┘    └──────────────┘    └──────────┬───────────┘   │
  │       │                                         │               │
  │       └────────────────────────────────────────▶│               │
  │                                                 │               │
  │                                    ┌────────────▼───────────┐   │
  │                                    │       S3 Bucket        │   │
  │                                    │  (Static Files / SSG)  │   │
  │                                    │    OAC protected        │   │
  │                                    └────────────────────────┘   │
  │                                                                 │
  │  ┌──────────────────────────────────────────────────────────┐   │
  │  │                   API Layer                              │   │
  │  │                                                          │   │
  │  │  Browser ──▶ API Gateway ──▶ Lambda (Python 3.12)       │   │
  │  │                                    │                     │   │
  │  │                                    ▼                     │   │
  │  │                              DynamoDB Table              │   │
  │  │                         (TrainingInquiries)              │   │
  │  └──────────────────────────────────────────────────────────┘   │
  │                                                                 │
  │  ┌──────────────────────────────────────────────────────────┐   │
  │  │  IaC: AWS CDK (TypeScript)  │  CI/CD: GitHub Actions    │   │
  │  └──────────────────────────────────────────────────────────┘   │
  └─────────────────────────────────────────────────────────────────┘

  Data Flow:
  [User] → Route53 → CloudFront → S3 (静的ファイル配信)
  [Form] → API Gateway → Lambda → DynamoDB (お問い合わせ保存)
`}
      </pre>
    </div>
  );
}
