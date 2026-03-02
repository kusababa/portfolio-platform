# Architecture Overview

## システム構成

```
┌─────────────────────────────────────────────────────────────────────┐
│                            AWS Cloud                                │
│                                                                     │
│  ┌──────────┐   ┌─────────────────────────────────────────────┐    │
│  │ Route 53 │──▶│              CloudFront                     │    │
│  │  (DNS)   │   │  (CDN / HTTPS / Edge Locations)             │    │
│  └──────────┘   └──────────────────┬────────────────────────┘    │
│                                    │                               │
│              ┌─────────────────────▼────────────────────────┐     │
│              │              S3 Bucket                        │     │
│              │         (Static Site / SSG)                   │     │
│              │         OAC: No public access                 │     │
│              └──────────────────────────────────────────────┘     │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                        API Layer                             │  │
│  │                                                              │  │
│  │  Client → API Gateway (REST) → Lambda (Python 3.12)         │  │
│  │                                       │                      │  │
│  │                                       ▼                      │  │
│  │                                 DynamoDB Table               │  │
│  │                            (TrainingInquiries)               │  │
│  │                                                              │  │
│  │  Throttle: 20 req/s burst 50                                 │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  ACM (SSL/TLS)  │  IAM (OAC/OIDC)  │  CloudWatch Logs       │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘

CI/CD: GitHub Actions → OIDC → AWS → CDK Deploy
IaC:   AWS CDK (TypeScript)
```

## コンポーネント詳細

### Frontend (S3 + CloudFront)
| 項目 | 詳細 |
|------|------|
| フレームワーク | Next.js 14 (App Router) |
| 出力形式 | SSG (`next build` → `out/`) |
| CDN | CloudFront (Price Class 200) |
| オリジン保護 | OAC (Origin Access Control) |
| HTTPS | ACM 証明書 (DNS 検証) |
| キャッシュ | CACHING_OPTIMIZED ポリシー |

### API (API Gateway + Lambda)
| 項目 | 詳細 |
|------|------|
| エンドポイント | `POST /training/inquiries` |
| ランタイム | Python 3.12 |
| メモリ | 256 MB |
| タイムアウト | 10 秒 |
| スロットリング | 20 req/s, burst 50 |
| CORS | 独自ドメインのみ許可 |

### Database (DynamoDB)
| 項目 | 詳細 |
|------|------|
| テーブル名 | `TrainingInquiries` |
| PK | `inquiryId` (UUID) |
| GSI | `email-index` (email + createdAt) |
| 課金モード | PAY_PER_REQUEST (サーバーレス) |
| バックアップ | PITR 有効 |

## セキュリティ設計

- S3 バケットへの直接アクセスは OAC で制限
- Lambda には DynamoDB への最小権限のみ付与
- API Gateway に WAF は未設定（コスト考慮）。必要に応じて追加
- OIDC で GitHub Actions から AWS へ keyless 認証
- TLS 1.2 以上を強制
