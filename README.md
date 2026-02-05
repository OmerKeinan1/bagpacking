# PackPartner - Smart Packing Lists

Never forget what to pack again. Get personalized packing lists powered by AI.

## Features

- **Conversational Wizard**: Simple 3-step flow (destination → duration → activities)
- **AI-Powered**: Gemini 2.0 Flash enhances lists based on your trip
- **Pre-Flight Tasks**: Reminders for visa, insurance, passport, etc.
- **Mobile-First**: Beautiful PWA installable on any device
- **Native Apps**: Deploy to iOS/Android with Capacitor
- **No Signup**: Start packing immediately, no account needed

## Quick Start

See [SETUP.md](SETUP.md) for detailed setup instructions.

```bash
# 1. Start database
docker-compose up -d

# 2. Setup server
cd server && npm install && npx prisma generate && npx prisma db push && npm run db:seed && npm run start:dev

# 3. Setup UI (in another terminal)
cd ui && npm install && npm run dev

# 4. Open http://localhost:3000
```

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     GKE Cluster                             │
│  ┌─────────────┐      ┌─────────────┐      ┌────────────┐  │
│  │     UI      │      │   Server    │      │  Cloud SQL │  │
│  │  (Next.js)  │◄────►│  (NestJS)   │◄────►│ PostgreSQL │  │
│  └─────────────┘      └──────┬──────┘      └────────────┘  │
│                              │                              │
│                              ▼                              │
│                       ┌────────────┐                        │
│                       │ Vertex AI  │                        │
│                       │  (Gemini)  │                        │
│                       └────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

## Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | Next.js 15, React 19, Tailwind CSS |
| Backend | NestJS 11, Prisma, PostgreSQL |
| AI | Google Vertex AI (Gemini 2.0 Flash) |
| Infrastructure | GKE, Helm, Docker |
| CI/CD | GitHub Actions |
| Secrets | SOPS with GCP KMS |

## Project Structure

```
bagpacking/
├── server/                    # NestJS API
│   ├── prisma/               # Database schema & migrations
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── ai/              # Vertex AI Gemini integration
│   │   │   ├── vertex-ai.service.ts
│   │   │   └── input-sanitizer.service.ts
│   │   ├── config/          # Environment validation
│   │   ├── health/          # Health check endpoints
│   │   ├── packing/         # Packing list generation
│   │   └── prisma/          # Database service
│   └── Dockerfile
├── ui/                       # Next.js frontend
│   ├── app/
│   │   ├── page.tsx         # Landing page
│   │   ├── wizard/          # Trip wizard
│   │   └── list/            # Packing checklist
│   ├── components/
│   └── Dockerfile
├── chart/packpartner/            # Helm charts
│   ├── charts/
│   │   ├── server/
│   │   └── ui/
│   ├── values.yaml
│   ├── values.dev.yaml
│   └── values.prod.yaml
├── .github/workflows/        # CI/CD
│   ├── ci.yml
│   └── deploy.yml
└── docker-compose.yml        # Local development
```

## Prerequisites

- Node.js 20+
- Docker & Docker Compose
- GCP account with Vertex AI enabled (for AI features)
- Optional: Helm, kubectl (for GKE deployment)

## Security

### AI Agent Protection

The AI service includes multiple layers of protection against prompt injection:

1. **Input Sanitization** - Removes control characters and suspicious patterns
2. **Injection Detection** - Blocks requests containing known attack patterns
3. **Hardened System Prompt** - Clear role boundaries with security rules
4. **Output Validation** - Validates response structure before returning
5. **Rate Limiting** - Prevents abuse via throttling

### Backend Security

- **Helmet** - Security headers (CSP, X-Frame-Options, etc.)
- **CORS** - Explicit origin whitelist
- **Validation** - Global validation pipe with whitelist mode
- **Rate Limiting** - Configurable request throttling

### Secrets Management

Secrets are encrypted with SOPS using GCP KMS:

```bash
# Encrypt secrets
sops -e .env.dev > .env.dev.encrypted

# Decrypt secrets
sops -d .env.dev.encrypted > .env.dev
```

## Deployment to GKE

See [SETUP.md](SETUP.md) for complete deployment guide including:
- GKE cluster setup
- Cloud SQL configuration
- SOPS secrets encryption
- Helm deployment
- GitHub Actions CI/CD setup

### Environments

| Environment | Branch | GCP Project | Domain |
|-------------|--------|-------------|--------|
| Development | develop | packpartner-dev | dev.packpartner.app |
| Production | main | packpartner-prod | packpartner.app |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health/liveness` | Kubernetes liveness probe |
| GET | `/api/health/readiness` | Kubernetes readiness probe |
| GET | `/api/templates` | List trip type templates |
| POST | `/api/generate` | Generate packing list |

### Generate List Request

```json
{
  "destination": "beach",
  "duration": "4-7",
  "activities": ["swimming", "dining"],
  "customNotes": "Attending a beach wedding"
}
```

## License

MIT
