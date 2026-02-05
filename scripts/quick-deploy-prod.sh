#!/bin/bash
set -e

# Quick Production Deployment Script
# Gets PackPals live on pack-pals.com ASAP

echo "🚀 PackPals Quick Production Deployment"
echo ""

PROJECT_ID="project-8568f816-0751-40ec-a95"
CLUSTER_NAME="packpartner-prod"
REGION="europe-west1"

# Step 1: Wait for cluster to be ready
echo "⏳ Waiting for GKE cluster to be ready..."
while true; do
    STATUS=$(gcloud container clusters describe ${CLUSTER_NAME} --region ${REGION} --project ${PROJECT_ID} --format="value(status)" 2>/dev/null || echo "NOT_FOUND")
    if [ "$STATUS" == "RUNNING" ]; then
        echo "✅ Cluster is ready!"
        break
    fi
    echo "   Status: ${STATUS} - waiting 30s..."
    sleep 30
done

# Step 2: Get cluster credentials
echo ""
echo "🔐 Getting cluster credentials..."
gcloud container clusters get-credentials ${CLUSTER_NAME} --region ${REGION} --project ${PROJECT_ID}

# Step 3: Create namespace
echo ""
echo "📦 Creating Kubernetes namespace..."
kubectl create namespace packpartner --dry-run=client -o yaml | kubectl apply -f -

# Step 4: Create database secrets (temporary - using connection name for now)
echo ""
echo "🔒 Creating Kubernetes secrets..."
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Secret
metadata:
  name: packpartner-server-env
  namespace: packpartner
type: Opaque
stringData:
  DATABASE_URL: "postgresql://packpartner:TEMP_PASSWORD@localhost:5432/packpartner"
  NODE_ENV: "production"
  PORT: "3001"
  VERTEX_AI_PROJECT: "packpartner-prod"
  VERTEX_AI_LOCATION: "europe-west1"
  CORS_ORIGINS: "https://pack-pals.com,https://www.pack-pals.com"
  RATE_LIMIT_TTL: "60"
  RATE_LIMIT_MAX: "50"
EOF

# Step 5: Build and push images
echo ""
echo "🏗️  Building Docker images..."
IMAGE_TAG=$(git rev-parse --short HEAD || echo "latest")

docker build -t gcr.io/project-8568f816-0751-40ec-a95/packpartner-server:${IMAGE_TAG} ./server
docker build -t gcr.io/project-8568f816-0751-40ec-a95/packpartner-ui:${IMAGE_TAG} \
  --build-arg NEXT_PUBLIC_API_URL=https://pack-pals.com \
  ./ui

echo "📤 Pushing images to GCR..."
gcloud auth configure-docker gcr.io --quiet
docker push gcr.io/project-8568f816-0751-40ec-a95/packpartner-server:${IMAGE_TAG}
docker push gcr.io/project-8568f816-0751-40ec-a95/packpartner-ui:${IMAGE_TAG}

# Step 6: Deploy with Helm
echo ""
echo "🚢 Deploying application with Helm..."
helm upgrade --install packpartner ./chart/packpartner \
  --namespace packpartner \
  --values chart/packpartner/values.prod.yaml \
  --set server.image.tag=${IMAGE_TAG} \
  --set ui.image.tag=${IMAGE_TAG} \
  --set server.image.repository=gcr.io/project-8568f816-0751-40ec-a95/packpartner-server \
  --set ui.image.repository=gcr.io/project-8568f816-0751-40ec-a95/packpartner-ui \
  --wait \
  --timeout 10m

# Step 7: Check deployment status
echo ""
echo "✅ Deployment complete!"
echo ""
echo "📊 Checking pod status..."
kubectl get pods -n packpartner

echo ""
echo "🌐 Checking ingress..."
kubectl get ingress -n packpartner

echo ""
echo "🎉 PackPals should be live at: https://pack-pals.com"
echo ""
echo "⚠️  Note: SSL certificate may take 10-60 minutes to provision"
echo "   Check status: gcloud compute ssl-certificates describe packpartner-prod-cert --global"
echo ""
echo "📝 Next steps:"
echo "   1. Wait for SSL certificate to be ACTIVE"
echo "   2. Update DATABASE_URL secret with real password once Cloud SQL is ready"
echo "   3. Run database migrations"
echo ""
