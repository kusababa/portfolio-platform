# Portfolio Platform

個人ブランド運営型ポートフォリオサイト。
Next.js (SSG) + AWS サーバーレスアーキテクチャ + CDK (IaC) で構築。

---

## アーキテクチャ

```
[ユーザー]
    │
    ▼
[Route53 (DNS)]
    │
    ▼
[CloudFront (CDN / HTTPS / OAC)]
    │
    ├──▶ [S3 (Static Files / Next.js SSG out/)]
    │
    └──▶ [API Gateway (REST)]
              │
              ▼
         [Lambda (Python 3.12)]
              │
              ▼
         [DynamoDB (TrainingInquiries)]

IaC: AWS CDK (TypeScript)
CI/CD: GitHub Actions (OIDC 認証)
```

詳細: [docs/architecture.md](docs/architecture.md)

---

## フォルダ構成

```
portfolio-platform/
├── frontend/                    # Next.js フロントエンド
│   ├── src/
│   │   ├── app/                 # App Router ページ
│   │   │   ├── page.tsx         # / トップページ
│   │   │   ├── tech/page.tsx    # /tech 技術スタック
│   │   │   ├── works/page.tsx   # /works 制作実績
│   │   │   ├── training/page.tsx# /training パーソナルトレーニング
│   │   │   ├── apparel/page.tsx # /apparel アパレル
│   │   │   ├── layout.tsx       # ルートレイアウト
│   │   │   ├── globals.css      # グローバルスタイル
│   │   │   └── not-found.tsx    # 404
│   │   └── components/          # 共通コンポーネント
│   │       ├── Header.tsx
│   │       ├── Footer.tsx
│   │       ├── SectionHeader.tsx
│   │       ├── TechCard.tsx
│   │       ├── ArchDiagram.tsx
│   │       ├── WorkCard.tsx
│   │       └── TrainingForm.tsx
│   ├── package.json
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   └── tsconfig.json
│
├── backend/
│   └── lambda/
│       └── training/
│           ├── app.py           # Lambda ハンドラー
│           ├── requirements.txt
│           └── test_app.py      # ユニットテスト
│
├── infra/
│   └── cdk/
│       ├── bin/
│       │   └── portfolio.ts     # CDK エントリポイント
│       ├── lib/
│       │   ├── api-stack.ts     # Lambda + API Gateway + DynamoDB
│       │   └── frontend-stack.ts# S3 + CloudFront + Route53 + ACM
│       ├── package.json
│       ├── tsconfig.json
│       └── cdk.json
│
├── ci/
│   └── .github/
│       └── workflows/
│           └── deploy.yml       # GitHub Actions CI/CD
│
├── docs/
│   ├── architecture.md          # アーキテクチャ詳細
│   └── cost-estimate.md         # 月額コスト試算
│
└── README.md
```

---

## 機能一覧

| ページ | 機能 |
|--------|------|
| `/` | ヒーロー・ナビゲーション |
| `/tech` | 技術スタック・AWS構成図・GitHubリンク |
| `/works` | 制作実績一覧 |
| `/training` | サービス紹介・申込フォーム (API Gateway → Lambda → DynamoDB) |
| `/apparel` | ブランド紹介・BASEストアへの外部リンク |

---

## デプロイ手順

### 前提条件

- AWS CLI 設定済み (`aws configure`)
- Node.js 20+ / npm
- Python 3.12+
- Route53 にホストゾーン作成済み

### 1. リポジトリ準備

```bash
git clone https://github.com/your-username/portfolio-platform.git
cd portfolio-platform
```

### 2. Lambda テスト

```bash
cd backend/lambda/training
pip install boto3 pytest
python -m pytest test_app.py -v
```

### 3. CDK 初期設定

```bash
cd infra/cdk
npm install
```

CDK Bootstrap（初回のみ）:

```bash
export AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
export AWS_REGION=ap-northeast-1
npx cdk bootstrap aws://$AWS_ACCOUNT_ID/$AWS_REGION
```

### 4. API スタックをデプロイ

```bash
export DOMAIN_NAME=yourdomain.com
export HOSTED_ZONE_ID=ZXXXXXXXXXXXXX

npx cdk deploy PortfolioApiStack
```

デプロイ後、出力の `ApiEndpoint` の値をコピーします。

```
PortfolioApiStack.ApiEndpoint = https://xxxxxxxxxx.execute-api.ap-northeast-1.amazonaws.com/prod/
```

### 5. フロントエンドをビルド

```bash
cd frontend
npm install

# API URL を設定
cp .env.local.example .env.local
# .env.local を編集
# NEXT_PUBLIC_API_URL=https://xxxxxxxxxx.execute-api.ap-northeast-1.amazonaws.com/prod

npm run build
# → out/ ディレクトリが生成される
```

### 6. フロントエンドスタックをデプロイ

```bash
cd infra/cdk
npx cdk deploy PortfolioFrontendStack
```

ACM の DNS 検証が完了するまで数分かかります。

### 7. 動作確認

```bash
# フォーム送信テスト
curl -X POST https://xxxxxxxxxx.execute-api.ap-northeast-1.amazonaws.com/prod/training/inquiries \
  -H "Content-Type: application/json" \
  -d '{"name":"テスト太郎","email":"test@example.com","message":"テスト送信です"}'

# DynamoDB 確認
aws dynamodb scan --table-name TrainingInquiries --region ap-northeast-1
```

---

## GitHub Actions CI/CD セットアップ

### 1. OIDC ロール作成

```bash
# OIDC プロバイダー作成 (初回のみ)
aws iam create-open-id-connect-provider \
  --url https://token.actions.githubusercontent.com \
  --client-id-list sts.amazonaws.com \
  --thumbprint-list 6938fd4d98bab03faadb97b34396831e3780aea1
```

IAM ロールを作成し、以下の信頼ポリシーを付与:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::ACCOUNT_ID:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
        },
        "StringLike": {
          "token.actions.githubusercontent.com:sub": "repo:your-username/portfolio-platform:*"
        }
      }
    }
  ]
}
```

### 2. GitHub Secrets 設定

| Secret | 値 |
|--------|----|
| `AWS_DEPLOY_ROLE_ARN` | `arn:aws:iam::ACCOUNT_ID:role/GitHubActionsDeployRole` |
| `DOMAIN_NAME` | `yourdomain.com` |
| `HOSTED_ZONE_ID` | Route53 のホストゾーン ID |
| `NEXT_PUBLIC_API_URL` | API Gateway エンドポイント URL |

---

## AWS 構成説明

| サービス | 用途 |
|---------|------|
| **S3** | 静的ファイルホスティング（OAC で直接アクセス禁止） |
| **CloudFront** | CDN・HTTPS 終端・エッジキャッシング |
| **ACM** | SSL/TLS 証明書（無料・自動更新） |
| **Route53** | DNS・カスタムドメイン |
| **API Gateway** | REST API エンドポイント・スロットリング |
| **Lambda** | フォーム処理・バリデーション・DynamoDB 書き込み |
| **DynamoDB** | お問い合わせデータ永続化（PAY_PER_REQUEST） |
| **CDK** | IaC（スタック分割・環境変数管理） |
| **IAM** | OAC・OIDC・最小権限ポリシー |

---

## 月額想定コスト

| 期間 | 費用 |
|------|------|
| 1年目（無料枠適用） | **≈ $0.50/月** |
| 2年目以降 | **≈ $1.75~$2.00/月** |

詳細: [docs/cost-estimate.md](docs/cost-estimate.md)

---

## 今後の拡張計画

- [ ] **ブログ機能** — MDX + SSG で Markdown 記事を公開
- [ ] **お問い合わせ通知** — DynamoDB Streams + Lambda → SES でメール通知
- [ ] **管理画面** — お問い合わせ一覧を閲覧する軽量管理 UI
- [ ] **WAF 追加** — API Gateway に AWS WAF を適用してセキュリティ強化
- [ ] **CI テスト拡充** — Playwright による E2E テスト
- [ ] **多言語対応** — next-intl を使った i18n

---

## ライセンス

MIT
