# Pack Pals - Smart Packing Lists

[![Deploy to Production](https://github.com/OmerKeinan1/bagpacking/actions/workflows/deploy-production.yml/badge.svg)](https://github.com/OmerKeinan1/bagpacking/actions/workflows/deploy-production.yml)
[![Pull Request CI](https://github.com/OmerKeinan1/bagpacking/actions/workflows/pull-request.yml/badge.svg)](https://github.com/OmerKeinan1/bagpacking/actions/workflows/pull-request.yml)

**Production URL:** https://pack-pals.com

Never forget what to pack again. Get personalized, AI-powered packing lists for any trip in seconds.

---

## Features

- 🤖 **AI-Powered Lists** - Google Gemini generates personalized packing lists
- 🌤️ **Weather-Aware** - Recommendations based on destination and dates
- 👤 **Personalized** - Customized for gender, age, and packing style
- ✅ **Interactive** - Check off items as you pack
- 📱 **Mobile-First** - Beautiful, responsive design
- 🚀 **Fast** - Optimized for speed and performance
- 🔒 **Secure** - No signup required, privacy-focused
- 📊 **Analytics** - Google Analytics tracking

---

## Tech Stack

**Frontend:**
- Next.js 15 (App Router)
- React 19
- Tailwind CSS
- TypeScript

**Backend:**
- NestJS 11
- PostgreSQL 16 (Cloud SQL)
- Prisma ORM
- Google Vertex AI (Gemini 2.0 Flash)

**Infrastructure:**
- Google Kubernetes Engine (GKE)
- Docker & Helm
- Google Cloud Platform
- GitHub Actions CI/CD

---

## Quick Start

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- GCP account (for AI features)

### Local Development

1. **Clone the repository:**
```bash
git clone https://github.com/OmerKeinan1/bagpacking.git
cd bagpacking
```

2. **Start the database:**
```bash
docker-compose up -d
```

3. **Run the backend:**
```bash
cd server
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run start:dev
```

4. **Run the frontend:**
```bash
cd ui
npm install
npm run dev
```

5. **Open http://localhost:3000**

---

## Documentation

- **[CONTEXT.md](CONTEXT.md)** - Complete project documentation (architecture, deployment, troubleshooting)
- **[SETUP.md](SETUP.md)** - Infrastructure setup guide
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Deployment procedures
- **[SECURITY.md](SECURITY.md)** - Security practices
- **[GOOGLE_ANALYTICS_SETUP.md](GOOGLE_ANALYTICS_SETUP.md)** - GA4 integration guide
- **[.github/GITHUB_ACTIONS_SETUP.md](.github/GITHUB_ACTIONS_SETUP.md)** - CI/CD pipeline guide

---

## Project Structure

```
bagpacking/
├── server/              # NestJS backend
│   ├── src/
│   │   ├── ai/         # Vertex AI integration
│   │   ├── packing/    # Core packing logic
│   │   ├── prisma/     # Database client
│   │   └── health/     # Health check endpoints
│   └── prisma/
│       ├── schema.prisma
│       └── seed.ts
├── ui/                  # Next.js frontend
│   ├── app/            # Pages and layouts
│   ├── components/     # React components
│   └── public/         # Static assets
├── chart/              # Helm charts
│   └── packpartner/
│       ├── values.prod.yaml
│       └── values.dev.yaml
└── scripts/            # Deployment scripts
```

---

## CI/CD Pipeline

### Automated Workflows

**Pull Requests:**
- Lint and test code
- Build Docker images
- Report status

**Push to Main:**
- Build and push images to GCR
- Deploy to production GKE cluster
- Run health checks
- Report deployment status

**Manual Rollback:**
- Rollback to previous versions
- Full audit trail

See [GitHub Actions Setup Guide](.github/GITHUB_ACTIONS_SETUP.md) for details.

---

## Deployment

### Automated (via GitHub Actions)

Simply merge to `main` - the CI/CD pipeline handles everything:

```bash
git checkout -b feature/my-feature
# Make changes
git commit -m "Add feature"
git push origin feature/my-feature
# Create PR, get approval, merge
# Deployment happens automatically!
```

### Manual (for testing)

```bash
./scripts/quick-deploy-prod.sh
```

---

## Environment Variables

### Server

```bash
DATABASE_URL=postgresql://user:pass@host:5432/dbname
NODE_ENV=production
PORT=3001
VERTEX_AI_PROJECT=project-8568f816-0751-40ec-a95
VERTEX_AI_LOCATION=us-central1
CORS_ORIGINS=https://pack-pals.com
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=50
```

### UI

```bash
NEXT_PUBLIC_API_URL=http://packpartner-server:3001
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-1CDW6R0RN2
```

---

## Database Schema

**Category** - Packing list categories (Clothing, Toiletries, etc.)  
**Template** - Trip type templates (Beach, Ski, Business, etc.)  
**Item** - Individual packing items with quantities

Items can be:
- **Universal** (everyone needs) - templateId is null
- **Template-specific** (activity-based) - linked to a template

---

## AI Integration

Pack Pals uses Google's Gemini 2.0 Flash via Vertex AI to:
- Generate personalized packing lists
- Calculate appropriate quantities based on trip duration
- Adjust recommendations for gender, age, and packing style
- Consider weather and activities

**Fallback:** If AI fails, uses database templates as backup.

---

## Security

- ✅ Input validation on all endpoints
- ✅ Rate limiting (50 requests/minute)
- ✅ CORS restricted to pack-pals.com
- ✅ Security headers (Helmet, CSP, HSTS)
- ✅ Non-root Docker containers
- ✅ Private Cloud SQL connectivity
- ✅ Workload Identity for GKE
- ✅ No PII collection (privacy-first)

---

## Monitoring

**Health Checks:**
- Liveness: `/api/health/liveness`
- Readiness: `/api/health/readiness`

**Analytics:**
- Google Analytics 4 (Realtime tracking)
- User flow analytics
- Device and geographic data

**Logs:**
```bash
# Server logs
kubectl logs -n packpartner -l app.kubernetes.io/name=server -f

# UI logs
kubectl logs -n packpartner -l app.kubernetes.io/name=ui -f
```

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

The CI pipeline will automatically test your changes.

---

## Costs

Estimated monthly infrastructure costs: **~$86/month**

- GKE (2 nodes): ~$50
- Cloud SQL: ~$10
- Load Balancer: ~$20
- Vertex AI: ~$5-10 (usage-based)
- Cloud DNS: ~$1

---

## License

All rights reserved © 2026 Pack Pals

---

## Support

- **Issues:** https://github.com/OmerKeinan1/bagpacking/issues
- **Documentation:** See docs/ folder
- **Email:** omerkeinan8@gmail.com

---

## Roadmap

### Short Term (1-7 days)
- [ ] Automated tests (Jest, Playwright)
- [ ] Monitoring (Prometheus/Grafana)
- [ ] Load testing

### Medium Term (1-4 weeks)
- [ ] Redis caching layer
- [ ] iOS/Android apps (Capacitor)
- [ ] PWA offline support
- [ ] Network policies

### Long Term (1-3 months)
- [ ] Multi-language support (i18n)
- [ ] User accounts (optional, save lists)
- [ ] Social sharing
- [ ] Trip collaboration
- [ ] Weather API integration

---

**Built with ❤️ by Omer Keinan**

⭐ Star this repo if you find it helpful!
