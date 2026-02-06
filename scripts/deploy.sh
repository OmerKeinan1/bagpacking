#!/bin/bash
set -e

# PackPals Deployment Script

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check arguments
if [ "$#" -ne 1 ]; then
    echo -e "${RED}Usage: $0 <environment>${NC}"
    echo -e "${YELLOW}  environment: dev or prod${NC}"
    exit 1
fi

ENVIRONMENT=$1

if [ "$ENVIRONMENT" != "dev" ] && [ "$ENVIRONMENT" != "prod" ]; then
    echo -e "${RED}Error: Environment must be 'dev' or 'prod'${NC}"
    exit 1
fi

# Configuration
PROJECT_ID="project-8568f816-0751-40ec-a95"
CLUSTER_NAME="packpartner-${ENVIRONMENT}"
REGION=$([ "$ENVIRONMENT" == "dev" ] && echo "us-central1" || echo "europe-west1")
NAMESPACE="default"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  PackPals Deployment - $(echo ${ENVIRONMENT} | tr '[:lower:]' '[:upper:]')${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Check if required tools are installed
command -v gcloud >/dev/null 2>&1 || { echo -e "${RED}gcloud is required but not installed.${NC}" >&2; exit 1; }
command -v kubectl >/dev/null 2>&1 || { echo -e "${RED}kubectl is required but not installed.${NC}" >&2; exit 1; }
command -v helm >/dev/null 2>&1 || { echo -e "${RED}helm is required but not installed.${NC}" >&2; exit 1; }
command -v docker >/dev/null 2>&1 || { echo -e "${RED}docker is required but not installed.${NC}" >&2; exit 1; }

# Set project and get credentials
echo -e "${YELLOW}Connecting to GKE cluster...${NC}"
gcloud config set project ${PROJECT_ID}
gcloud container clusters get-credentials ${CLUSTER_NAME} --region ${REGION} --project ${PROJECT_ID}
echo -e "${GREEN}✓ Connected to cluster${NC}"
echo ""

# Build and push Docker images
echo -e "${YELLOW}Building Docker images...${NC}"
IMAGE_TAG=$(git rev-parse --short HEAD || echo "latest")
REGISTRY="gcr.io/packpartner-${ENVIRONMENT}"
API_URL=$([ "$ENVIRONMENT" == "dev" ] && echo "https://dev.pack-pals.com" || echo "https://pack-pals.com")

echo -e "${BLUE}Building server image...${NC}"
docker build -t ${REGISTRY}/packpartner-server:${IMAGE_TAG} ./server
docker push ${REGISTRY}/packpartner-server:${IMAGE_TAG}
echo -e "${GREEN}✓ Server image pushed${NC}"

echo -e "${BLUE}Building UI image...${NC}"
docker build -t ${REGISTRY}/packpartner-ui:${IMAGE_TAG} \
  --build-arg NEXT_PUBLIC_API_URL=${API_URL} \
  ./ui
docker push ${REGISTRY}/packpartner-ui:${IMAGE_TAG}
echo -e "${GREEN}✓ UI image pushed${NC}"
echo ""

# Deploy with Helm
echo -e "${YELLOW}Deploying application with Helm...${NC}"
helm upgrade --install packpartner ./chart/packpartner \
    -f chart/packpartner/values.${ENVIRONMENT}.yaml \
    --set server.image.tag=${IMAGE_TAG} \
    --set ui.image.tag=${IMAGE_TAG} \
    --namespace ${NAMESPACE} \
    --wait \
    --timeout 10m

echo -e "${GREEN}✓ Deployment complete${NC}"
echo ""

# Show deployment status
echo -e "${YELLOW}Deployment Status:${NC}"
kubectl get pods -n ${NAMESPACE} -l app.kubernetes.io/instance=packpartner
echo ""

echo -e "${YELLOW}Services:${NC}"
kubectl get svc -n ${NAMESPACE} -l app.kubernetes.io/instance=packpartner
echo ""

echo -e "${YELLOW}Ingress:${NC}"
kubectl get ingress -n ${NAMESPACE}
echo ""

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  DEPLOYMENT COMPLETE!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Get application URL
if [ "$ENVIRONMENT" == "dev" ]; then
    URL="https://dev.pack-pals.com"
else
    URL="https://pack-pals.com"
fi

echo -e "${GREEN}Application URL: ${URL}${NC}"
echo ""
echo -e "${YELLOW}Check deployment logs:${NC}"
echo -e "  kubectl logs -n ${NAMESPACE} -l app=server --tail=100 -f"
echo ""
echo -e "${YELLOW}Check certificate status:${NC}"
echo -e "  gcloud compute ssl-certificates describe packpartner-${ENVIRONMENT}-cert --global"
echo ""
