# Serverless Project Templates

## Overview
This repository provides a collection of **modular serverless project templates** designed for rapid deployment on AWS.  
Each template bundles together consistent **infrastructure (Terraform)**, **CI/CD workflows (GitHub Actions)**, and **project scaffolds (Golang, Node.js, Puppeteer)**.

Templates support both **serverless** and **containerized** deployment modes, covering:
- **Lambda Functions** (Golang / Node.js)
- **Serverless APIs** (API Gateway + Lambda)
- **Scheduled Jobs** (EventBridge + Lambda / ECS)
- **Automation Jobs** (Puppeteer + Headless Chromium)

Each configuration is fully described in `project-template.yaml` for use by the CLI or automation agents that generate environment-ready projects.

---

## Repository Structure
.
├── project-template.yaml # Declarative definitions for all project types
├── workflows/ # Reusable GitHub Action workflows
│ ├── serverless/ # Lambda-based CI/CD workflows
│ │ ├── golang/ # Golang Lambda pipelines
│ │ └── nodejs/ # Node.js Lambda pipelines
│ ├── containerized/ # Docker/ECS-based build and deploy workflows
│ └── scheduled/ # EventBridge-triggered workflows
│
├── infra/ # Terraform infrastructure modules
│ ├── common/ # Shared state, IAM, and S3 backend definitions
│ ├── lambda/ # Lambda deployment configurations
│ │ ├── serverless/ # Zip-based Lambdas
│ │ └── containerized/ # Containerized Lambdas (ECR)
│ ├── api/ # API Gateway or ALB integrations
│ ├── scheduler/ # EventBridge Scheduler and CloudWatch configurations
│ └── config/ # Environment-specific tfvars
│
├── project/ # Application source templates
│ ├── golang/ # Golang Lambda and API scaffolds
│ ├── nodejs/ # Node.js Lambda and API scaffolds
│ ├── golang-container/ # Golang Docker-based templates
│ ├── nodejs-container/ # Node.js Docker-based templates
│ └── puppeteer/ # Headless Chromium automation
│
└── infra/modules/ # Terraform submodules (via Git submodule)

---

## Template Categories

### 🪶 Lambda (Serverless)
Lightweight AWS Lambda functions ideal for backend logic, automation tasks, or microservices.  
**Use for:** Event-driven functions, webhooks, or API handlers without OS-level dependencies.

### 🧱 Lambda (Containerized)
Lambda functions packaged as Docker images for advanced workloads.  
**Use for:** Custom runtimes, ML inference, Puppeteer, or dependencies exceeding the ZIP size limit.

### 🌐 API (Serverless / Containerized)
Full REST or gRPC APIs, deployable via Lambda (API Gateway) or ECS/Fargate.  
**Use for:** Backend services, public APIs, or internal systems needing scalability and minimal ops.

### ⏰ Scheduled Jobs
Recurring jobs triggered via **AWS EventBridge** or **AWS Scheduler**.  
Available in both Lambda and ECS/Fargate forms.  
**Use for:** Background ETL, nightly cleanup, periodic syncs, and monitoring.

### 🤖 Puppeteer Automation
Containerized headless Chromium jobs for scraping, data collection, and automated browser tasks.  
**Use for:** Scheduled visual tests, site checks, or document generation.

---

## CI/CD Workflows

Each template includes preconfigured **GitHub Actions** under `.github/workflows/` generated from reusable definitions in the `workflows/` directory.

| Workflow Type | Path | Purpose |
|----------------|------|----------|
| Serverless | `workflows/serverless/...` | Deploy Lambda directly using ZIP packages |
| Containerized | `workflows/containerized/...` | Build, tag, and push Docker images to ECR |
| Scheduled | `workflows/scheduled/...` | Automate recurring jobs and triggers |

**Common Workflow Features:**
- Semantic version tagging (`create-semantic-tag`)
- Multi-environment deployment (preprod → production)
- ECR build and push
- Terraform plan/apply with locking
- Rollback on failure

---

## Infrastructure Standards

Terraform modules define reusable infrastructure blocks.  
Each template references these modules through:

- `infra/common/` → shared remote state, backend, and IAM roles  
- `infra/lambda/` → Lambda runtime and permissions  
- `infra/api/` → API Gateway
- `infra/scheduler/` → EventBridge configuration  
- `infra/config/${environment}.tfvars` → environment-specific variables  

All projects depend on pinned Terraform submodules located at:
infra/modules/
└── (git submodule: https://github.com/algebananazzzzz/terraform-modules
)

---

## Project Layouts

Each project scaffold includes:
- **Entry point** (`main.go`, `index.js`, or equivalent)
- **Infrastructure link** (`infra/` directory co-located)
- **Local development files** (`Dockerfile`, `Makefile`, etc.)
- **CI/CD compatibility** (auto-matched workflow IDs)

| Runtime | Template Folder | Description |
|----------|----------------|--------------|
| Golang | `project/golang/` | Minimal Lambda or API project |
| Node.js | `project/nodejs/` | Express/handler-based function |
| Golang (Containerized) | `project/golang-container/` | Docker-ready service |
| Node.js (Containerized) | `project/nodejs-container/` | Node.js service running on ECS |
| Puppeteer | `project/puppeteer/` | Browser automation and scraping job |

---

## Conventions

### Naming
- Template IDs follow `<category>-<language>(-containerized)`
- Workflows named `single-env` or `multi-env` for clarity
- Environment keys are standardized: `preprod`, `production`

### Branching
- `main` → production deploys  
- `preprod` → release candidates / staging deploys  
- `feature/*` → development branches (build/test only)

### Semantic Tagging
All containerized workflows use semantic versioning (e.g. `v1.2.3-beta` → `v1.2.3` upon promotion).  
Tags are automatically created by `create-semantic-tag.yml`.

### Contribution Guidelines
Keep templates atomic — no cross-referencing between project folders.

Use consistent paths (infra/, workflows/, project/).

Pin submodule versions (update ref only after tested).

Add new templates by extending project-template.yaml — follow the same field schema.

Commit format: use Conventional Commits (feat:, fix:, chore:).

Security & Best Practices

Store credentials and Terraform variables in GitHub Secrets or AWS Parameter Store.

Never commit .tfstate, .env, or AWS keys.

Each workflow assumes least-privilege IAM defined in infra/common/iam.tf.

When adding new dependencies, prefer pinned versions in Dockerfiles and go.mod / package.json.

### License

© 2025 Algebananazzzzz.
Released under the MIT License.