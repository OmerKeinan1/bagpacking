#!/bin/bash
set -e

# PackPals Cloud SQL Database Setup Script

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ID="project-8568f816-0751-40ec-a95"
REGION_DEV="us-central1"
REGION_PROD="europe-west1"
DB_DEV="packpartner-db-dev"
DB_PROD="packpartner-db-prod"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  PackPals Database Setup${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo -e "${RED}Error: gcloud CLI is not installed${NC}"
    exit 1
fi

# Set project
gcloud config set project ${PROJECT_ID}

# Set up VPC Peering for Cloud SQL
echo -e "${YELLOW}Setting up VPC peering for Cloud SQL...${NC}"

# Reserve IP range for private service connection
if ! gcloud compute addresses describe google-managed-services-default --global --project=${PROJECT_ID} &> /dev/null; then
    echo -e "${YELLOW}Creating IP address range for Cloud SQL...${NC}"
    gcloud compute addresses create google-managed-services-default \
        --global \
        --purpose=VPC_PEERING \
        --prefix-length=16 \
        --network=default \
        --project=${PROJECT_ID}
    echo -e "${GREEN}✓ IP range created${NC}"
else
    echo -e "${GREEN}✓ IP range already exists${NC}"
fi

# Create private service connection
if ! gcloud services vpc-peerings list --network=default --project=${PROJECT_ID} 2>/dev/null | grep -q "servicenetworking.googleapis.com"; then
    echo -e "${YELLOW}Creating VPC peering connection...${NC}"
    gcloud services vpc-peerings connect \
        --service=servicenetworking.googleapis.com \
        --ranges=google-managed-services-default \
        --network=default \
        --project=${PROJECT_ID}
    echo -e "${GREEN}✓ VPC peering created${NC}"
    echo -e "${YELLOW}Waiting for peering to activate (30 seconds)...${NC}"
    sleep 30
else
    echo -e "${GREEN}✓ VPC peering already exists${NC}"
fi

echo ""

# Function to create Cloud SQL instance
create_sql_instance() {
    local INSTANCE_NAME=$1
    local REGION=$2
    local TIER=$3
    local ENV=$4
    
    echo -e "${YELLOW}Creating Cloud SQL instance: ${INSTANCE_NAME}${NC}"
    
    if gcloud sql instances describe ${INSTANCE_NAME} --project=${PROJECT_ID} &> /dev/null; then
        echo -e "${GREEN}✓ Cloud SQL instance ${INSTANCE_NAME} already exists${NC}"
    else
        gcloud sql instances create ${INSTANCE_NAME} \
            --database-version=POSTGRES_15 \
            --tier=${TIER} \
            --region=${REGION} \
            --network=projects/${PROJECT_ID}/global/networks/default \
            --no-assign-ip \
            --backup \
            --backup-start-time=03:00 \
            --maintenance-window-day=SUN \
            --maintenance-window-hour=4 \
            --project=${PROJECT_ID}
        
        echo -e "${GREEN}✓ Cloud SQL instance ${INSTANCE_NAME} created${NC}"
    fi
    
    # Create database
    echo -e "${YELLOW}Creating database: packpartner${NC}"
    gcloud sql databases create packpartner \
        --instance=${INSTANCE_NAME} \
        --project=${PROJECT_ID} 2>/dev/null || echo -e "${GREEN}✓ Database already exists${NC}"
    
    # Create user
    echo -e "${YELLOW}Creating database user: packpartner${NC}"
    DB_PASSWORD=$(openssl rand -base64 32)
    gcloud sql users create packpartner \
        --instance=${INSTANCE_NAME} \
        --password="${DB_PASSWORD}" \
        --project=${PROJECT_ID} 2>/dev/null || echo -e "${YELLOW}⚠ User may already exist${NC}"
    
    # Get connection name
    CONNECTION_NAME=$(gcloud sql instances describe ${INSTANCE_NAME} --project=${PROJECT_ID} --format="value(connectionName)")
    
    echo -e "${GREEN}✓ Database setup complete for ${ENV}${NC}"
    echo -e "${GREEN}  Connection Name: ${CONNECTION_NAME}${NC}"
    echo -e "${YELLOW}  Database Password: ${DB_PASSWORD}${NC}"
    echo -e "${YELLOW}  IMPORTANT: Save this password! Add to SOPS secrets:${NC}"
    echo -e "${YELLOW}  DATABASE_URL=postgresql://packpartner:${DB_PASSWORD}@localhost:5432/packpartner${NC}"
    echo ""
}

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  DEVELOPMENT DATABASE${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

create_sql_instance ${DB_DEV} ${REGION_DEV} "db-f1-micro" "Development"

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  PRODUCTION DATABASE${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

create_sql_instance ${DB_PROD} ${REGION_PROD} "db-n1-standard-1" "Production"

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  DATABASE SETUP COMPLETE!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo ""
echo -e "${YELLOW}1. Add DATABASE_URL to your SOPS encrypted secrets:${NC}"
echo -e "   server/secrets/dev.enc.yaml"
echo -e "   server/secrets/prod.enc.yaml"
echo ""
echo -e "${YELLOW}2. Run Prisma migrations on each database:${NC}"
echo -e "   # Dev"
echo -e "   export DATABASE_URL='postgresql://packpartner:<password>@<connection-name>/packpartner'"
echo -e "   cd server && npx prisma migrate deploy"
echo ""
echo -e "${YELLOW}3. Seed the database (optional):${NC}"
echo -e "   cd server && npm run db:seed"
echo ""
