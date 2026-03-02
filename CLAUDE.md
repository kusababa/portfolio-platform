# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Purpose

Personal brand portfolio site demonstrating full-stack and AWS skills. Low cost, minimal design, no over-engineering. Every architectural decision must be explainable in an interview.

## Commands

### Frontend (`frontend/`)
```bash
npm install          # install deps
npm run dev          # local dev server → http://localhost:3000
npm run build        # SSG build → out/
npm run lint         # ESLint check
```
> `next.config.ts` is **not** supported by Next.js 14. Use `next.config.mjs`.

### Lambda tests (`backend/lambda/training/`)
```bash
pip install boto3 pytest
python -m pytest test_app.py -v   # run all unit tests
python -m pytest test_app.py::TestValidation::test_valid_payload_returns_201 -v  # single test
```

### CDK (`infra/cdk/`)
```bash
npm install
npx cdk synth                              # dry-run, no AWS calls
npx cdk deploy PortfolioApiStack           # deploy API first
npx cdk deploy PortfolioFrontendStack      # deploy frontend (requires out/ to exist)
npx cdk diff                               # show pending changes
npx cdk destroy --all                      # teardown
```
CDK deploy order is strict: **ApiStack → build frontend → FrontendStack**.

### Environment variables
```bash
# frontend/.env.local (copy from .env.local.example)
NEXT_PUBLIC_API_URL=https://<api-id>.execute-api.ap-northeast-1.amazonaws.com/prod

# CDK reads from shell env
export DOMAIN_NAME=yourdomain.com
export HOSTED_ZONE_ID=ZXXXXXXXXXXXXX
```

## Architecture

```
[Route53] → [CloudFront + OAC] → [S3]          ← static site (SSG)
[Browser] → [API Gateway] → [Lambda] → [DynamoDB]  ← form submission
```

Two CDK stacks in `infra/cdk/`:
- **`PortfolioApiStack`** (`lib/api-stack.ts`) — Lambda + API Gateway + DynamoDB. Exports `apiUrl`.
- **`PortfolioFrontendStack`** (`lib/frontend-stack.ts`) — S3 + CloudFront (OAC) + ACM + Route53. Consumes `apiUrl` from ApiStack.

Frontend pages map directly to routes — no dynamic routing:
- `src/app/page.tsx` → `/`
- `src/app/tech/page.tsx` → `/tech`
- `src/app/works/page.tsx` → `/works`
- `src/app/training/page.tsx` → `/training` (contains `TrainingForm` which POSTs to Lambda)
- `src/app/apparel/page.tsx` → `/apparel` (external link to BASE store only)

`TrainingForm` is the only client component that calls the API (`NEXT_PUBLIC_API_URL/training/inquiries`).

Lambda (`backend/lambda/training/app.py`) receives `{ name, email, message }`, validates, writes to DynamoDB with a UUID `inquiryId` and ISO `createdAt`. No frameworks — pure `handler()` + `boto3`.

CI/CD lives in `ci/.github/workflows/deploy.yml` (not `.github/` at root). Copy or symlink as needed when GitHub Actions is configured.

## Constraints

**Frontend:** SSG only (`output: "export"`). No SSR, no server actions, no UI libraries beyond TailwindCSS. No unnecessary custom hooks or component splitting.

**Lambda:** One file per function. No FastAPI or Pydantic — manual validation only. `boto3` only. CORS `ALLOWED_ORIGINS` comes from environment variable.

**CDK:** No VPC, no NAT Gateway, no WAF, no scaling configs, no alarms. `PAY_PER_REQUEST` DynamoDB. OAC (not OAI) for CloudFront→S3. Folder structure must not change.

**Cost:** All services must stay within AWS free tier at low traffic (~3k PV/month). Target ≈ $0.50/month (year 1).
