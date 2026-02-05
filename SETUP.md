# PackPartner - Setup Guide

## Quick Start (Local Development)

### 1. Start Database

```bash
docker-compose up -d
```

This starts PostgreSQL on port 5433.

### 2. Setup Server

```bash
cd server

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Seed database with templates
npm run db:seed

# Start development server
npm run start:dev
```

Server will run on http://localhost:3001

### 3. Setup UI

```bash
cd ui

# Install dependencies
npm install

# Start development server
npm run dev
```

UI will run on http://localhost:3000

### 4. Test the App

Open http://localhost:3000 and create a packing list!

---

## GCP Setup (Required for AI Features)

### 1. Create GCP Projects

```bash
# Development
gcloud projects create packpartner-dev
gcloud config set project packpartner-dev

# Production
gcloud projects create packpartner-prod
```

### 2. Enable APIs

```bash
gcloud services enable \
  compute.googleapis.com \
  container.googleapis.com \
  sqladmin.googleapis.com \
  aiplatform.googleapis.com
```

### 3. Configure Vertex AI

Update `server/.env`:

```bash
VERTEX_AI_PROJECT=packpartner-dev
VERTEX_AI_LOCATION=us-central1
VERTEX_AI_MODEL=gemini-2.0-flash
```

### 4. Authenticate

```bash
gcloud auth application-default login
```

---

## GKE Deployment

### 1. Create GKE Clusters

```bash
# Dev cluster (US)
gcloud container clusters create packpartner-dev-cluster \
  --zone us-central1-a \
  --num-nodes 2 \
  --machine-type n1-standard-2 \
  --enable-autoscaling --min-nodes 1 --max-nodes 5 \
  --workload-pool=packpartner-dev.svc.id.goog

# Prod cluster (EU)  
gcloud container clusters create packpartner-prod-cluster \
  --region europe-west1 \
  --num-nodes 2 \
  --machine-type n1-standard-2 \
  --enable-autoscaling --min-nodes 2 --max-nodes 10 \
  --workload-pool=packpartner-prod.svc.id.goog
```

### 2. Create Cloud SQL Instance

```bash
# Dev
gcloud sql instances create packpartner-dev-db \
  --database-version=POSTGRES_16 \
  --tier=db-f1-micro \
  --region=us-central1

# Prod
gcloud sql instances create packpartner-prod-db \
  --database-version=POSTGRES_16 \
  --tier=db-g1-small \
  --region=europe-west1
```

### 3. Setup Secrets with SOPS

```bash
# Create KMS keyring and key
gcloud kms keyrings create sops --location global
gcloud kms keys create sops-key \
  --location global \
  --keyring sops \
  --purpose encryption

# Create environment file
cp chart/packpartner/charts/server/.env.dev.example chart/packpartner/charts/server/.env.dev

# Edit with real values
nano chart/packpartner/charts/server/.env.dev

# Encrypt with SOPS
sops -e chart/packpartner/charts/server/.env.dev > chart/packpartner/charts/server/.env.dev.encrypted

# Delete unencrypted file
rm chart/packpartner/charts/server/.env.dev
```

### 4. Build and Push Images

```bash
# Configure Docker for GCR
gcloud auth configure-docker gcr.io

# Build and push
docker build -t gcr.io/packpartner-dev/packpartner-server:v1.0.0 ./server
docker build -t gcr.io/packpartner-dev/packpartner-ui:v1.0.0 ./ui

docker push gcr.io/packpartner-dev/packpartner-server:v1.0.0
docker push gcr.io/packpartner-dev/packpartner-ui:v1.0.0
```

### 5. Deploy with Helm

```bash
# Get cluster credentials
gcloud container clusters get-credentials packpartner-dev-cluster --zone us-central1-a

# Install/upgrade
helm upgrade --install packpartner ./chart/packpartner \
  --namespace packpartner \
  --create-namespace \
  --values chart/packpartner/values.dev.yaml \
  --set server.image.tag=v1.0.0 \
  --set ui.image.tag=v1.0.0 \
  --wait
```

---

## CI/CD Setup

### Required GitHub Secrets

| Secret | Description |
|--------|-------------|
| `GCP_SA_KEY_DEV` | Service account key for dev project |
| `GCP_SA_KEY_PROD` | Service account key for prod project |

### Service Account Creation

```bash
# Dev
gcloud iam service-accounts create github-actions \
  --display-name="GitHub Actions CI/CD"

gcloud projects add-iam-policy-binding packpartner-dev \
  --member="serviceAccount:github-actions@packpartner-dev.iam.gserviceaccount.com" \
  --role="roles/container.developer"

gcloud projects add-iam-policy-binding packpartner-dev \
  --member="serviceAccount:github-actions@packpartner-dev.iam.gserviceaccount.com" \
  --role="roles/storage.admin"

gcloud iam service-accounts keys create key.json \
  --iam-account=github-actions@packpartner-dev.iam.gserviceaccount.com
```

Add the contents of `key.json` to GitHub Secrets as `GCP_SA_KEY_DEV`.

### Workflow Triggers

- **Push to `develop`** → Deploy to dev environment
- **Push to `main`** → Deploy to prod environment
- **Pull requests** → Run tests only

---

## Database Migrations

### Development

```bash
cd server
npx prisma migrate dev --name description_of_change
```

### Production

Migrations run automatically via Helm pre-install hook, or manually:

```bash
npx prisma migrate deploy
```

---

## Troubleshooting

### Database Connection Issues

Check connection string:
```bash
cd server && cat .env | grep DATABASE_URL
```

Test connection:
```bash
docker exec -it packpartner-postgres psql -U packpartner -d packpartner
```

### AI Not Working

Vertex AI requires:
1. GCP project with AI Platform API enabled
2. Application Default Credentials configured
3. Valid `VERTEX_AI_PROJECT` in `.env`

Test AI setup:
```bash
gcloud auth application-default login
gcloud config set project packpartner-dev
```

### Build Failures

Clear caches:
```bash
# Server
cd server && rm -rf dist node_modules && npm install && npm run build

# UI
cd ui && rm -rf .next node_modules && npm install && npm run build
```

---

## Production Checklist

- [ ] GCP projects created (dev + prod)
- [ ] GKE clusters provisioned
- [ ] Cloud SQL instances created
- [ ] Vertex AI API enabled
- [ ] SOPS encryption configured
- [ ] Secrets encrypted and committed
- [ ] GitHub Actions secrets added
- [ ] DNS configured for domains
- [ ] SSL certificates provisioned
- [ ] Monitoring and alerts set up

---

## Monitoring

### Health Checks

- Liveness: `http://SERVER/api/health/liveness`
- Readiness: `http://SERVER/api/health/readiness`

### Logs

```bash
# Server logs
kubectl logs -n packpartner -l app.kubernetes.io/name=server --tail=100 -f

# UI logs
kubectl logs -n packpartner -l app.kubernetes.io/name=ui --tail=100 -f
```

### Prisma Studio (Database GUI)

```bash
cd server && npx prisma studio
```

Opens at http://localhost:5555
