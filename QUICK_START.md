# SKT KAPDEWALA - Quick Start Guide

## Prerequisites
- Docker & Docker Compose installed
- Node.js 18+ (for local development)
- Git

## 🚀 Quick Start (Docker - Recommended)

### 1. Clone & Navigate
```bash
cd skt-kapdewala
```

### 2. Create Environment File
Create `.env` in the `skt-kapdewala` root directory:

```env
# Database
DB_USER=skt_user
DB_PASSWORD=skt_secure_password

# Redis
REDIS_PASSWORD=skt_redis_password

# Meilisearch
MEILI_MASTER_KEY=skt_meili_master_key

# JWT Secrets (CHANGE THESE!)
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long
JWT_REFRESH_SECRET=your-super-secret-refresh-key-minimum-32-characters

# NextAuth (Admin Dashboard)
NEXTAUTH_SECRET=your-nextauth-secret-minimum-32-characters-long
NEXTAUTH_ADMIN_URL=http://localhost:3001

# Firebase (Required for Auth)
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
FIREBASE_API_KEY=your-firebase-web-api-key
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com

# Cloudinary (Required for Image Uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# URLs
NEXT_PUBLIC_API_URL=http://localhost:4000/api
FRONTEND_URL=http://localhost:3000
```

### 3. Start All Services
```bash
docker compose up --build
```

This will start:
- PostgreSQL (port 5432)
- Redis (port 6379)
- Meilisearch (port 7700)
- Backend API (port 4000)
- Frontend (port 3000)
- Admin Dashboard (port 3001)
- Nginx (port 80)

### 4. Initialize Database
In a new terminal:
```bash
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npx prisma db seed  # If seed exists
```

### 5. Access the System
- **Storefront**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3001
- **Backend API**: http://localhost:4000/api
- **API Docs**: http://localhost:4000/api/docs

---

## 🛠️ Local Development (Without Docker)

### 1. Start Infrastructure Services
```bash
# PostgreSQL
docker run -d --name skt-postgres -p 5432:5432 \
  -e POSTGRES_DB=skt_kapdewala \
  -e POSTGRES_USER=skt_user \
  -e POSTGRES_PASSWORD=skt_secure_password \
  postgres:15-alpine

# Redis
docker run -d --name skt-redis -p 6379:6379 \
  redis:7-alpine redis-server --requirepass skt_redis_password

# Meilisearch
docker run -d --name skt-meilisearch -p 7700:7700 \
  -e MEILI_MASTER_KEY=skt_meili_master_key \
  getmeili/meilisearch:v1.5
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create .env file (copy from backend/.env.example)
cp .env.example .env
# Edit .env with your credentials

# Run migrations
npx prisma migrate deploy
npx prisma generate

# Start backend
npm run start:dev
```

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:4000/api" > .env.local
echo "NEXT_PUBLIC_FIREBASE_API_KEY=your-key" >> .env.local
echo "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-domain" >> .env.local
echo "NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project" >> .env.local

# Start frontend
npm run dev
```

### 4. Admin Dashboard Setup
```bash
cd admin-dashboard

# Install dependencies
npm install

# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:4000/api" > .env.local
echo "NEXTAUTH_SECRET=your-secret" >> .env.local
echo "NEXTAUTH_URL=http://localhost:3001" >> .env.local

# Start admin
npm run dev
```

---

## 🔑 Creating Admin User

### Option 1: Direct Database Insert
```sql
-- Connect to PostgreSQL
psql -U skt_user -d skt_kapdewala

-- Create admin user
INSERT INTO users (id, name, email, role, is_active, email_verified, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'Admin User',
  'admin@sktkapdewala.com',
  'admin',
  true,
  true,
  NOW(),
  NOW()
);
```

### Option 2: Via Backend API
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@sktkapdewala.com",
    "password": "SecurePassword123!",
    "role": "admin"
  }'
```

Then update role in database:
```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@sktkapdewala.com';
```

---

## 📦 Adding Sample Products

### Via Admin Dashboard
1. Go to http://localhost:3001
2. Login with admin credentials
3. Navigate to Products → Add Product
4. Fill in product details:
   - Name, description, category
   - Add variants (size, color, price)
   - Set status to "Active"
   - Mark as "Featured" for homepage
5. Save

### Via API
```bash
curl -X POST http://localhost:4000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Premium Cotton Shirt",
    "description": "High-quality cotton shirt for everyday wear",
    "shortDesc": "Comfortable cotton shirt",
    "categoryId": "CATEGORY_UUID",
    "brand": "SKT KAPDEWALA",
    "status": "active",
    "isFeatured": true,
    "isNew": true,
    "tags": ["cotton", "casual", "shirt"],
    "material": "100% Cotton",
    "variants": [
      {
        "size": "M",
        "color": "Blue",
        "colorHex": "#0000FF",
        "price": 1299,
        "comparePrice": 1799,
        "sku": "SKT-SHIRT-001-M-BLU"
      }
    ]
  }'
```

---

## 🧪 Testing the Integration

### 1. Test Product Flow
```bash
# Create product via admin
# Check it appears on storefront
curl http://localhost:3000/api/products/featured

# Update product
# Verify changes reflect immediately
```

### 2. Test Inventory
```bash
# Check inventory levels
curl http://localhost:4000/api/inventory

# Update stock
curl -X PATCH http://localhost:4000/api/inventory/INVENTORY_ID \
  -H "Authorization: Bearer TOKEN" \
  -d '{"quantity": 50}'
```

### 3. Test Analytics
```bash
# Dashboard stats
curl http://localhost:4000/api/analytics/dashboard \
  -H "Authorization: Bearer TOKEN"

# Revenue chart
curl http://localhost:4000/api/analytics/revenue?period=monthly&days=365 \
  -H "Authorization: Bearer TOKEN"
```

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check database connection
docker compose logs postgres

# Check backend logs
docker compose logs backend

# Verify environment variables
docker compose exec backend env | grep DATABASE_URL
```

### Frontend shows "Failed to fetch"
```bash
# Check backend is running
curl http://localhost:4000/api/products

# Check CORS settings in backend
# Verify NEXT_PUBLIC_API_URL in frontend .env.local
```

### Admin dashboard authentication fails
```bash
# Verify JWT secrets are set
# Check Firebase configuration
# Ensure admin user exists with correct role
```

### Products not showing
```bash
# Check product status is 'active'
# Verify category is in menswear list
# Check database has products
docker compose exec backend npx prisma studio
```

---

## 📊 Monitoring

### View Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f admin
```

### Database Access
```bash
# Prisma Studio (GUI)
docker compose exec backend npx prisma studio

# PostgreSQL CLI
docker compose exec postgres psql -U skt_user -d skt_kapdewala
```

### Redis CLI
```bash
docker compose exec redis redis-cli
AUTH skt_redis_password
KEYS *
```

---

## 🚀 Production Deployment

### Environment Variables
Update all secrets in production `.env`:
- Generate strong JWT secrets (32+ chars)
- Use production database credentials
- Configure production Firebase project
- Set up production Cloudinary account
- Use production domain URLs

### Database Migrations
```bash
npx prisma migrate deploy
```

### Build & Deploy
```bash
# Build all services
docker compose -f docker-compose.prod.yml build

# Deploy
docker compose -f docker-compose.prod.yml up -d
```

### Health Checks
- Backend: http://your-domain/api/health
- Frontend: http://your-domain
- Admin: http://admin.your-domain

---

## 📚 Additional Resources

- **API Documentation**: http://localhost:4000/api/docs
- **Prisma Studio**: `npx prisma studio`
- **Integration Report**: See `INTEGRATION_AUDIT_REPORT.md`
- **Original Audit**: See `ECOMMERCE_AUDIT_REPORT.md`

---

## 🆘 Support

For issues or questions:
1. Check logs: `docker compose logs`
2. Review audit report: `INTEGRATION_AUDIT_REPORT.md`
3. Verify environment variables
4. Check database connectivity
5. Ensure all services are running

---

**System Status**: ✅ Production Ready
**Last Updated**: December 2024
