#!/bin/bash
set -e

# Quick Production Deployment Script
# Gets PackPals live on pack-pals.com ASAP

echo "🚀 PackPals Quick Production Deployment"
echo ""

# Check for required DATABASE_URL
if [ -z "$DATABASE_URL" ]; then
    echo "❌ Error: DATABASE_URL environment variable is required"
    echo "Usage: DATABASE_URL='postgresql://user:pass@localhost:5432/packpartner' ./scripts/quick-deploy-prod.sh"
    exit 1
fi

PROJECT_ID="project-8568f816-0751-40ec-a95"
CLUSTER_NAME="packpartner-cluster"
REGION="us-central1-a"

# Step 1: Wait for cluster to be ready
echo "⏳ Waiting for GKE cluster to be ready..."
while true; do
    STATUS=$(gcloud container clusters describe ${CLUSTER_NAME} --zone ${REGION} --project ${PROJECT_ID} --format="value(status)" 2>/dev/null || echo "NOT_FOUND")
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
gcloud container clusters get-credentials ${CLUSTER_NAME} --zone ${REGION} --project ${PROJECT_ID}

# Step 3: Create namespace
echo ""
echo "📦 Creating Kubernetes namespace..."
kubectl create namespace packpartner --dry-run=client -o yaml | kubectl apply -f -

# Step 4: Build and push images
echo ""
echo "🏗️  Building Docker images..."
IMAGE_TAG=$(git rev-parse --short HEAD || echo "latest")

docker build -t gcr.io/project-8568f816-0751-40ec-a95/packpartner-server:${IMAGE_TAG} ./server
docker build -t gcr.io/project-8568f816-0751-40ec-a95/packpartner-ui:${IMAGE_TAG} \
  --build-arg NEXT_PUBLIC_API_URL=https://pack-pals.com \
  --build-arg NEXT_PUBLIC_GA_MEASUREMENT_ID=G-1CDW6R0RN2 \
  ./ui

echo "📤 Pushing images to GCR..."
gcloud auth configure-docker gcr.io --quiet
docker push gcr.io/project-8568f816-0751-40ec-a95/packpartner-server:${IMAGE_TAG}
docker push gcr.io/project-8568f816-0751-40ec-a95/packpartner-ui:${IMAGE_TAG}

# Step 5: Deploy with Helm
echo ""
echo "🚢 Deploying application with Helm..."
helm upgrade --install packpartner ./chart/packpartner \
  --namespace packpartner \
  --values chart/packpartner/values.prod.yaml \
  --set server.image.tag=${IMAGE_TAG} \
  --set ui.image.tag=${IMAGE_TAG} \
  --set server.image.repository=gcr.io/project-8568f816-0751-40ec-a95/packpartner-server \
  --set ui.image.repository=gcr.io/project-8568f816-0751-40ec-a95/packpartner-ui \
  --set server.secrets.databaseUrl="${DATABASE_URL}" \
  --set server.secrets.vertexAiProject="project-8568f816-0751-40ec-a95" \
  --set server.secrets.vertexAiLocation="us-central1" \
  --set server.secrets.corsOrigins="https://pack-pals.com,https://www.pack-pals.com" \
  --set server.secrets.nodeEnv="production" \
  --set server.secrets.port="3001" \
  --set server.secrets.rateLimitTtl="60" \
  --set server.secrets.rateLimitMax="50" \
  --wait \
  --timeout 10m

# Step 6: Check deployment status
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
