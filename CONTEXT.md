# Pack Pals - Context Summary

**Production URL:** https://pack-pals.com (HTTP live, HTTPS provisioning)  
**Repository:** https://github.com/OmerKeinan1/bagpacking  
**GCP Project:** project-8568f816-0751-40ec-a95  
**Last Updated:** February 7, 2026

---

## Overview

Pack Pals is a mobile-first AI-powered packing list generator. Users describe their trip through a conversational wizard (gender/age → destination → activities → dates), and Google's Gemini 2.0 Flash AI generates personalized, weather-aware packing lists.

**Key Features:**
- No signup required
- AI-powered list generation via Google Vertex AI (Gemini 2.0 Flash)
- Weather-aware recommendations based on trip dates
- Gender, age, and packing style personalization
- Modern, mobile-optimized UI
- Interactive checklist with print/save functionality
- PWA-ready for app store deployment

---

## Tech Stack

### Frontend
- **Framework:** Next.js 15 (App Router), React 19
- **Styling:** Tailwind CSS
- **Icons:** Lucide React + custom PNG icons
- **Date Handling:** date-fns
- **API Client:** Type-safe generated client from OpenAPI spec (@hey-api/openapi-ts)
- **Mobile:** Capacitor (for native iOS/Android apps)
- **Deployment:** Docker, NGINX serving static export

### Backend
- **Framework:** NestJS 11
- **API Documentation:** OpenAPI 3.0 with Swagger UI (@nestjs/swagger)
- **Database:** PostgreSQL 16 (Cloud SQL)
- **ORM:** Prisma 5.22.0
- **AI:** Google Vertex AI (Gemini 2.0 Flash)
- **Security:** Helmet, CORS, rate limiting (@nestjs/throttler), input validation
- **Deployment:** Docker

### Infrastructure
- **Orchestration:** Kubernetes (GKE)
- **Cluster:** packpartner-cluster (us-central1-a, 2 nodes)
- **Database:** Cloud SQL (packpartner-db-dev, private IP: 10.123.0.3)
- **Load Balancer:** GCE HTTP(S) Load Balancer (IP: 34.160.40.218)
- **DNS:** Cloud DNS (pack-pals-com zone)
- **Container Registry:** GCR (gcr.io/project-8568f816-0751-40ec-a95)
- **Secrets:** Kubernetes Secrets
- **CI/CD:** GitHub Actions

---

## Architecture

```
┌─────────────┐
│   User      │
│ (Browser)   │
└──────┬──────┘
       │
       │ HTTPS (pack-pals.com)
       ▼
┌─────────────────────────────────┐
│  GCE Load Balancer              │
│  IP: 34.160.40.218              │
│  SSL: Managed Certificate       │
└────┬────────────────────┬───────┘
     │                    │
     │ /api/*             │ /*
     ▼                    ▼
┌─────────────┐    ┌──────────────┐
│ Server Pod  │    │  UI Pod      │
│ (NestJS)    │    │  (Next.js)   │
│ Port: 3001  │    │  Port: 3000  │
└──────┬──────┘    └──────────────┘
       │
       │ Cloud SQL Proxy
       │ (localhost:5432)
       ▼
┌──────────────────┐
│  Cloud SQL       │
│  packpartner-db  │
│  Private IP      │
│  10.123.0.3      │
└────────┬─────────┘
         │
         ▼
    PostgreSQL
```

---

## Project Structure

```
bagpacking/
├── server/                    # NestJS backend
│   ├── src/
│   │   ├── ai/               # Vertex AI integration
│   │   ├── packing/          # Core packing logic
│   │   │   ├── dto/         # Data Transfer Objects with OpenAPI decorators
│   │   │   └── packing.controller.ts  # API endpoints with Swagger docs
│   │   ├── prisma/           # Database client
│   │   ├── config/           # Environment validation
│   │   ├── health/           # Health check endpoints
│   │   └── common/filters/   # Global exception handling
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   └── seed.ts          # Seed data (universal items + templates)
│   ├── scripts/
│   │   └── export-openapi.ts # OpenAPI spec export script
│   └── Dockerfile
├── ui/                       # Next.js frontend
│   ├── app/
│   │   ├── page.tsx         # Landing page
│   │   ├── wizard/page.tsx  # Multi-step wizard (uses typed API client)
│   │   └── list/page.tsx    # Packing list display
│   ├── components/
│   │   ├── TravelerProfile.tsx    # Gender/age/packing style
│   │   ├── DestinationPicker.tsx  # Autocomplete destination search
│   │   ├── ActivityChips.tsx      # Multi-select activities
│   │   ├── DateRangePicker.tsx    # Date selection with calendar
│   │   ├── PackingList.tsx        # Interactive checklist
│   │   ├── ProgressBar.tsx        # Animated hiker trail
│   │   ├── LoadingAnimation.tsx   # Globe animation
│   │   └── ErrorBoundary.tsx      # React error boundary
│   ├── lib/
│   │   └── api/
│   │       ├── client.ts    # API client configuration
│   │       └── generated/   # Auto-generated from OpenAPI spec (gitignored)
│   ├── openapi-ts.config.ts # API client generator config
│   └── Dockerfile
├── chart/packpartner/        # Helm charts
│   ├── values.dev.yaml       # Dev environment config
│   ├── values.prod.yaml      # Prod environment config
│   └── charts/
│       ├── server/           # Backend deployment
│       └── ui/               # Frontend deployment
├── scripts/
│   ├── setup-infrastructure.sh   # GCP infrastructure setup
│   ├── setup-databases.sh        # Cloud SQL setup
│   ├── deploy.sh                 # Helm deployment script
│   └── quick-deploy-prod.sh      # Production quick deploy
└── .github/workflows/
    ├── pull-request.yml     # PR CI (lint, test, build)
    ├── deploy-production.yml # Production deployment (Workload Identity)
    ├── rollback.yml         # Production rollback
    ├── ci.yml               # Legacy (deprecated)
    └── deploy.yml           # Legacy (deprecated)
```

---

## OpenAPI & Type Safety

### Architecture

The application uses OpenAPI 3.0 as a contract between frontend and backend, ensuring type safety and preventing API drift.

```
┌─────────────────────────────────────────┐
│  Backend (NestJS)                       │
│  ┌─────────────────────────────────┐   │
│  │ DTOs with @ApiProperty          │   │
│  │ + class-validator decorators    │   │
│  └───────────┬─────────────────────┘   │
│              │                          │
│              ▼                          │
│  ┌─────────────────────────────────┐   │
│  │ @nestjs/swagger                 │   │
│  │ Auto-generates OpenAPI spec     │   │
│  └───────────┬─────────────────────┘   │
│              │                          │
│              ▼                          │
│  ┌─────────────────────────────────┐   │
│  │ openapi.json                    │   │
│  │ Single source of truth          │   │
│  └───────────┬─────────────────────┘   │
└──────────────┼──────────────────────────┘
               │
               │ CI/CD Pipeline
               │
               ▼
┌─────────────────────────────────────────┐
│  Frontend (Next.js)                     │
│  ┌─────────────────────────────────┐   │
│  │ @hey-api/openapi-ts             │   │
│  │ Generates TypeScript client     │   │
│  └───────────┬─────────────────────┘   │
│              │                          │
│              ▼                          │
│  ┌─────────────────────────────────┐   │
│  │ lib/api/generated/              │   │
│  │ - types.gen.ts                  │   │
│  │ - sdk.gen.ts                    │   │
│  │ - client.gen.ts                 │   │
│  └───────────┬─────────────────────┘   │
│              │                          │
│              ▼                          │
│  ┌─────────────────────────────────┐   │
│  │ Type-safe API calls             │   │
│  │ (no raw fetch)                  │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

### Benefits

✅ **Type Safety:** Compile-time errors instead of runtime failures
✅ **Single Source of Truth:** Types defined once in backend DTOs
✅ **No Type Drift:** Frontend and backend guaranteed to match
✅ **Auto-completion:** Full IDE support with IntelliSense
✅ **API Documentation:** Swagger UI for interactive API exploration
✅ **Better DX:** Catch mismatches at build time
✅ **Validation:** Request/response validation at both ends

### Development Workflow

**When adding a new API endpoint:**

1. **Backend:** Create DTO with decorators
   ```typescript
   export class MyDto {
     @ApiProperty({ description: 'Field description' })
     @IsString()
     myField: string;
   }
   ```

2. **Backend:** Add endpoint to controller
   ```typescript
   @ApiOperation({ summary: 'My endpoint' })
   @ApiResponse({ status: 200, type: MyResponseDto })
   @Post('my-endpoint')
   async myEndpoint(@Body() dto: MyDto) { }
   ```

3. **Export spec:** `cd server && npm run openapi:export`

4. **Generate client:** `cd ui && npm run generate:api`

5. **Frontend:** Use typed client
   ```typescript
   import { myControllerMyEndpoint } from '@/lib/api/generated/sdk.gen';
   const response = await myControllerMyEndpoint({ client: apiClient, body: data });
   ```

**CI/CD handles this automatically:**
- Server build → export OpenAPI spec
- UI: download spec → generate client → build

### Files

**Backend:**
- `server/src/packing/dto/*.dto.ts` - DTOs with OpenAPI decorators
- `server/scripts/export-openapi.ts` - Spec export script
- `server/openapi.json` - Generated spec (gitignored)

**Frontend:**
- `ui/openapi-ts.config.ts` - Generator configuration
- `ui/lib/api/client.ts` - API client setup
- `ui/lib/api/generated/` - Auto-generated client (gitignored)

---

## Database Schema

### Tables

**Category** (`categories`)
- `id` (String/UUID, PK)
- `name` (String) - e.g., "Clothing", "Toiletries", "Electronics", "Documents", "Medications", "Accessories", "Entertainment"
- `type` (VarChar(20)) - `'packing'` or `'task'`
- `sortOrder` (Int, default 0)
- `createdAt` / `updatedAt` (DateTime)

**Template** (`templates`)
- `id` (String/UUID, PK)
- `name` (String) - e.g., "Beach Vacation", "City Break", "Mountain Trip", "Business Trip", "Camping", "Road Trip"
- `tripType` (String) - Trip type identifier (e.g., `beach`, `city`, `mountains`, `business`, `camping`, `road_trip`)
- `createdAt` / `updatedAt` (DateTime)

**Item** (`items`)
- `id` (String/UUID, PK)
- `name` (String) - Item name
- `essential` (Boolean, default false) - Whether the item is essential
- `quantity` (Int?, optional) - Base quantity (scaled by trip duration)
- `categoryId` (String, FK → Category)
- `templateId` (String?, optional FK → Template)
- Universal items have `templateId: null`
- `createdAt` / `updatedAt` (DateTime)

**PreFlightTask** (`pre_flight_tasks`)
- `id` (String/UUID, PK)
- `name` (String) - e.g., "Check passport validity"
- `description` (String?, optional) - Detailed description
- `triggerCondition` (String) - When to show: `'international'`, `'always'`, `'long_trip'`
- `sortOrder` (Int, default 0)
- `createdAt` / `updatedAt` (DateTime)

### Data Strategy
- **Universal items:** Core essentials everyone needs (underwear, toothbrush, phone charger, etc.) - `templateId: null`
- **Template items:** Activity-specific items (swimsuit for beach, business suit for business trips, etc.)
- **Pre-flight tasks:** Conditional tasks triggered by trip type (international, long trip, etc.)
- **AI enhancement:** Gemini adjusts quantities and adds trip-specific items based on weather, duration, gender, age, packing style

### Seed Data (100+ items)
- **7 categories:** Clothing, Toiletries, Electronics, Documents, Medications, Accessories, Entertainment
- **6 templates:** Beach Vacation, City Break, Mountain Trip, Business Trip, Camping, Road Trip
- **10 pre-flight tasks:** Passport check, visa, travel insurance, bank notification, online check-in, offline maps, pet care, out-of-office, airport transfer, weather check
- **40+ universal items** across all categories
- **30+ template-specific items** for beach, city, and business trips

---

## API Endpoints

### Backend (NestJS) - Port 3001

| Method | Path                      | Description                    |
|--------|---------------------------|--------------------------------|
| GET    | `/api/docs`               | Swagger UI (API documentation) |
| GET    | `/api/health/liveness`    | Liveness check (200 OK)        |
| GET    | `/api/health/readiness`   | Readiness check (DB + AI)      |
| GET    | `/api/templates`          | List trip type templates       |
| POST   | `/api/generate`           | Generate packing list          |

**OpenAPI Specification:**
- Interactive docs: http://localhost:3001/api/docs (dev) / https://pack-pals.com/api/docs (prod)
- JSON spec: Auto-generated from DTOs using @nestjs/swagger
- Type-safe client: Auto-generated for frontend using @hey-api/openapi-ts

**Generate List Payload:**
```json
{
  "gender": "male",
  "age": 32,
  "packingStyle": "backpack",
  "destination": ["Paris, France"],
  "startDate": "2026-03-15",
  "endDate": "2026-03-22",
  "activities": ["sightseeing", "dining"],
  "customNotes": "Need items for cold weather",
  "locale": "en"
}
```

**Response:**
```json
{
  "preFlightTasks": [
    {
      "id": "task_1",
      "name": "Check passport validity",
      "description": "Ensure your passport is valid for at least 6 months"
    }
  ],
  "packingItems": [
    {
      "category": "Clothing",
      "items": [
        {
          "id": "item_1",
          "name": "T-shirts",
          "category": "Clothing",
          "essential": true,
          "quantity": 5
        }
      ]
    }
  ]
}
```

### Frontend (Next.js) - Port 3000

| Route      | Description                           |
|------------|---------------------------------------|
| `/`        | Landing page                          |
| `/wizard`  | Multi-step trip planning wizard       |
| `/list`    | Generated packing list (checkable)    |
| `/privacy` | Privacy policy                        |
| `/terms`   | Terms of service                      |

---

## Color Palette

**Unified Travel App Colors (60-30-10 Rule)**

```typescript
const COLORS = {
  // Primary (60%) - Trust, travel, clarity
  primaryBlue: '#4A90E2',
  primaryDark: '#2E5C8A',
  
  // Secondary (30%) - Nature, adventure
  secondaryTeal: '#5FB3A1',
  softGray: '#F5F7FA',
  textDark: '#2C3E50',
  
  // Accent (10%) - CTAs, highlights
  warmAccent: '#FFB4A2',
};
```

---

## User Flow

```
Landing Page
    ↓
Profile Step (Gender ♂/♀/⚥, Age, Packing Style)
    ↓
Destination Step (Autocomplete search)
    ↓
Activities Step (Multi-select)
    ↓
Dates Step (Calendar date picker)
    ↓
[AI Processing - Loading Animation]
    ↓
Packing List (Checkable items grouped by category)
```

---

## AI Integration

### Provider
Google Vertex AI - Gemini 2.0 Flash (via @google-cloud/vertexai SDK)

### Prompt Strategy
The AI receives:
- Destination
- Trip duration (days)
- Activities
- Gender, age, packing style
- Weather forecast (future enhancement)

AI generates:
- Clothing items with quantities scaled to trip duration
- Activity-specific gear
- Toiletries and essentials
- Electronics and accessories

### Security
- Input sanitization (removes special characters, limits length)
- Strict system prompt to prevent prompt injection
- Output validation (JSON schema enforcement)
- Fallback to database templates if AI fails

---

## Deployment

### Current Production Setup

**Kubernetes Cluster:** packpartner-cluster (us-central1-a)
- 2 nodes (n1-standard-1)
- Workload Identity enabled
- Cloud SQL Proxy sidecar for database connectivity

**Deployed Services:**
- `packpartner-server`: 2 replicas (NestJS)
- `packpartner-ui`: 2 replicas (Next.js)

**Database:**
- Cloud SQL PostgreSQL 16
- Instance: packpartner-db-dev (us-central1)
- Private IP: 10.123.0.3
- VPC: default network with peering

**DNS:**
- Zone: pack-pals-com
- A Record: pack-pals.com → 34.160.40.218
- A Record: www.pack-pals.com → 34.160.40.218
- A Record: dev.pack-pals.com → 34.120.208.95

**SSL Certificate:**
- Type: Google Managed Certificate
- Status: Provisioning (15-60 minutes)
- Domains: pack-pals.com

### Deployment Commands

**Quick Deploy:**
```bash
./scripts/quick-deploy-prod.sh
```

**Manual Deploy:**
```bash
# Build images
docker buildx build --platform linux/amd64 \
  -t gcr.io/project-8568f816-0751-40ec-a95/packpartner-server:v3 \
  --push ./server

docker buildx build --platform linux/amd64 \
  -t gcr.io/project-8568f816-0751-40ec-a95/packpartner-ui:amd64 \
  --push ./ui

# Deploy with Helm
helm upgrade --install packpartner ./chart/packpartner \
  -n packpartner --create-namespace \
  -f chart/packpartner/values.prod.yaml \
  --set server.image.tag=v3
```

---

## Environment Variables

### Server (Production)

Stored in Kubernetes Secret: `packpartner-server-env`

```bash
DATABASE_URL=postgresql://packpartner:[PASSWORD]@10.123.0.3:5432/packpartner
NODE_ENV=production
PORT=3001
VERTEX_AI_PROJECT=project-8568f816-0751-40ec-a95
VERTEX_AI_LOCATION=us-central1
CORS_ORIGINS=https://pack-pals.com,https://www.pack-pals.com,http://localhost:3000
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=50
```

### UI (Production)

Set in Dockerfile/values.yaml:
```bash
NEXT_PUBLIC_API_URL=http://packpartner-server:3001
```

---

## Security Measures

### Backend
1. **Input Validation:** class-validator on all DTOs with strict rules
2. **Rate Limiting:** 50 requests per 60 seconds per IP
3. **CORS:** Restricted to pack-pals.com and localhost
4. **Headers:** Helmet with HSTS, CSP, noSniff
5. **Body Size Limits:** 1MB max for JSON/URL-encoded
6. **AI Prompt Protection:** Input sanitization, strict system instructions
7. **Global Exception Filter:** Structured error responses, no stack trace leakage
8. **OpenAPI Validation:** Request/response validation at API layer

### Frontend
1. **Type-Safe API Calls:** Generated TypeScript client from OpenAPI spec (no raw fetch)
2. **Compile-Time Type Checking:** Frontend-backend type safety enforced at build time
3. **Error Boundary:** React error boundary prevents app crashes
4. **Client-side Validation:** Form validation before API calls
5. **CSP:** Content Security Policy via meta tags

### Infrastructure
1. **Non-root Containers:** Server runs as user `nestjs` (uid 1001)
2. **Private Database:** Cloud SQL with private IP only
3. **Workload Identity:** K8s SA → GCP SA binding for Cloud SQL access
4. **Secrets Management:** Kubernetes Secrets (manual, not in Git)
5. **Network Policies:** Default deny with explicit allows (to be added)

---

## Known Issues & Limitations

### Current Limitations
1. **Tests:** Only 1 basic E2E test exists (CI configured with continue-on-error)
2. **Monitoring:** No observability stack (Prometheus/Grafana) - basic NestJS logging only
3. **Backup Restore:** Cloud SQL backups run daily but restore procedure not tested/documented
4. **Scaling:** HPA configured (server 2-5 replicas) but not load tested
5. **Network Policies:** No pod-to-pod network isolation configured
6. **Caching:** No application-level caching (Redis commented out in docker-compose)
7. **No .dockerignore:** Missing for both server and UI Docker builds

### Resolved Issues
- ✅ Docker image platform mismatch (ARM64 vs AMD64) - Fixed with `docker buildx`
- ✅ Dockerfile CMD path (`dist/main` → `dist/src/main`)
- ✅ Prisma OpenSSL on Alpine - Fixed by adding `apk add openssl`
- ✅ Workload Identity binding for packpartner namespace
- ✅ GCE ingress not provisioning - Fixed by changing services to NodePort
- ✅ VPC peering for Cloud SQL private connectivity
- ✅ HTTPS/SSL - GCP Managed Certificates provisioned with HTTPS redirect
- ✅ Raw fetch replaced with type-safe OpenAPI client
- ✅ Frontend/backend type drift - Eliminated via OpenAPI codegen
- ✅ i18n - English + Hebrew with next-intl
- ✅ PWA support - manifest.json + service worker

---

## Kubernetes Resources

### Namespace: packpartner

**Deployments:**
- `packpartner-server` (2 replicas)
  - Container: server (port 3001)
  - Sidecar: cloud-sql-proxy (port 5432)
- `packpartner-ui` (2 replicas)
  - Container: ui (port 3000)

**Services:**
- `packpartner-server`: NodePort 3001
- `packpartner-ui`: NodePort 3000

**Ingress:**
- Host: pack-pals.com
- Paths: `/api` → server, `/` → ui
- Static IP: packpartner-prod-ip (34.160.40.218)
- Managed Certificate: packpartner-prod-cert

**Secrets:**
- `packpartner-server-env`: Environment variables for server

**Service Accounts:**
- `packpartner-server`: Annotated with GCP SA for Workload Identity

---

## GCP Resources

### Active Resources

| Resource Type          | Name                      | Region/Zone       | Status   |
|------------------------|---------------------------|-------------------|----------|
| GKE Cluster            | packpartner-cluster       | us-central1-a     | Running  |
| Cloud SQL Instance     | packpartner-db-dev        | us-central1       | Running  |
| Service Account        | packpartner-sa            | Global            | Active   |
| Service Account        | packpartner-prod-sa       | Global            | Active   |
| Static IP              | packpartner-prod-ip       | Global            | Reserved |
| Managed Certificate    | (auto-created)            | Global            | Provisioning |
| Cloud DNS Zone         | pack-pals-com             | Global            | Active   |

### IAM Roles

**packpartner-sa** (dev):
- `roles/cloudsql.client`
- `roles/aiplatform.user`
- Workload Identity: `packpartner/packpartner-server` K8s SA

**packpartner-prod-sa**:
- `roles/cloudsql.client`
- `roles/aiplatform.user`
- Workload Identity: `packpartner/packpartner-server` K8s SA

**Compute Service Account:**
- `roles/artifactregistry.reader` (for pulling Docker images)

---

## Development Workflow

### Local Development

1. **Start Database:**
```bash
docker-compose up -d
```

2. **Run Backend:**
```bash
cd server
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run start:dev
```

Backend available at: http://localhost:3001
Swagger UI: http://localhost:3001/api/docs

3. **Export OpenAPI Spec (for frontend):**
```bash
cd server
npm run openapi:export
```

4. **Run Frontend:**
```bash
cd ui
npm install
npm run generate:api  # Generate type-safe API client
npm run dev
```

Frontend available at: http://localhost:3000

**Note:** The `npm run generate:api` step is crucial for frontend development. It generates TypeScript types and API client from the backend's OpenAPI spec. This runs automatically before `npm run build` via the `prebuild` script.

### Production Deployment

**CI/CD Pipeline (GitHub Actions):**
1. Backend build → Export OpenAPI spec
2. Frontend: Download spec → Generate API client → Build
3. Docker images built and pushed
4. Helm deployment to GKE

**Manual Deployment:**

1. **Build & Push Images:**
```bash
# Backend
docker buildx build --platform linux/amd64 \
  -t gcr.io/project-8568f816-0751-40ec-a95/packpartner-server:v3 \
  --push ./server

# Frontend (requires OpenAPI spec)
cd server && npm run openapi:export
cd ../ui && npm run generate:api
docker buildx build --platform linux/amd64 \
  -t gcr.io/project-8568f816-0751-40ec-a95/packpartner-ui:v3 \
  --push ./ui
```

2. **Deploy with Helm:**
```bash
helm upgrade --install packpartner ./chart/packpartner \
  -n packpartner -f chart/packpartner/values.prod.yaml \
  --set server.image.tag=v3 \
  --set ui.image.tag=v3
```

3. **Verify:**
```bash
kubectl get pods -n packpartner
curl https://pack-pals.com/api/health/liveness
curl https://pack-pals.com/api/docs  # Swagger UI
```

---

## Configuration Files

### Key Helm Values

**chart/packpartner/values.prod.yaml:**
- Image tags: `v3` (server), `amd64` (ui)
- Replicas: 2 each
- Cloud SQL connection: `project-8568f816-0751-40ec-a95:us-central1:packpartner-db-dev`
- Workload Identity: enabled
- Ingress host: pack-pals.com

### Docker Images

**Current Production Tags:**
- Server: `gcr.io/project-8568f816-0751-40ec-a95/packpartner-server:v3`
- UI: `gcr.io/project-8568f816-0751-40ec-a95/packpartner-ui:amd64`

**Build Platform:** `linux/amd64` (required for GKE nodes)

---

## AI Configuration

### Vertex AI Setup

**Project:** project-8568f816-0751-40ec-a95  
**Location:** us-central1  
**Model:** gemini-2.0-flash

### Prompt Engineering

System instructions emphasize:
- JSON output format
- Quantity calculation based on trip duration
- Gender/age-appropriate items
- Packing style (light vs heavy)
- No explanations, just items

**Clothing Quantity Logic:**
- 1-3 days: base quantity
- 4-7 days: base × 1.5
- 8-14 days: base × 2
- 15+ days: base × 2.5

### Fallback Strategy
If AI fails:
1. Fetch universal items + template items from database
2. Apply quantity scaling
3. Return database-only list

---

## Troubleshooting

### Server pods crash with "Cannot find module"
- **Cause:** Docker CMD path incorrect
- **Fix:** Ensure CMD is `["node", "dist/src/main"]`

### Prisma engine errors on Alpine
- **Cause:** Missing OpenSSL
- **Fix:** Add `RUN apk add --no-cache openssl` to Dockerfile

### ImagePullBackOff errors
- **Cause:** Platform mismatch (ARM64 vs AMD64)
- **Fix:** Build with `docker buildx --platform linux/amd64`

### Cloud SQL connection fails
- **Cause:** Workload Identity not configured
- **Fix:** Bind K8s SA to GCP SA with `roles/iam.workloadIdentityUser`

### Ingress has no IP
- **Cause:** Services using ClusterIP instead of NodePort
- **Fix:** Change services to `type: NodePort` for GCE ingress

### HTTPS not working
- **Cause:** Managed certificate still provisioning
- **Wait:** 15-60 minutes for automatic provisioning

---

## Monitoring & Logs

### View Logs

**Server logs:**
```bash
kubectl logs -n packpartner -l app.kubernetes.io/name=server -c server -f
```

**UI logs:**
```bash
kubectl logs -n packpartner -l app.kubernetes.io/name=ui -f
```

**Cloud SQL Proxy logs:**
```bash
kubectl logs -n packpartner -l app.kubernetes.io/name=server -c cloud-sql-proxy
```

### Check Pod Status
```bash
kubectl get pods -n packpartner
kubectl describe pod <pod-name> -n packpartner
```

### Check Ingress
```bash
kubectl get ingress -n packpartner
kubectl describe ingress packpartner-ingress -n packpartner
```

---

## Costs (Estimated Monthly)

| Resource              | Tier/Size        | Monthly Cost |
|-----------------------|------------------|--------------|
| GKE (2 nodes)         | n1-standard-1    | ~$50         |
| Cloud SQL             | db-f1-micro      | ~$10         |
| Load Balancer         | Global           | ~$20         |
| Vertex AI (Gemini)    | Pay-per-request  | ~$5-10       |
| Cloud DNS             | Hosted zone      | ~$1          |
| **Total**             |                  | **~$86/mo**  |

---

## Next Steps

### Completed
- [x] ~~Fix server image build and push~~
- [x] ~~Configure database connection~~
- [x] ~~Get HTTP site live~~
- [x] ~~Google Analytics 4 integration~~ (GA ID: G-1CDW6R0RN2)
- [x] ~~Set up GitHub Actions CI/CD pipeline~~ (Workload Identity Federation, no static keys)
- [x] ~~Implement OpenAPI spec with type-safe API client~~
- [x] ~~Configure GitHub secrets for automated deployment~~ (uses Workload Identity, no secrets needed)
- [x] ~~HTTPS certificate provisioning~~ (GCP Managed Certificates + HTTPS redirect)
- [x] ~~Test full user flow on production~~
- [x] ~~Fix UX issues from real usage~~
- [x] ~~Configure automated database backups~~ (Cloud SQL daily at 3:00 AM)
- [x] ~~Optimize Docker image sizes~~ (multi-stage builds, Alpine, non-root users)
- [x] ~~Add PWA support~~ (manifest.json + service worker with caching)
- [x] ~~Multi-language support (i18n)~~ (English + Hebrew via next-intl)

### Short Term (1-7 days)
- [ ] Implement automated tests (Jest for backend, Playwright for E2E) - only 1 basic E2E test exists
- [ ] Add Prometheus/Grafana for monitoring - basic NestJS logging only
- [ ] Set up Cloud Logging exports
- [ ] Add .dockerignore files for server and UI

### Medium Term (1-4 weeks)
- [ ] Create dedicated prod GKE cluster (after quota increase)
- [ ] Add Network Policies for pod-to-pod security
- [ ] Implement caching layer (Redis) for repeated trips - Redis commented out in docker-compose
- [ ] Build Capacitor native apps for iOS/Android - config exists, no native projects yet
- [ ] Test and document database backup restore procedure

### Long Term (1-3 months)
- [ ] User accounts (optional - save lists)
- [ ] Social sharing (share packing lists)
- [ ] Trip collaboration (group trips)
- [ ] Weather API integration for real forecasts (AI currently uses general knowledge only)
- [ ] Packing tips and travel advice content
- [ ] Additional languages beyond English/Hebrew

---

## Important Notes

### Database Credentials
The production database password lives only in the Kubernetes Secret `packpartner-server-env` (packpartner namespace) and the SOPS-encrypted env files. It is never stored in this repo in plaintext.

⚠️ **Security:** Never commit .env files or live credentials. Example files only.

### Docker Platform
Always build for `linux/amd64`:
```bash
docker buildx build --platform linux/amd64 ...
```

### Workload Identity
K8s ServiceAccount must have annotation:
```yaml
metadata:
  annotations:
    iam.gke.io/gcp-service-account: [GCP_SA_EMAIL]
```

### GCE Ingress Requirements
- Services must be `type: NodePort`
- Pods must pass health checks
- ManagedCertificate resource required for SSL
- Allow 10-15 minutes for full LB provisioning

---

## Contact & Support

**Owner:** Omer Keinan (omerkeinan8@gmail.com)  
**GitHub:** https://github.com/OmerKeinan1/bagpacking  
**Domain:** pack-pals.com

---

## Changelog

### February 7, 2026 - OpenAPI Integration
- Implemented OpenAPI 3.0 specification with @nestjs/swagger
- Added Swagger UI at /api/docs for API exploration
- Generated type-safe API client for frontend using @hey-api/openapi-ts
- Replaced raw fetch calls with typed API client
- Eliminated type duplication between frontend and backend
- Updated CI/CD pipeline to auto-generate API client
- Added API.md documentation
- Benefits: Type safety, no type drift, better DX, compile-time errors

### February 5, 2026 - Production Launch
- Deployed to GKE (packpartner-cluster)
- Connected to Cloud SQL (packpartner-db-dev)
- DNS configured (pack-pals.com)
- HTTP site live, HTTPS provisioning
- Database seeded with 100+ packing items
- AI integration active and tested

### January 2026 - Initial Development
- NestJS backend with Vertex AI integration
- Next.js frontend with wizard flow
- Docker containerization
- Helm charts for Kubernetes
- CI/CD with GitHub Actions
