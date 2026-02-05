# PackPals Deployment Guide

This guide covers the complete deployment process for PackPals to Google Cloud Platform (GKE).

## Prerequisites

- GCP Account with billing enabled
- Domain: `pack-pals.com` (purchased)
- GCP Project ID: `project-8568f816-0751-40ec-a95`
- Tools installed:
  - `gcloud` CLI
  - `kubectl`
  - `helm`
  - `docker`
  - `sops` (for secrets management)

## Deployment Steps

### 1. Infrastructure Setup

Run the infrastructure setup script to create all required GCP resources:

```bash
./scripts/setup-infrastructure.sh
```

This script will:
- Enable required GCP APIs
- Create service accounts for dev and prod
- Grant IAM roles (Cloud SQL Client, Vertex AI User)
- Configure Workload Identity
- Reserve static IP addresses
- Create managed SSL certificates

**Output:** You'll receive the static IP addresses for DNS configuration.

### 2. Configure DNS

Add the following A records at your domain registrar (e.g., GoDaddy, Namecheap):

```
dev.pack-pals.com     A    <dev-ip-address>
pack-pals.com         A    <prod-ip-address>
www.pack-pals.com     A    <prod-ip-address>
```

**Wait 10-60 minutes** for SSL certificates to provision after DNS propagation.

Check certificate status:
```bash
gcloud compute ssl-certificates list --global
```

### 3. Create Cloud SQL Databases

Run the database setup script:

```bash
./scripts/setup-databases.sh
```

This script will:
- Create Cloud SQL PostgreSQL instances for dev and prod
- Create databases and users
- Generate secure passwords

**Important:** Save the database passwords displayed in the output!

### 4. Configure Secrets

Add the database URLs and other secrets to SOPS-encrypted files:

```bash
# Dev secrets
cd server/secrets
sops dev.enc.yaml
```

Add:
```yaml
DATABASE_URL: postgresql://packpartner:<password>@localhost:5432/packpartner
VERTEX_AI_PROJECT: packpartner-dev
VERTEX_AI_LOCATION: us-central1
```

```bash
# Prod secrets
sops prod.enc.yaml
```

Add:
```yaml
DATABASE_URL: postgresql://packpartner:<password>@localhost:5432/packpartner
VERTEX_AI_PROJECT: packpartner-prod
VERTEX_AI_LOCATION: europe-west1
```

### 5. Run Database Migrations

Connect to each database and run migrations:

```bash
# Dev
export DATABASE_URL='postgresql://packpartner:<password>@<connection-name>/packpartner'
cd server
npx prisma migrate deploy
npm run db:seed  # Optional: seed with initial data
```

Repeat for production.

### 6. Deploy Application

Deploy to development:
```bash
./scripts/deploy.sh dev
```

Deploy to production:
```bash
./scripts/deploy.sh prod
```

The deployment script will:
- Build Docker images for server and UI
- Push images to GCR
- Deploy using Helm
- Show deployment status

### 7. Verify Deployment

Check that all pods are running:
```bash
kubectl get pods -n default
```

Check service endpoints:
```bash
kubectl get svc -n default
kubectl get ingress -n default
```

View logs:
```bash
# Server logs
kubectl logs -l app=server --tail=100 -f

# UI logs
kubectl logs -l app=ui --tail=100 -f
```

### 8. Access Application

- **Development:** https://dev.pack-pals.com
- **Production:** https://pack-pals.com

## Post-Deployment Tasks

### Monitor SSL Certificate Provisioning

```bash
gcloud compute ssl-certificates describe packpartner-dev-cert --global
gcloud compute ssl-certificates describe packpartner-prod-cert --global
```

Wait until status shows `ACTIVE`.

### Set Up Monitoring (Optional)

1. Enable Cloud Monitoring:
```bash
gcloud services enable monitoring.googleapis.com
```

2. Create uptime checks in GCP Console for:
   - https://dev.pack-pals.com/api/health/readiness
   - https://pack-pals.com/api/health/readiness

### Configure Backups

Cloud SQL backups are already configured:
- Daily automated backups at 3:00 AM
- Maintenance window: Sundays at 4:00 AM

## Troubleshooting

### Pods not starting
```bash
kubectl describe pod <pod-name>
kubectl logs <pod-name>
```

### Database connection issues
- Verify Cloud SQL proxy sidecar is running
- Check Workload Identity configuration
- Verify service account has `roles/cloudsql.client`

### SSL certificate not provisioning
- Verify DNS is pointing to correct IP
- Wait 10-60 minutes after DNS configuration
- Check certificate status: `gcloud compute ssl-certificates describe <cert-name> --global`

### Application errors
- Check logs: `kubectl logs -l app=server --tail=200`
- Verify environment variables are set correctly
- Check secrets are properly encrypted and mounted

## Rollback

To rollback to a previous version:

```bash
helm rollback packpartner <revision> -n default
```

List revisions:
```bash
helm history packpartner -n default
```

## CI/CD Pipeline

GitHub Actions workflows are configured in `.github/workflows/`:
- `deploy-dev.yml` - Deploys to dev on push to `main`
- `deploy-prod.yml` - Deploys to prod on push to `release/*` branches

Ensure these secrets are set in GitHub:
- `GCP_PROJECT_ID`
- `GCP_SA_KEY` (service account key with deployment permissions)
- `SOPS_AGE_KEY` (for decrypting secrets)

## Security Checklist

- ✅ Workload Identity configured (no service account keys)
- ✅ Cloud SQL private IP (no public access)
- ✅ Rate limiting enabled
- ✅ HSTS headers in production
- ✅ Request body size limits
- ✅ CORS properly configured
- ✅ Secrets encrypted with SOPS
- ✅ Non-root containers
- ✅ PodDisruptionBudget for production

## Support

For issues or questions:
- Check logs: `kubectl logs -l app=server -n default`
- Review Helm values: `helm get values packpartner -n default`
- GCP Console: https://console.cloud.google.com/

## Cost Optimization

**Development Environment:**
- Cloud SQL: db-f1-micro (~$10/month)
- GKE: 1 node pool, 1-3 nodes (~$75/month)
- Static IP: $0.01/hour (~$7/month)

**Production Environment:**
- Cloud SQL: db-n1-standard-1 (~$100/month)
- GKE: 2-5 nodes with autoscaling (~$150-300/month)
- Static IP: $0.01/hour (~$7/month)

**Cost Savings:**
- Use committed use discounts for GKE
- Enable GKE autopilot for better resource utilization
- Set up budget alerts in GCP Console
