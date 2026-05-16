# SKT KAPDEWALA — Production Deployment Guide

## Architecture

```
Internet → Cloudflare CDN → Nginx Reverse Proxy
                                  ├── Frontend (Vercel / Docker)
                                  ├── Admin (Vercel / Docker)
                                  └── Backend (Railway / Docker)
                                        ├── PostgreSQL (Supabase / RDS)
                                        ├── Redis (Upstash / ElastiCache)
                                        └── Meilisearch (Meilisearch Cloud)
```

---

## Option A — Fully Managed (Recommended for Start)

### 1. Database — Supabase (Free → $25/mo)

1. Create project at [supabase.com](https://supabase.com)
2. Run schema: **Database → SQL Editor → paste `database/schemas/init.sql`**
3. Copy `DATABASE_URL` from **Settings → Database → Connection string (URI)**

### 2. Redis — Upstash (Free → Pay-per-use)

1. Create Redis database at [upstash.com](https://upstash.com)
2. Copy `REDIS_URL` from dashboard

### 3. Meilisearch — Meilisearch Cloud ($0 / 10k docs free)

1. Create instance at [cloud.meilisearch.com](https://cloud.meilisearch.com)
2. Copy `MEILI_HOST` and `MEILI_MASTER_KEY`

### 4. Backend — Railway ($5/mo)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
cd backend
railway login
railway init
railway up

# Set environment variables in Railway dashboard
# All vars from backend/.env.example
```

### 5. Frontend + Admin — Vercel (Free)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy frontend
cd frontend
vercel --prod

# Deploy admin
cd ../admin-dashboard
vercel --prod
```

Set environment variables in Vercel dashboard for each project.

---

## Option B — Docker Self-Hosted (VPS/AWS EC2)

### Prerequisites
- Ubuntu 22.04+ VPS (minimum 2 vCPU, 4GB RAM)
- Docker + Docker Compose installed
- Domain pointing to server IP

### 1. Server Setup

```bash
# Update & install Docker
sudo apt update && sudo apt upgrade -y
sudo apt install docker.io docker-compose-v2 -y
sudo systemctl enable --now docker
sudo usermod -aG docker $USER

# Clone repo
git clone <repo-url> /opt/skt-kapdewala
cd /opt/skt-kapdewala
```

### 2. Environment Configuration

```bash
# Copy and fill env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
cp admin-dashboard/.env.example admin-dashboard/.env.local

# Edit with your values
nano backend/.env
```

### 3. SSL with Let's Encrypt

```bash
sudo apt install certbot -y

# Get certificates (replace with your domains)
sudo certbot certonly --standalone \
  -d sktkapdewala.com \
  -d www.sktkapdewala.com \
  -d admin.sktkapdewala.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

Update `nginx/nginx.conf` with SSL configuration:
```nginx
server {
    listen 443 ssl http2;
    ssl_certificate /etc/letsencrypt/live/sktkapdewala.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/sktkapdewala.com/privkey.pem;
    # ... rest of config
}
```

### 4. Build & Launch

```bash
# Build all images
docker compose build

# Start services
docker compose up -d

# Run database migrations
docker compose exec backend npx prisma migrate deploy

# Seed initial data
docker compose exec backend npx prisma db seed

# Watch logs
docker compose logs -f
```

### 5. Health Check

```bash
# Check all containers running
docker compose ps

# Test API
curl http://localhost:4000/api/health

# Test frontend
curl http://localhost:3000
```

---

## Option C — AWS (Production Scale)

### Recommended Stack
- **EC2** — t3.medium for backend (2 vCPU, 4GB)
- **RDS** — PostgreSQL 15, db.t3.micro
- **ElastiCache** — Redis cluster, cache.t3.micro
- **S3 + CloudFront** — Frontend static hosting
- **ECR + ECS Fargate** — Containerized backend
- **ALB** — Application Load Balancer
- **Route 53** — DNS management

### Estimated Monthly Cost
| Service | Cost |
|---------|------|
| ECS Fargate (backend) | ~$25 |
| RDS PostgreSQL | ~$15 |
| ElastiCache Redis | ~$13 |
| ALB | ~$16 |
| S3 + CloudFront | ~$5 |
| **Total** | **~$74/mo** |

---

## Firebase Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create project → Enable **Authentication**
3. Enable sign-in methods: **Phone**, **Email/Password**, **Google**
4. Add authorized domains: `sktkapdewala.com`, `localhost`
5. Generate service account key: **Project Settings → Service Accounts → Generate new private key**
6. Copy values to `backend/.env` FIREBASE_* variables
7. Copy web config to `frontend/.env.local` NEXT_PUBLIC_FIREBASE_* variables

---

## Razorpay Setup

1. Create account at [dashboard.razorpay.com](https://dashboard.razorpay.com)
2. Get API keys: **Settings → API Keys**
3. Set webhook URL: `https://api.sktkapdewala.com/api/payments/webhook`
4. Select webhook events: `payment.captured`, `payment.failed`, `refund.created`
5. Copy webhook secret to `backend/.env`

---

## Cloudinary Setup

1. Create account at [cloudinary.com](https://cloudinary.com)
2. Go to **Dashboard** → copy Cloud Name, API Key, API Secret
3. Create upload presets for products and banners (optional)

---

## Post-Deployment Checklist

- [ ] All environment variables set
- [ ] Database migrations run
- [ ] Seed data loaded (stores, default settings)
- [ ] Firebase authentication working
- [ ] Razorpay test payment successful
- [ ] Cloudinary image upload working
- [ ] Meilisearch products indexed
- [ ] SSL certificates valid
- [ ] Nginx reverse proxy routing correctly
- [ ] Admin dashboard accessible at admin.sktkapdewala.com
- [ ] Error monitoring (Sentry) receiving events
- [ ] Backup schedule configured for PostgreSQL

---

## Monitoring & Maintenance

```bash
# View logs
docker compose logs -f backend

# Database backup
docker compose exec postgres pg_dump -U skt_user skt_kapdewala > backup_$(date +%Y%m%d).sql

# Update deployment
git pull origin main
docker compose build backend
docker compose up -d backend

# Scale backend (if needed)
docker compose up -d --scale backend=3
```

---

## Environment Variables Reference

See individual `.env.example` files in each service directory for complete reference.
