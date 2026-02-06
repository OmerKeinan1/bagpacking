# Workload Identity Federation Setup for GitHub Actions

Your organization has policies preventing service account key creation (good security practice!). Instead, we'll use **Workload Identity Federation** - which is more secure and doesn't require storing secrets.

---

## Option 1: Manual Setup via GCP Console (Recommended)

### Step 1: Complete Workload Identity Pool Setup

1. Go to [Workload Identity Federation](https://console.cloud.google.com/iam-admin/workload-identity-pools?project=project-8568f816-0751-40ec-a95)

2. You should see the pool `github-actions-pool` (already created)

3. Click on `github-actions-pool` → **Grant Access** → **Add Provider**

4. Fill in the provider details:
   - **Provider name:** `github-provider`
   - **Provider type:** OIDC
   - **Issuer (URL):** `https://token.actions.githubusercontent.com`
   - **Allowed audiences:** Leave as default (`Default audience`)

5. **Configure provider attributes:**
   - **Attribute mapping:**
     ```
     google.subject -> assertion.sub
     attribute.actor -> assertion.actor
     attribute.repository -> assertion.repository
     ```
   
   - **Attribute conditions** (if required by your org policy):
     ```
     assertion.repository == "OmerKeinan1/bagpacking"
     ```

6. Click **Save**

### Step 2: Grant Service Account Access

1. Still in the Workload Identity Pool page, click **Grant Access**

2. Select:
   - **Service Account:** `github-actions@project-8568f816-0751-40ec-a95.iam.gserviceaccount.com`
   - **Select principals:**
     - Repository: `OmerKeinan1/bagpacking`
     - Or custom: `attribute.repository/OmerKeinan1/bagpacking`

3. Click **Save**

4. **Download the configuration file** (JSON) - this contains the Workload Identity Provider resource name

### Step 3: Get Workload Identity Provider Name

From the downloaded config or from the console:

```bash
# Should look like:
projects/730071931929/locations/global/workloadIdentityPools/github-actions-pool/providers/github-provider
```

Copy this - we'll need it for GitHub Actions!

---

## Option 2: Request Admin to Create Service Account Key

If Workload Identity Federation is too complex, ask your GCP admin to:

1. Temporarily disable the org policy `constraints/iam.disableServiceAccountKeyCreation`
2. Create a key for `github-actions@project-8568f816-0751-40ec-a95.iam.gserviceaccount.com`
3. Re-enable the policy

Then follow the original setup in `GITHUB_ACTIONS_SETUP.md`.

---

## Update GitHub Actions Workflows

Once Workload Identity Federation is set up, update the workflows:

### Update `deploy-production.yml`

Replace the auth step:

```yaml
- name: Authenticate to Google Cloud
  uses: google-github-actions/auth@v2
  with:
    workload_identity_provider: 'projects/730071931929/locations/global/workloadIdentityPools/github-actions-pool/providers/github-provider'
    service_account: 'github-actions@project-8568f816-0751-40ec-a95.iam.gserviceaccount.com'
```

### Update `pull-request.yml`

Same change for the build-docker-images job (if it needs GCP access in the future).

### Update `rollback.yml`

Same authentication change.

---

## Test the Setup

### 1. Create a Test PR

```bash
git checkout -b test/workload-identity
echo "# Test Workload Identity" > test-wif.md
git add test-wif.md
git commit -m "Test: Workload Identity Federation"
git push origin test/workload-identity
```

### 2. Open PR on GitHub

The PR CI workflow should run and pass (it doesn't need GCP access yet).

### 3. Merge and Watch Deployment

After merging, the production deployment workflow should:
- Authenticate via Workload Identity Federation
- Build and push Docker images
- Deploy to GKE

### 4. Check Workflow Logs

If authentication fails, check:
- Workload Identity Provider name is correct
- Service account has proper IAM bindings
- Repository name matches exactly

---

## Benefits of Workload Identity Federation

✅ **More Secure**
- No long-lived keys to manage
- No secrets stored in GitHub
- Automatic key rotation by Google

✅ **Better Compliance**
- Meets org security policies
- Audit trail built-in
- Principle of least privilege

✅ **Easier Management**
- No key expiration to worry about
- No key rotation needed
- Centralized access control

---

## Troubleshooting

### Error: "Workload Identity Pool not found"

Check the provider name is correct:
```bash
gcloud iam workload-identity-pools providers describe github-provider \
  --project=project-8568f816-0751-40ec-a95 \
  --location=global \
  --workload-identity-pool=github-actions-pool \
  --format="value(name)"
```

### Error: "Permission denied"

Verify service account has correct roles:
```bash
gcloud projects get-iam-policy project-8568f816-0751-40ec-a95 \
  --flatten="bindings[].members" \
  --filter="bindings.members:github-actions@project-8568f816-0751-40ec-a95.iam.gserviceaccount.com"
```

Should show:
- `roles/storage.admin`
- `roles/container.developer`
- `roles/iam.serviceAccountUser`

### Error: "Attribute condition not met"

Your org policy requires attribute conditions. Update the provider to include:
```
assertion.repository == "OmerKeinan1/bagpacking"
```

---

## Current Status

✅ Service Account created: `github-actions@project-8568f816-0751-40ec-a95.iam.gserviceaccount.com`

✅ IAM Roles granted:
- `roles/storage.admin` (for GCR)
- `roles/container.developer` (for GKE)
- `roles/iam.serviceAccountUser` (for impersonation)

✅ Workload Identity Pool created: `github-actions-pool`

✅ Service Account binding created for repository `OmerKeinan1/bagpacking`

⏳ Workload Identity Provider: Needs manual creation via console

---

## Quick Reference

**Project ID:** `project-8568f816-0751-40ec-a95`  
**Project Number:** `730071931929`  
**Service Account:** `github-actions@project-8568f816-0751-40ec-a95.iam.gserviceaccount.com`  
**WI Pool:** `github-actions-pool`  
**WI Provider:** `github-provider` (needs creation)  
**Repository:** `OmerKeinan1/bagpacking`

**Console URLs:**
- [Workload Identity Pools](https://console.cloud.google.com/iam-admin/workload-identity-pools?project=project-8568f816-0751-40ec-a95)
- [Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts?project=project-8568f816-0751-40ec-a95)
- [IAM Permissions](https://console.cloud.google.com/iam-admin/iam?project=project-8568f816-0751-40ec-a95)

---

**Need Help?** Check the [Google Cloud docs on Workload Identity Federation with GitHub](https://cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines)
