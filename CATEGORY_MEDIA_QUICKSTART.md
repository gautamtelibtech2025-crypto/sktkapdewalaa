# Quick Start: Dynamic Categories & Media Upload

## 🚀 Getting Started

### 1. Start the Backend
```bash
cd backend
npm run start:dev
```

The backend will automatically create the `uploads/` directory structure.

### 2. Start Admin Dashboard
```bash
cd admin-dashboard
npm run dev
```

Access at: http://localhost:3001

### 3. Start Storefront
```bash
cd frontend
npm run dev
```

Access at: http://localhost:3000

---

## 📁 Create Your First Category

### Via Admin Dashboard

1. **Navigate to Categories**
   - Go to http://localhost:3001/dashboard/categories
   - Click "Add Category"

2. **Fill Category Details**
   ```
   Name: Shirts
   Description: Premium cotton shirts for men
   Icon: 👕 (optional)
   Sort Order: 1
   ```

3. **Upload Category Image**
   - Click the upload area
   - Select an image (JPG, PNG, WEBP)
   - Max size: 20MB
   - Image will be saved to `backend/uploads/categories/`

4. **Save**
   - Click "Create Category"
   - Category is now in database
   - Automatically appears in storefront

### Via API

```bash
# Create category
curl -X POST http://localhost:4000/api/categories \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Shirts",
    "description": "Premium cotton shirts",
    "sortOrder": 1
  }'

# Upload category image
curl -X POST http://localhost:4000/api/media/categories/image \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@shirt-category.jpg"
```

---

## 🛍️ Create Your First Product

### Via Admin Dashboard

1. **Navigate to Products**
   - Go to http://localhost:3001/dashboard/products
   - Click "Add Product"

2. **Enter Basic Info**
   ```
   Product Name: Premium Cotton Shirt
   Description: High-quality cotton shirt...
   Category: Select "Shirts" (dynamically loaded)
   Brand: SKT KAPDEWALA
   Status: Active
   ```

3. **Upload Product Images**
   - Scroll to "Product Images" section
   - Click upload area or drag files
   - Select multiple images (JPG, PNG, WEBP)
   - Images upload immediately
   - Preview thumbnails appear
   - Can remove images with X button

4. **Add Variants**
   ```
   Variant 1:
   - Size: M
   - Color: Blue
   - Price: 1299
   - Compare Price: 1799
   ```

5. **Save Product**
   - Click "Create Product"
   - Product saved to database
   - Images associated with product
   - Immediately visible on storefront

---

## 🖼️ Upload Locations

### Local Storage (Default)
```
backend/uploads/
├── products/          # Product images & videos
│   └── 1234567890-shirt.jpg
├── categories/        # Category images
│   └── 1234567891-shirts-cat.jpg
└── banners/          # Banner images
    └── 1234567892-sale-banner.jpg
```

### Access URLs
```
http://localhost:4000/uploads/products/1234567890-shirt.jpg
http://localhost:4000/uploads/categories/1234567891-shirts-cat.jpg
http://localhost:4000/uploads/banners/1234567892-sale-banner.jpg
```

### Cloudinary (Optional)
If you configure Cloudinary credentials in `.env`:
```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

System automatically uses Cloudinary instead of local storage.

---

## ✅ Verify Integration

### 1. Check Category in Storefront
```bash
# Visit storefront
http://localhost:3000

# Categories should appear in navigation
# Click on "Shirts" category
http://localhost:3000/categories/shirts
```

### 2. Check Product Display
```bash
# Visit product page
http://localhost:3000/products/premium-cotton-shirt

# Should show:
# - Real uploaded images
# - Correct category
# - All product details
```

### 3. Check Admin
```bash
# Categories page
http://localhost:3001/dashboard/categories
# Should show all categories with images

# Products page
http://localhost:3001/dashboard/products
# Should show products with correct categories
```

---

## 🔧 Troubleshooting

### Images Not Uploading

**Check 1: File Size**
```
Max size: 20MB
Reduce image size if larger
```

**Check 2: File Type**
```
Allowed: JPG, JPEG, PNG, WEBP (images)
Allowed: MP4, WEBM (videos)
```

**Check 3: Uploads Directory**
```bash
# Check if directory exists
ls backend/uploads/

# Check permissions
chmod 755 backend/uploads/
```

**Check 4: Backend Logs**
```bash
# Check for errors
cd backend
npm run start:dev
# Watch console for upload errors
```

### Categories Not Appearing

**Check 1: Database**
```bash
# Connect to database
docker compose exec postgres psql -U skt_user -d skt_kapdewala

# Check categories
SELECT id, name, slug, is_active FROM categories;
```

**Check 2: API Response**
```bash
# Test API
curl http://localhost:4000/api/categories

# Should return array of categories
```

**Check 3: Frontend**
```bash
# Check browser console
# Open DevTools → Network tab
# Look for /api/categories request
```

### Images Not Displaying

**Check 1: URL Format**
```
Local: http://localhost:4000/uploads/products/filename.jpg
Cloudinary: https://res.cloudinary.com/...
```

**Check 2: CORS**
```
Backend should allow frontend origin
Check backend/src/main.ts CORS config
```

**Check 3: Static Serving**
```bash
# Test direct access
curl http://localhost:4000/uploads/products/filename.jpg

# Should return image data
```

---

## 📊 Database Schema

### Categories Table
```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY,
  name VARCHAR NOT NULL,
  slug VARCHAR UNIQUE NOT NULL,
  description TEXT,
  image_url VARCHAR,
  icon VARCHAR,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  seo_title VARCHAR,
  seo_desc TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Product Media Table
```sql
CREATE TABLE product_media (
  id UUID PRIMARY KEY,
  product_id UUID REFERENCES products(id),
  variant_id UUID REFERENCES product_variants(id),
  url VARCHAR NOT NULL,
  public_id VARCHAR,
  type VARCHAR NOT NULL, -- 'image' or 'video'
  alt_text VARCHAR,
  sort_order INTEGER DEFAULT 0,
  width INTEGER,
  height INTEGER,
  size_bytes BIGINT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🎯 Common Tasks

### Add Multiple Categories
```bash
# Use the admin dashboard
# Or bulk insert via SQL

INSERT INTO categories (id, name, slug, sort_order, is_active) VALUES
  (gen_random_uuid(), 'Shirts', 'shirts', 1, true),
  (gen_random_uuid(), 'Jeans', 'jeans', 2, true),
  (gen_random_uuid(), 'Jackets', 'jackets', 3, true);
```

### Bulk Upload Images
```bash
# Use admin dashboard multiple file select
# Or API loop

for file in *.jpg; do
  curl -X POST http://localhost:4000/api/media/products/PRODUCT_ID/images \
    -H "Authorization: Bearer TOKEN" \
    -F "file=@$file"
done
```

### Change Storage to Cloudinary
```bash
# Add to backend/.env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Restart backend
# New uploads will use Cloudinary
```

---

## 🚀 Production Deployment

### 1. Configure Storage
```bash
# Option A: Local Storage
# Mount uploads directory as volume
docker-compose.yml:
  volumes:
    - ./uploads:/app/uploads

# Option B: Cloudinary
# Set environment variables
CLOUDINARY_CLOUD_NAME=prod-cloud
CLOUDINARY_API_KEY=prod-key
CLOUDINARY_API_SECRET=prod-secret
```

### 2. Backup Strategy
```bash
# Local storage: Backup uploads directory
tar -czf uploads-backup.tar.gz backend/uploads/

# Cloudinary: Automatic backups
```

### 3. CDN Setup (Optional)
```bash
# Serve uploads via CDN
# Update BASE_URL in media.service.ts
# Or use Cloudinary CDN
```

---

## ✅ Success Checklist

- [ ] Backend running on port 4000
- [ ] Admin dashboard on port 3001
- [ ] Storefront on port 3000
- [ ] Can create categories
- [ ] Categories appear in storefront
- [ ] Can upload category images
- [ ] Can create products
- [ ] Can select categories dynamically
- [ ] Can upload product images
- [ ] Images display in admin
- [ ] Images display on storefront
- [ ] No mock data anywhere

---

**Ready to Use!** 🎉

Your ecommerce platform now has a fully functional dynamic category and media upload system.
