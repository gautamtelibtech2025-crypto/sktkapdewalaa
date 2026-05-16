# SKT KAPDEWALA — Enterprise Fashion E-Commerce Platform

> Premium clothing brand platform with multi-store inventory, cinematic UI, and enterprise-grade backend.

---

## 🏗️ Architecture Overview

```
skt-kapdewala/
├── frontend/          → Next.js 15 + TypeScript + Tailwind + Framer Motion
├── backend/           → NestJS + Prisma + PostgreSQL + Redis
├── admin-dashboard/   → Next.js 14 + ShadCN UI + Recharts
├── database/          → PostgreSQL schemas, migrations, seeders
├── docker/            → Dockerfiles per service
├── nginx/             → Reverse proxy configuration
├── scripts/           → Deploy & utility scripts
└── docs/              → API docs, architecture guides
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+

### 1. Clone & Install

```bash
git clone <repo-url>
cd skt-kapdewala

# Install all dependencies
npm run install:all
```

### 2. Environment Setup

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
cp admin-dashboard/.env.example admin-dashboard/.env.local
# Fill in your credentials
```

### 3. Docker Development

```bash
docker-compose up -d
```

### 4. Database Setup

```bash
cd backend
npx prisma migrate dev
npx prisma db seed
```

### 5. Start Development

```bash
npm run dev
# Frontend:  http://localhost:3000
# Backend:   http://localhost:4000
# Admin:     http://localhost:3001
```

---

## 🛍️ Stores

| Store | Location | Slug |
|-------|----------|------|
| SKT Bhinder | Bhinder, Rajasthan | `skt-bhinder` |
| SKT Udaipur | Udaipur, Rajasthan | `skt-udaipur` |
| SKT Commerce | Online Only | `skt-commerce` |

---

## 📦 Features

### Customer
- Browse without login
- OTP + Email authentication
- Add to cart / Wishlist
- Online payment (Razorpay)
- Cash on Delivery
- Pay at Store
- Store Pickup
- Order Tracking
- Multi-store inventory

### Admin
- Product & Category management
- Inventory per store
- Order management & fulfillment
- User management
- Coupon system
- Banner & homepage builder
- Revenue analytics & charts
- Media uploads (Cloudinary)
- Return management

---

## 🔐 Authentication

- Firebase OTP (mobile)
- Firebase Email/Password
- JWT access + refresh tokens
- RBAC (customer, admin, store_manager, superadmin)

---

## 💳 Payment

- Razorpay (cards, UPI, wallets, netbanking)
- Cash on Delivery
- Pay at Store (QR code)

---

## 🛡️ Security

- Helmet.js headers
- CSRF protection
- Rate limiting (per IP + per user)
- Input validation (class-validator)
- SQL injection prevention (Prisma parameterized)
- JWT RS256 signing
- Encrypted PII fields

---

## 📊 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS |
| UI | ShadCN, Radix UI, Framer Motion, GSAP |
| 3D | Three.js, React Three Fiber, Drei |
| Backend | NestJS 10, Node.js 20, TypeScript |
| ORM | Prisma 5 |
| Database | PostgreSQL 15 |
| Cache | Redis 7 |
| Search | Meilisearch |
| Queue | BullMQ |
| Auth | Firebase + JWT |
| Storage | Cloudinary |
| Payments | Razorpay |
| Monitoring | Sentry, Grafana |
| CI/CD | GitHub Actions |
| Containers | Docker, Docker Compose |
| Proxy | Nginx |

---

## 🌐 Deployment

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for full production deployment guide.

Quick deploy options:
- **Vercel** — Frontend + Admin Dashboard
- **Railway / Render** — Backend API
- **Supabase** — PostgreSQL
- **Upstash** — Redis
- **Cloudinary** — Media CDN

---

## 📄 License

Proprietary — SKT KAPDEWALA © 2024
