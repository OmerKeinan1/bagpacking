#!/bin/bash
set -e

# PackPals GCP Infrastructure Setup Script
# This script sets up all required GCP resources for deployment

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ID="project-8568f816-0751-40ec-a95"
USER_EMAIL="omerkeinan8@gmail.com"
DOMAIN_PROD="pack-pals.com"
DOMAIN_DEV="dev.pack-pals.com"

# Regions
REGION_DEV="us-central1"
REGION_PROD="europe-west1"

# Service Account Names
SA_DEV="packpartner-sa"
SA_PROD="packpartner-prod-sa"

# Database Names
DB_DEV="packpartner-db-dev"
DB_PROD="packpartner-db-prod"

# GKE Cluster Names
CLUSTER_DEV="packpartner-dev"
CLUSTER_PROD="packpartner-prod"

# Kubernetes Namespace
K8S_NAMESPACE="default"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  PackPals Infrastructure Setup${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo -e "${RED}Error: gcloud CLI is not installed${NC}"
    exit 1
fi

# Set project
echo -e "${YELLOW}Setting GCP project to: ${PROJECT_ID}${NC}"
gcloud config set project ${PROJECT_ID}

# Enable required APIs
echo -e "${YELLOW}Enabling required GCP APIs...${NC}"
gcloud services enable \
    compute.googleapis.com \
    container.googleapis.com \
    sqladmin.googleapis.com \
    aiplatform.googleapis.com \
    servicenetworking.googleapis.com \
    cloudresourcemanager.googleapis.com \
    iam.googleapis.com \
    certificatemanager.googleapis.com

echo -e "${GREEN}✓ APIs enabled${NC}"
echo ""

# Function to create service account
create_service_account() {
    local SA_NAME=$1
    local DISPLAY_NAME=$2
    
    echo -e "${YELLOW}Creating service account: ${SA_NAME}${NC}"
    
    if gcloud iam service-accounts describe ${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com &> /dev/null; then
        echo -e "${GREEN}✓ Service account ${SA_NAME} already exists${NC}"
    else
        gcloud iam service-accounts create ${SA_NAME} \
            --display-name="${DISPLAY_NAME}" \
            --project=${PROJECT_ID}
        echo -e "${GREEN}✓ Service account ${SA_NAME} created${NC}"
    fi
}

# Function to grant IAM roles
grant_iam_roles() {
    local SA_EMAIL=$1
    
    echo -e "${YELLOW}Granting IAM roles to ${SA_EMAIL}${NC}"
    
    # Wait for service account to propagate
    echo -e "${YELLOW}Waiting for service account to propagate...${NC}"
    sleep 10
    
    # Cloud SQL Client (with retry)
    for i in {1..3}; do
        if gcloud projects add-iam-policy-binding ${PROJECT_ID} \
            --member="serviceAccount:${SA_EMAIL}" \
            --role="roles/cloudsql.client" \
            --condition=None 2>/dev/null; then
            break
        fi
        echo -e "${YELLOW}Retry $i/3...${NC}"
        sleep 5
    done
    
    # Vertex AI User
    gcloud projects add-iam-policy-binding ${PROJECT_ID} \
        --member="serviceAccount:${SA_EMAIL}" \
        --role="roles/aiplatform.user" \
        --condition=None
    
    echo -e "${GREEN}✓ IAM roles granted${NC}"
}

# Function to configure Workload Identity
configure_workload_identity() {
    local SA_EMAIL=$1
    local K8S_SA_NAME=$2
    
    echo -e "${YELLOW}Configuring Workload Identity for ${SA_EMAIL}${NC}"
    
    gcloud iam service-accounts add-iam-policy-binding ${SA_EMAIL} \
        --role roles/iam.workloadIdentityUser \
        --member "serviceAccount:${PROJECT_ID}.svc.id.goog[${K8S_NAMESPACE}/${K8S_SA_NAME}]" \
        --project=${PROJECT_ID}
    
    echo -e "${GREEN}✓ Workload Identity configured${NC}"
}

# Function to reserve static IP
reserve_static_ip() {
    local IP_NAME=$1
    
    echo -e "${YELLOW}Reserving static IP: ${IP_NAME}${NC}"
    
    if gcloud compute addresses describe ${IP_NAME} --global &> /dev/null; then
        echo -e "${GREEN}✓ Static IP ${IP_NAME} already exists${NC}"
        IP_ADDRESS=$(gcloud compute addresses describe ${IP_NAME} --global --format="value(address)")
        echo -e "${GREEN}  IP Address: ${IP_ADDRESS}${NC}"
    else
        gcloud compute addresses create ${IP_NAME} \
            --global \
            --project=${PROJECT_ID}
        
        IP_ADDRESS=$(gcloud compute addresses describe ${IP_NAME} --global --format="value(address)")
        echo -e "${GREEN}✓ Static IP ${IP_NAME} reserved: ${IP_ADDRESS}${NC}"
    fi
}

# Function to create managed certificate
create_managed_cert() {
    local CERT_NAME=$1
    local DOMAINS=$2
    
    echo -e "${YELLOW}Creating managed SSL certificate: ${CERT_NAME}${NC}"
    
    if gcloud compute ssl-certificates describe ${CERT_NAME} --global &> /dev/null; then
        echo -e "${GREEN}✓ Certificate ${CERT_NAME} already exists${NC}"
    else
        gcloud compute ssl-certificates create ${CERT_NAME} \
            --domains=${DOMAINS} \
            --global \
            --project=${PROJECT_ID}
        echo -e "${GREEN}✓ Certificate ${CERT_NAME} created${NC}"
        echo -e "${YELLOW}  Note: Certificate will provision after DNS is configured (10-60 minutes)${NC}"
    fi
}

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  DEVELOPMENT ENVIRONMENT${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Dev Service Account
create_service_account ${SA_DEV} "PackPals Development"
SA_DEV_EMAIL="${SA_DEV}@${PROJECT_ID}.iam.gserviceaccount.com"
grant_iam_roles ${SA_DEV_EMAIL}
configure_workload_identity ${SA_DEV_EMAIL} "packpartner-server"

# Dev Static IP
reserve_static_ip "packpartner-dev-ip"
DEV_IP=$(gcloud compute addresses describe packpartner-dev-ip --global --format="value(address)")

# Dev Certificate
create_managed_cert "packpartner-dev-cert" "${DOMAIN_DEV}"

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  PRODUCTION ENVIRONMENT${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Prod Service Account
create_service_account ${SA_PROD} "PackPals Production"
SA_PROD_EMAIL="${SA_PROD}@${PROJECT_ID}.iam.gserviceaccount.com"
grant_iam_roles ${SA_PROD_EMAIL}
configure_workload_identity ${SA_PROD_EMAIL} "packpartner-server"

# Prod Static IP
reserve_static_ip "packpartner-prod-ip"
PROD_IP=$(gcloud compute addresses describe packpartner-prod-ip --global --format="value(address)")

# Prod Certificate
create_managed_cert "packpartner-prod-cert" "${DOMAIN_PROD},www.${DOMAIN_PROD}"

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  SETUP COMPLETE!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo ""
echo -e "${YELLOW}1. Configure DNS A Records at your domain registrar:${NC}"
echo -e "   ${DOMAIN_DEV}         A    ${DEV_IP}"
echo -e "   ${DOMAIN_PROD}        A    ${PROD_IP}"
echo -e "   www.${DOMAIN_PROD}    A    ${PROD_IP}"
echo ""
echo -e "${YELLOW}2. Wait for SSL certificates to provision (10-60 minutes after DNS)${NC}"
echo -e "   Check status: gcloud compute ssl-certificates list --global"
echo ""
echo -e "${YELLOW}3. Create Cloud SQL instances (if not already created):${NC}"
echo -e "   Dev:  ${DB_DEV} in ${REGION_DEV}"
echo -e "   Prod: ${DB_PROD} in ${REGION_PROD}"
echo ""
echo -e "${YELLOW}4. Deploy application using Helm:${NC}"
echo -e "   Dev:  helm upgrade --install packpartner ./chart/packpartner -f chart/packpartner/values.dev.yaml --namespace default"
echo -e "   Prod: helm upgrade --install packpartner ./chart/packpartner -f chart/packpartner/values.prod.yaml --namespace default"
echo ""
echo -e "${GREEN}Service Accounts Created:${NC}"
echo -e "  Dev:  ${SA_DEV_EMAIL}"
echo -e "  Prod: ${SA_PROD_EMAIL}"
echo ""
