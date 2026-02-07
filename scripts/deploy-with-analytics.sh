#!/bin/bash
set -e

# Deploy Pack Pals with Google Analytics enabled
# This script rebuilds the UI with GA tracking and deploys to production

PROJECT_ID="project-8568f816-0751-40ec-a95"
CLUSTER_NAME="packpartner-cluster"
CLUSTER_ZONE="us-central1-a"
NAMESPACE="packpartner"
GA_ID="G-1CDW6R0RN2"

echo "🚀 Deploying Pack Pals with Google Analytics tracking..."

# Navigate to repo root
cd "$(dirname "$0")/.."

# Generate OpenAPI spec and API client before Docker build
echo ""
echo "📝 Generating OpenAPI spec from server..."
cd server
npm ci --silent
npx prisma generate
npm run build
npm run openapi:export
cd ..

echo ""
echo "🔄 Generating type-safe API client for UI..."
cd ui
npm ci --silent
npm run generate:api
cd ..

# Build UI with Google Analytics
echo ""
echo "📦 Building UI with Google Analytics (${GA_ID})..."
cd ui
docker buildx build --platform linux/amd64 \
  --build-arg NEXT_PUBLIC_API_URL=http://packpartner-server:3001 \
  --build-arg NEXT_PUBLIC_GA_MEASUREMENT_ID=${GA_ID} \
  -t gcr.io/${PROJECT_ID}/packpartner-ui:analytics \
  -t gcr.io/${PROJECT_ID}/packpartner-ui:latest \
  --push .

if [ $? -ne 0 ]; then
  echo "❌ Failed to build UI image"
  exit 1
fi

cd ..

echo ""
echo "✅ UI image built and pushed with GA tracking"

# Get GKE credentials
echo ""
echo "🔐 Getting GKE cluster credentials..."
gcloud container clusters get-credentials ${CLUSTER_NAME} \
  --zone ${CLUSTER_ZONE} \
  --project ${PROJECT_ID}

# Deploy with Helm
echo ""
echo "📊 Deploying to Kubernetes..."
helm upgrade --install packpartner ./chart/packpartner \
  --namespace ${NAMESPACE} \
  --create-namespace \
  -f chart/packpartner/values.prod.yaml \
  --set ui.image.tag=analytics \
  --wait \
  --timeout 5m

if [ $? -ne 0 ]; then
  echo "❌ Helm deployment failed"
  exit 1
fi

echo ""
echo "✅ Deployment complete!"

# Show deployment status
echo ""
echo "📊 Checking deployment status..."
kubectl get pods -n ${NAMESPACE}
kubectl get ingress -n ${NAMESPACE}

echo ""
echo "🎉 Pack Pals is now deployed with Google Analytics!"
echo ""
echo "📈 To verify tracking:"
echo "   1. Visit https://pack-pals.com"
echo "   2. Go to Google Analytics → Reports → Realtime"
echo "   3. You should see your session appear within 30 seconds"
echo ""
echo "🔍 Monitor logs:"
echo "   kubectl logs -n ${NAMESPACE} -l app.kubernetes.io/name=ui -f"
