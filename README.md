# CampusVoice — Student Feedback Management Platform

CampusVoice is a university student feedback management and academic analytics frontend built with **Vite**, **Vanilla JavaScript (ES6+)**, **HTML5**, **CSS3**, **Chart.js**, and **Lucide** icons.

## Features

- **Overview Dashboard**: Live KPI cards, 4 Chart.js visualizations (submissions over time, rating distribution, course-wise volume, teacher-wise ratings), and a searchable/filterable recent feedback table.
- **Feedback Management**: Full feedback directory with student ID & course search, rating/status/date-range filters, sortable columns, pagination, detail modal, edit modal, and delete confirmation.
- **Submit Feedback**: Validated student feedback form with interactive 1–5 star rating, character counter, course-to-instructor suggestion, and instant synchronization across all views.
- **Analytics**: Dedicated analytics view with date-range presets (`All Time`, `Last 30/60/90 Days`, `Custom Range`) derived from the central dataset.
- **Courses & Teachers**: Course catalog CRUD (add, edit, delete) and searchable faculty directory with derived feedback counts and average ratings.
- **Settings**: Administrator profile, light/dark theme toggle, table density, pagination size, notification preferences, and one-click demo data reset.

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Environment Configuration

Copy `.env.example` to `.env` if needed (`.env` is already configured for local mock mode):

```ini
VITE_APP_NAME=CampusVoice
VITE_USE_MOCK_DATA=true
VITE_API_BASE_URL=http://localhost:3000/api
```

> **Security Note:** Only non-sensitive public configuration should use the `VITE_` prefix. Never store AWS keys, database credentials, or private tokens in frontend environment variables.

### Development Server

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```text
canaryOps/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/     # Sidebar, Header, StatCard, DataTable, Modal, Toast, Pagination, StarRating
│   ├── data/           # Stable initial mock dataset (32 feedback records, 8 courses, 10 teachers)
│   ├── pages/          # Overview, Feedback Management, Submit Feedback, Analytics, Courses, Teachers, Settings
│   ├── services/       # Centralized API client, mock persistence, and derived analytics
│   ├── styles/         # Modular CSS architecture (variables, global, layout, components, responsive)
│   ├── utils/          # Formatting, validation, and localStorage helpers
│   └── main.js         # Hash router, environment validation, and application shell
├── .env
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

---

## Automated CI/CD Pipeline and Canary Deployment

CampusVoice uses an automated AWS CI/CD pipeline (`canaryops-pipeline`) to test, validate, build, and deploy the serverless backend with canary traffic shifting.

### 1. Architecture and Workflow

```text
GitHub (main branch push)
  └─> AWS CodePipeline (Source: CodeStarSourceConnection)
        └─> AWS CodeBuild (pipeline/buildspec.yml)
              ├─ Install: Node.js 22, AWS SAM CLI, backend npm ci
              ├─ Pre-build: backend npm test (Node test runner), sam validate --lint
              ├─ Build: sam build (infrastructure/template.yaml)
              └─ Deploy: sam deploy -> CloudFormation (canaryops-dev)
                    └─ Publish Lambda Version + AWS CodeDeploy (Canary10Percent5Minutes)
                          ├─ Shift 10% traffic to new version for 5 minutes
                          ├─ CloudWatch Alarm monitors Lambda Errors on live alias
                          └─ Success -> 100% traffic | Alarm -> Automatic rollback
```

### 2. GitHub Connection Setup

The pipeline connects to GitHub (`Ayushsoni9125/devops_endsem`, branch `main`) using an `AWS::CodeStarConnections::Connection` (`canaryops-pipeline-github`) defined in [pipeline/pipeline.yaml](pipeline/pipeline.yaml).

After deploying the pipeline stack for the first time, authorize the connection once in the AWS Console:
1. Open **AWS Developer Tools → Connections** in `ap-south-1`.
2. Select **`canaryops-pipeline-github`** (`Pending`).
3. Click **Update pending connection**, authorize the GitHub App for `Ayushsoni9125/devops_endsem`, and confirm status becomes **`Available`**.

### 3. CodePipeline & CodeBuild Configuration

- **Pipeline IaC**: [pipeline/pipeline.yaml](pipeline/pipeline.yaml) (deployed as a separate `canaryops-pipeline` CloudFormation stack to avoid self-mutating pipeline loops).
- **Artifact Bucket**: `campusvoice-pipeline-artifacts-<ACCOUNT_ID>-ap-south-1` with AES-256 encryption, public access blocked, and 14-day object expiration.
- **CodeBuild Project**: `canaryops-pipeline-build` (`BUILD_GENERAL1_SMALL`, `aws/codebuild/standard:7.0`) executing [pipeline/buildspec.yml](pipeline/buildspec.yml) non-interactively using IAM roles (no local AWS CLI profiles or hardcoded credentials).

### 4. IAM Roles and Least-Privilege Permissions

Three dedicated IAM roles are provisioned in [pipeline/pipeline.yaml](pipeline/pipeline.yaml):
- `canaryops-pipeline-codepipeline-role`: Scoped to the pipeline S3 artifact bucket, `UseConnection` on the GitHub connection, and `StartBuild`/`BatchGetBuilds` on `canaryops-pipeline-build`.
- `canaryops-pipeline-codebuild-role`: Scoped to CloudWatch Logs (`/aws/codebuild/canaryops-pipeline-*`), pipeline/SAM S3 artifact buckets, CloudFormation stack `canaryops-dev`, and `iam:PassRole` for `CloudFormationDeployRole`.
- `canaryops-pipeline-cfn-deploy-role`: Scoped to `canaryops-dev-*` Lambda functions, API Gateway v2 APIs, the four `canaryops-dev-*` DynamoDB tables, CodeDeploy canary resources, CloudWatch alarms, and `canaryops-dev-*` IAM roles.

### 5. Deploying the Pipeline Stack

```bash
aws cloudformation deploy \
  --template-file pipeline/pipeline.yaml \
  --stack-name canaryops-pipeline \
  --capabilities CAPABILITY_NAMED_IAM \
  --profile canaryops \
  --region ap-south-1
```

### 6. Triggering and Verifying a Deployment

Push a commit to `main` (or start manually):

```bash
aws codepipeline start-pipeline-execution \
  --name canaryops-pipeline \
  --profile canaryops \
  --region ap-south-1
```

Inspect pipeline, CodeDeploy canary, and live alias status:

```bash
# Pipeline execution state
aws codepipeline get-pipeline-state \
  --name canaryops-pipeline \
  --profile canaryops \
  --region ap-south-1

# CodeDeploy deployments
aws deploy list-deployments \
  --application-name canaryops-dev-ServerlessDeploymentApplication-ODMK1FEInLsY \
  --deployment-group-name canaryops-dev-FeedbackFunctionDeploymentGroup \
  --profile canaryops \
  --region ap-south-1

# Verify live alias routing
aws lambda get-alias \
  --function-name canaryops-dev-FeedbackFunction-<SUFFIX> \
  --name live \
  --profile canaryops \
  --region ap-south-1
```

### 7. CloudWatch Monitoring and Automatic Rollback

- `FeedbackFunction` in [infrastructure/template.yaml](infrastructure/template.yaml) uses `AutoPublishAlias: live` and `DeploymentPreference: Type: Canary10Percent5Minutes`.
- `FeedbackCanaryErrorAlarm` (`canaryops-dev-FeedbackCanaryErrors`) monitors `AWS/Lambda` `Errors` on `${FeedbackFunction}:live` (`Sum >= 1` over 1-minute period).
- During the 5-minute 10% canary window, if `FeedbackCanaryErrorAlarm` enters `ALARM` state, CodeDeploy automatically halts traffic shifting and rolls the `live` alias back to the previous stable Lambda version.
- Inspect alarm state and Lambda logs:

```bash
aws cloudwatch describe-alarms \
  --alarm-names canaryops-dev-FeedbackCanaryErrors \
  --profile canaryops \
  --region ap-south-1
```

### 8. Cost Optimization & Cleanup

- Uses `BUILD_GENERAL1_SMALL` (billed per build minute only when triggered), CodePipeline V1, PAY_PER_REQUEST DynamoDB, and 14-day S3 lifecycle expiry on pipeline artifacts.
- To delete **only** the CI/CD pipeline resources while keeping the `canaryops-dev` application stack intact:

```bash
# Empty the pipeline artifact bucket first
aws s3 rm s3://campusvoice-pipeline-artifacts-692477674154-ap-south-1 --recursive --profile canaryops --region ap-south-1

# Delete the pipeline stack
aws cloudformation delete-stack \
  --stack-name canaryops-pipeline \
  --profile canaryops \
  --region ap-south-1
```
