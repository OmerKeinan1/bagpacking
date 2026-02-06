# GitHub Actions CI/CD Setup Guide

This guide explains how to set up GitHub Actions for automated CI/CD deployment of Pack Pals.

---

## Overview

Pack Pals uses a modern CI/CD pipeline with GitHub Actions:

1. **Pull Request CI** - Runs tests and builds on every PR
2. **Production Deployment** - Automatically deploys to production on push to `main`
3. **Rollback** - Manual workflow to rollback to previous versions

---

## Workflow Architecture

```
Pull Request → PR CI Workflow → Build & Test → Manual Review → Merge
                                                                  ↓
                                                            Push to main
                                                                  ↓
                                              Production Deployment Workflow
                                                                  ↓
                                    Build Images → Push to GCR → Deploy to GKE
                                                                  ↓
                                                        Health Checks → ✅ Live
```

---

## Required GitHub Secrets

### 1. GCP Service Account Key

**Secret Name:** `GCP_SA_KEY`

**Purpose:** Authenticates GitHub Actions to:
- Push Docker images to GCR
- Deploy to GKE cluster
- Manage Kubernetes resources

**How to Create:**

1. **Create a Service Account:**
```bash
# Set project
gcloud config set project project-8568f816-0751-40ec-a95

# Create service account
gcloud iam service-accounts create github-actions \
  --display-name="GitHub Actions CI/CD" \
  --description="Service account for GitHub Actions workflows"

# Get the email
SA_EMAIL="github-actions@project-8568f816-0751-40ec-a95.iam.gserviceaccount.com"
```

2. **Grant Required Roles:**
```bash
# Storage Admin (for GCR)
gcloud projects add-iam-policy-binding project-8568f816-0751-40ec-a95 \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/storage.admin"

# Kubernetes Engine Developer
gcloud projects add-iam-policy-binding project-8568f816-0751-40ec-a95 \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/container.developer"

# Service Account User (to act as node SA)
gcloud projects add-iam-policy-binding project-8568f816-0751-40ec-a95 \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/iam.serviceAccountUser"
```

3. **Create and Download Key:**
```bash
# Create JSON key
gcloud iam service-accounts keys create github-actions-key.json \
  --iam-account="${SA_EMAIL}"

# Display the key (copy this)
cat github-actions-key.json
```

4. **Add to GitHub:**
   - Go to: https://github.com/OmerKeinan1/bagpacking/settings/secrets/actions
   - Click **New repository secret**
   - Name: `GCP_SA_KEY`
   - Value: Paste the entire JSON key
   - Click **Add secret**

⚠️ **Security:** Delete the local key file after adding to GitHub:
```bash
rm github-actions-key.json
```

---

## GitHub Environment Setup

### Production Environment

1. Go to: https://github.com/OmerKeinan1/bagpacking/settings/environments
2. Click **New environment**
3. Name: `production`
4. Click **Configure environment**
5. **Protection rules:**
   - ✅ **Required reviewers:** Add yourself (optional, for manual approval before deploy)
   - ✅ **Wait timer:** 0 minutes (or 5 for extra safety)
   - ⬜ **Allow administrators to bypass** (your choice)
6. **Environment secrets:** None needed (uses repository secrets)
7. **Deployment branches:** Only `main`

This adds a manual approval gate before production deployments.

---

## Workflows Explained

### 1. Pull Request CI (`pull-request.yml`)

**Triggered by:** Opening, updating, or reopening a PR to `main`

**Steps:**
1. Check for `[skip ci]` in PR title/body
2. Lint and test server code
3. Lint and test UI code
4. Build Docker images (without pushing)
5. Report success/failure

**Skip CI:** Add `[skip ci]` to PR title or description to skip checks (e.g., for doc-only changes)

**Concurrency:** Cancels previous runs for same PR if new commits are pushed

### 2. Production Deployment (`deploy-production.yml`)

**Triggered by:** Push to `main` branch (after PR merge)

**Steps:**
1. Build Docker images for both server and UI
2. Tag images with commit SHA (e.g., `abc1234`) and `latest`
3. Push images to GCR (`gcr.io/project-8568f816-0751-40ec-a95`)
4. Wait for manual approval (if required reviewers configured)
5. Deploy to GKE using Helm
6. Wait for pods to be ready
7. Run health checks
8. Report success/failure

**Environment Variables:**
- Server image includes standard Prisma/NestJS build
- UI image includes:
  - `NEXT_PUBLIC_API_URL=http://packpartner-server:3001`
  - `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-1CDW6R0RN2`

**Concurrency:** Only one production deployment at a time (no cancellation)

**Ignores:** Markdown files, docs, `.gitignore` changes

### 3. Rollback (`rollback.yml`)

**Triggered by:** Manual workflow dispatch only

**Inputs:**
- `server_tag`: Image tag to rollback to (e.g., `abc1234` or `latest`)
- `ui_tag`: Image tag to rollback to
- `reason`: Description of why rollback is needed

**Steps:**
1. Verify images exist in GCR
2. Wait for manual approval
3. Deploy specified versions using Helm
4. Wait for pods to be ready
5. Run health checks
6. Report summary

**When to Use:**
- Production bug discovered after deployment
- Performance regression
- Breaking change in latest deployment

**How to Rollback:**
1. Find previous working version:
   ```bash
   # List recent server images
   gcloud container images list-tags gcr.io/project-8568f816-0751-40ec-a95/packpartner-server --limit=10
   
   # List recent UI images
   gcloud container images list-tags gcr.io/project-8568f816-0751-40ec-a95/packpartner-ui --limit=10
   ```

2. Go to: https://github.com/OmerKeinan1/bagpacking/actions/workflows/rollback.yml
3. Click **Run workflow**
4. Enter tags and reason
5. Confirm rollback

---

## Workflow Status Badges

Add these to your README.md:

```markdown
[![Deploy to Production](https://github.com/OmerKeinan1/bagpacking/actions/workflows/deploy-production.yml/badge.svg)](https://github.com/OmerKeinan1/bagpacking/actions/workflows/deploy-production.yml)

[![Pull Request CI](https://github.com/OmerKeinan1/bagpacking/actions/workflows/pull-request.yml/badge.svg)](https://github.com/OmerKeinan1/bagpacking/actions/workflows/pull-request.yml)
```

---

## Deployment Process

### Normal Flow

1. **Create PR:**
   ```bash
   git checkout -b feature/my-feature
   # Make changes
   git commit -m "Add new feature"
   git push origin feature/my-feature
   ```

2. **PR CI runs automatically:**
   - Lints code
   - Runs tests
   - Builds Docker images
   - Reports status on PR

3. **Review and merge:**
   - Review code
   - Check CI status (must be green)
   - Merge PR to `main`

4. **Production deployment runs automatically:**
   - Builds and pushes images
   - Waits for approval (if configured)
   - Deploys to GKE
   - Runs health checks
   - Reports success

5. **Verify:**
   - Check https://pack-pals.com
   - Monitor Google Analytics
   - Check logs if needed

### Hotfix Flow

For urgent fixes that skip PR:

1. **Create fix on main:**
   ```bash
   git checkout main
   git pull origin main
   # Make urgent fix
   git commit -m "Hotfix: Critical bug fix"
   git push origin main
   ```

2. **Deployment runs immediately**
   - No PR review
   - Automatic deployment to production
   - Use with caution!

3. **Create follow-up PR for tests/docs**

---

## Monitoring Deployments

### View Workflow Runs

Go to: https://github.com/OmerKeinan1/bagpacking/actions

Filter by workflow:
- All workflows
- Deploy to Production
- Pull Request CI
- Rollback Production

### Real-time Logs

Click on any workflow run to see:
- Each job's status
- Real-time logs
- Deployment duration
- Error messages

### Deployment History

```bash
# Get recent deployments
kubectl rollout history deployment/packpartner-server -n packpartner
kubectl rollout history deployment/packpartner-ui -n packpartner

# Get current image tags
kubectl get deployment packpartner-server -n packpartner -o jsonpath='{.spec.template.spec.containers[0].image}'
kubectl get deployment packpartner-ui -n packpartner -o jsonpath='{.spec.template.spec.containers[0].image}'
```

---

## Troubleshooting

### Deployment Fails: "unauthorized"

**Cause:** GCP service account doesn't have permissions

**Fix:**
```bash
SA_EMAIL="github-actions@project-8568f816-0751-40ec-a95.iam.gserviceaccount.com"

# Grant missing role
gcloud projects add-iam-policy-binding project-8568f816-0751-40ec-a95 \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/storage.admin"
```

### Deployment Fails: "Image not found"

**Cause:** Docker build didn't push to GCR

**Fix:**
1. Check workflow logs for build errors
2. Verify GCR authentication step succeeded
3. Manually check images:
   ```bash
   gcloud container images list --repository=gcr.io/project-8568f816-0751-40ec-a95
   ```

### Deployment Hangs at "Waiting for approval"

**Cause:** Production environment has required reviewers

**Fix:**
1. Go to workflow run page
2. Click **Review deployments**
3. Select **production**
4. Click **Approve and deploy**

### Health Checks Fail

**Cause:** Pods not starting correctly

**Fix:**
1. Check workflow logs for kubectl output
2. Manually inspect:
   ```bash
   kubectl get pods -n packpartner
   kubectl describe pod <pod-name> -n packpartner
   kubectl logs <pod-name> -n packpartner
   ```
3. Common issues:
   - Database connection (check secret)
   - Image pull errors (check GCR permissions)
   - Startup crashes (check application logs)

### Rollback Needed

**Issue:** Bad deployment in production

**Immediate Action:**
1. Go to Actions → Rollback Production
2. Run workflow with previous good tags
3. Enter reason: "Production issue: [description]"
4. Monitor rollback completion

**Post-Rollback:**
1. Investigate root cause
2. Create fix in new PR
3. Test thoroughly before merge
4. Deploy fix

---

## Best Practices

### 1. Always Use PRs

- Create feature branches
- Open PR for review
- Wait for CI to pass
- Get code review
- Then merge

### 2. Small, Focused Commits

- One logical change per commit
- Clear commit messages
- Easy to rollback if needed

### 3. Monitor Deployments

- Watch GitHub Actions during deploy
- Check pack-pals.com after deploy
- Monitor Google Analytics for errors
- Check Kubernetes logs if issues

### 4. Tag Releases

```bash
# After successful deployment
git tag -a v1.0.0 -m "Release v1.0.0: [description]"
git push origin v1.0.0
```

### 5. Keep Dependencies Updated

- Regular `npm audit` checks
- Update Node.js version in workflows
- Keep actions versions current

### 6. Test Locally First

```bash
# Test server
cd server
npm run lint
npm run build
npm run test

# Test UI
cd ui
npm run lint
npm run build

# Test Docker builds
docker build -t test-server ./server
docker build -t test-ui ./ui
```

---

## Security Considerations

### Secrets Management

- ✅ Never commit secrets to git
- ✅ Use GitHub Secrets for sensitive data
- ✅ Rotate service account keys regularly (every 90 days)
- ✅ Use least privilege principle for SA roles
- ✅ Enable GitHub secret scanning

### Branch Protection

Recommended settings for `main` branch:

1. Go to: Settings → Branches → Branch protection rules
2. Add rule for `main`:
   - ✅ Require pull request before merging
   - ✅ Require status checks to pass (select "CI Result")
   - ✅ Require branches to be up to date
   - ✅ Require conversation resolution
   - ⬜ Allow force pushes: **NEVER**
   - ⬜ Allow deletions: **NEVER**

### Audit Trail

- All deployments logged in GitHub Actions
- Service account usage logged in GCP
- Kubernetes events logged
- Review logs regularly

---

## Migration from Old Workflows

### Old Workflows (Deprecated)

- `ci.yml` - Replaced by `pull-request.yml`
- `deploy.yml` - Replaced by `deploy-production.yml`

### Migration Steps

1. ✅ Create GCP service account and key
2. ✅ Add `GCP_SA_KEY` secret to GitHub
3. ✅ Configure production environment (optional)
4. Test new workflow:
   - Create test PR
   - Verify PR CI runs
   - Merge to main
   - Verify production deployment
5. Once confirmed working, delete old workflows

---

## Quick Reference

### Common Commands

```bash
# View workflow runs
gh run list

# View specific run details
gh run view <run-id>

# Re-run failed workflow
gh run rerun <run-id>

# Trigger manual deployment (if needed)
gh workflow run deploy-production.yml

# Trigger rollback
gh workflow run rollback.yml
```

### Important Links

- **GitHub Actions:** https://github.com/OmerKeinan1/bagpacking/actions
- **GCP Console:** https://console.cloud.google.com/kubernetes/workload?project=project-8568f816-0751-40ec-a95
- **GCR Images:** https://console.cloud.google.com/gcr/images/project-8568f816-0751-40ec-a95
- **Application:** https://pack-pals.com
- **API Health:** https://pack-pals.com/api/health/liveness

---

## Support

If you encounter issues:

1. Check workflow logs in GitHub Actions
2. Review this documentation
3. Check GCP console for GKE/GCR issues
4. Consult `CONTEXT.md` for architecture details
5. Check Kubernetes logs: `kubectl logs -n packpartner <pod-name>`

---

**Last Updated:** February 5, 2026  
**Maintained by:** Omer Keinan (omerkeinan8@gmail.com)
