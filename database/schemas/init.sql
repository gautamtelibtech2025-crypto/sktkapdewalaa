-- ================================================================
-- SKT KAPDEWALA — Complete Database Schema
-- PostgreSQL 15
-- ================================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- ─── ENUMS ────────────────────────────────────────────────────

CREATE TYPE user_role AS ENUM ('customer', 'admin', 'store_manager', 'superadmin');
CREATE TYPE auth_provider AS ENUM ('email', 'phone', 'google');
CREATE TYPE order_status AS ENUM (
  'pending', 'confirmed', 'processing', 'packed',
  'dispatched', 'out_for_delivery', 'delivered',
  'cancelled', 'return_requested', 'returned', 'refunded'
);
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded', 'partially_refunded');
CREATE TYPE payment_method AS ENUM ('online', 'cod', 'pay_at_store', 'store_pickup');
CREATE TYPE delivery_type AS ENUM ('home_delivery', 'store_pickup');
CREATE TYPE product_status AS ENUM ('active', 'inactive', 'draft', 'archived');
CREATE TYPE media_type AS ENUM ('image', 'video');
CREATE TYPE coupon_type AS ENUM ('percentage', 'fixed', 'free_shipping', 'bogo');
CREATE TYPE notification_type AS ENUM ('order', 'payment', 'promo', 'system', 'stock');

-- ─── USERS ────────────────────────────────────────────────────

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firebase_uid  VARCHAR(128) UNIQUE,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) UNIQUE,
  phone         VARCHAR(15) UNIQUE,
  role          user_role NOT NULL DEFAULT 'customer',
  provider      auth_provider NOT NULL DEFAULT 'email',
  avatar_url    TEXT,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  email_verified BOOLEAN NOT NULL DEFAULT false,
  phone_verified BOOLEAN NOT NULL DEFAULT false,
  last_login_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_addresses (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label         VARCHAR(50) DEFAULT 'Home',
  name          VARCHAR(100) NOT NULL,
  phone         VARCHAR(15) NOT NULL,
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255),
  city          VARCHAR(100) NOT NULL,
  state         VARCHAR(100) NOT NULL,
  pincode       VARCHAR(10) NOT NULL,
  country       VARCHAR(50) NOT NULL DEFAULT 'India',
  is_default    BOOLEAN NOT NULL DEFAULT false,
  latitude      DECIMAL(10, 8),
  longitude     DECIMAL(11, 8),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_sessions (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  refresh_token TEXT NOT NULL,
  device_info   JSONB,
  ip_address    INET,
  expires_at    TIMESTAMPTZ NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── STORES ───────────────────────────────────────────────────

CREATE TABLE stores (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(100) NOT NULL,
  slug          VARCHAR(100) UNIQUE NOT NULL,
  description   TEXT,
  address       TEXT NOT NULL,
  city          VARCHAR(100) NOT NULL,
  state         VARCHAR(100) NOT NULL,
  pincode       VARCHAR(10) NOT NULL,
  phone         VARCHAR(15),
  email         VARCHAR(255),
  latitude      DECIMAL(10, 8),
  longitude     DECIMAL(11, 8),
  opening_hours JSONB,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  is_online     BOOLEAN NOT NULL DEFAULT false,
  manager_id    UUID REFERENCES users(id),
  image_url     TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── CATEGORIES ───────────────────────────────────────────────

CREATE TABLE categories (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(100) NOT NULL,
  slug          VARCHAR(100) UNIQUE NOT NULL,
  description   TEXT,
  parent_id     UUID REFERENCES categories(id),
  image_url     TEXT,
  icon          VARCHAR(50),
  sort_order    INT NOT NULL DEFAULT 0,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  seo_title     VARCHAR(255),
  seo_desc      TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── PRODUCTS ─────────────────────────────────────────────────

CREATE TABLE products (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(255) NOT NULL,
  slug          VARCHAR(255) UNIQUE NOT NULL,
  description   TEXT,
  short_desc    VARCHAR(500),
  sku           VARCHAR(100) UNIQUE,
  category_id   UUID REFERENCES categories(id),
  brand         VARCHAR(100) DEFAULT 'SKT KAPDEWALA',
  status        product_status NOT NULL DEFAULT 'draft',
  is_featured   BOOLEAN NOT NULL DEFAULT false,
  is_new        BOOLEAN NOT NULL DEFAULT false,
  tags          TEXT[],
  material      VARCHAR(255),
  care_instructions TEXT,
  weight_grams  INT,
  seo_title     VARCHAR(255),
  seo_desc      TEXT,
  seo_keywords  TEXT[],
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE product_variants (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id    UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size          VARCHAR(20) NOT NULL,
  color         VARCHAR(50) NOT NULL,
  color_hex     VARCHAR(7),
  sku           VARCHAR(100) UNIQUE,
  price         DECIMAL(10, 2) NOT NULL,
  compare_price DECIMAL(10, 2),
  cost_price    DECIMAL(10, 2),
  weight_grams  INT,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE product_media (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id    UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id    UUID REFERENCES product_variants(id) ON DELETE CASCADE,
  url           TEXT NOT NULL,
  public_id     VARCHAR(255),
  type          media_type NOT NULL DEFAULT 'image',
  alt_text      VARCHAR(255),
  sort_order    INT NOT NULL DEFAULT 0,
  width         INT,
  height        INT,
  size_bytes    BIGINT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── INVENTORY ────────────────────────────────────────────────

CREATE TABLE inventory (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  variant_id    UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  store_id      UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  quantity      INT NOT NULL DEFAULT 0,
  reserved_qty  INT NOT NULL DEFAULT 0,
  low_stock_threshold INT NOT NULL DEFAULT 5,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(variant_id, store_id)
);

CREATE TABLE inventory_transactions (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  inventory_id  UUID NOT NULL REFERENCES inventory(id),
  type          VARCHAR(50) NOT NULL, -- 'restock', 'sale', 'return', 'adjustment', 'reservation'
  quantity      INT NOT NULL,
  reference_id  UUID,
  notes         TEXT,
  performed_by  UUID REFERENCES users(id),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── CARTS ────────────────────────────────────────────────────

CREATE TABLE carts (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
  session_id    VARCHAR(255),
  store_id      UUID REFERENCES stores(id),
  coupon_code   VARCHAR(50),
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE cart_items (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cart_id       UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  variant_id    UUID NOT NULL REFERENCES product_variants(id),
  quantity      INT NOT NULL DEFAULT 1,
  price_snapshot DECIMAL(10, 2) NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(cart_id, variant_id)
);

-- ─── WISHLISTS ────────────────────────────────────────────────

CREATE TABLE wishlists (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id    UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- ─── COUPONS ──────────────────────────────────────────────────

CREATE TABLE coupons (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code          VARCHAR(50) UNIQUE NOT NULL,
  name          VARCHAR(100) NOT NULL,
  description   TEXT,
  type          coupon_type NOT NULL,
  value         DECIMAL(10, 2) NOT NULL,
  min_purchase  DECIMAL(10, 2) DEFAULT 0,
  max_discount  DECIMAL(10, 2),
  usage_limit   INT,
  used_count    INT NOT NULL DEFAULT 0,
  per_user_limit INT DEFAULT 1,
  start_date    TIMESTAMPTZ,
  end_date      TIMESTAMPTZ,
  applicable_categories UUID[],
  applicable_products   UUID[],
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE coupon_usages (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  coupon_id     UUID NOT NULL REFERENCES coupons(id),
  user_id       UUID NOT NULL REFERENCES users(id),
  order_id      UUID,
  discount_amount DECIMAL(10, 2) NOT NULL,
  used_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ORDERS ───────────────────────────────────────────────────

CREATE TABLE orders (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number    VARCHAR(20) UNIQUE NOT NULL,
  user_id         UUID NOT NULL REFERENCES users(id),
  store_id        UUID REFERENCES stores(id),
  status          order_status NOT NULL DEFAULT 'pending',
  delivery_type   delivery_type NOT NULL DEFAULT 'home_delivery',
  payment_method  payment_method NOT NULL,
  payment_status  payment_status NOT NULL DEFAULT 'pending',
  subtotal        DECIMAL(10, 2) NOT NULL,
  discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  shipping_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  tax_amount      DECIMAL(10, 2) NOT NULL DEFAULT 0,
  total_amount    DECIMAL(10, 2) NOT NULL,
  coupon_code     VARCHAR(50),
  shipping_address JSONB,
  pickup_store_id UUID REFERENCES stores(id),
  tracking_id     VARCHAR(100),
  tracking_url    TEXT,
  notes           TEXT,
  admin_notes     TEXT,
  estimated_delivery TIMESTAMPTZ,
  delivered_at    TIMESTAMPTZ,
  cancelled_at    TIMESTAMPTZ,
  cancel_reason   TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  variant_id      UUID NOT NULL REFERENCES product_variants(id),
  product_snapshot JSONB NOT NULL,
  quantity        INT NOT NULL,
  unit_price      DECIMAL(10, 2) NOT NULL,
  total_price     DECIMAL(10, 2) NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_status_history (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status          order_status NOT NULL,
  notes           TEXT,
  changed_by      UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── PAYMENTS ─────────────────────────────────────────────────

CREATE TABLE payments (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id          UUID NOT NULL REFERENCES orders(id),
  user_id           UUID NOT NULL REFERENCES users(id),
  razorpay_order_id VARCHAR(100),
  razorpay_payment_id VARCHAR(100),
  razorpay_signature VARCHAR(255),
  amount            DECIMAL(10, 2) NOT NULL,
  currency          VARCHAR(3) NOT NULL DEFAULT 'INR',
  status            payment_status NOT NULL DEFAULT 'pending',
  method            VARCHAR(50),
  gateway_response  JSONB,
  refunded_amount   DECIMAL(10, 2) DEFAULT 0,
  refund_id         VARCHAR(100),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── RETURNS ──────────────────────────────────────────────────

CREATE TABLE returns (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id        UUID NOT NULL REFERENCES orders(id),
  user_id         UUID NOT NULL REFERENCES users(id),
  reason          TEXT NOT NULL,
  status          VARCHAR(50) NOT NULL DEFAULT 'pending',
  items           JSONB NOT NULL,
  refund_amount   DECIMAL(10, 2),
  refund_method   VARCHAR(50),
  admin_notes     TEXT,
  resolved_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── REVIEWS ──────────────────────────────────────────────────

CREATE TABLE reviews (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id      UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES users(id),
  order_id        UUID REFERENCES orders(id),
  rating          SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title           VARCHAR(255),
  body            TEXT,
  images          TEXT[],
  is_verified     BOOLEAN NOT NULL DEFAULT false,
  is_approved     BOOLEAN NOT NULL DEFAULT false,
  helpful_count   INT NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, product_id, order_id)
);

-- ─── BANNERS & CONTENT ────────────────────────────────────────

CREATE TABLE banners (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title           VARCHAR(255) NOT NULL,
  subtitle        TEXT,
  image_url       TEXT NOT NULL,
  mobile_image_url TEXT,
  link_url        TEXT,
  cta_text        VARCHAR(100),
  position        VARCHAR(50) NOT NULL DEFAULT 'hero',
  sort_order      INT NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  start_date      TIMESTAMPTZ,
  end_date        TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE site_settings (
  key             VARCHAR(100) PRIMARY KEY,
  value           JSONB NOT NULL,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by      UUID REFERENCES users(id)
);

-- ─── NOTIFICATIONS ────────────────────────────────────────────

CREATE TABLE notifications (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type            notification_type NOT NULL,
  title           VARCHAR(255) NOT NULL,
  message         TEXT NOT NULL,
  data            JSONB,
  is_read         BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ANALYTICS ────────────────────────────────────────────────

CREATE TABLE page_views (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID REFERENCES users(id),
  session_id      VARCHAR(255),
  path            VARCHAR(500) NOT NULL,
  referrer        TEXT,
  user_agent      TEXT,
  ip_address      INET,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE product_views (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id      UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id         UUID REFERENCES users(id),
  session_id      VARCHAR(255),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── INDEXES ──────────────────────────────────────────────────

-- Users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_firebase_uid ON users(firebase_uid);
CREATE INDEX idx_users_role ON users(role);

-- Products
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_featured ON products(is_featured) WHERE is_featured = true;
CREATE INDEX idx_products_name_trgm ON products USING gin(name gin_trgm_ops);
CREATE INDEX idx_products_tags ON products USING gin(tags);

-- Variants
CREATE INDEX idx_variants_product ON product_variants(product_id);
CREATE INDEX idx_variants_sku ON product_variants(sku);

-- Inventory
CREATE INDEX idx_inventory_variant ON inventory(variant_id);
CREATE INDEX idx_inventory_store ON inventory(store_id);

-- Orders
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_number ON orders(order_number);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
CREATE INDEX idx_orders_store ON orders(store_id);

-- Payments
CREATE INDEX idx_payments_order ON payments(order_id);
CREATE INDEX idx_payments_razorpay ON payments(razorpay_payment_id);

-- Cart
CREATE INDEX idx_cart_user ON carts(user_id);
CREATE INDEX idx_cart_session ON carts(session_id);

-- Analytics
CREATE INDEX idx_page_views_created ON page_views(created_at DESC);
CREATE INDEX idx_product_views_product ON product_views(product_id);

-- ─── FUNCTIONS & TRIGGERS ─────────────────────────────────────

-- Auto update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_stores_updated_at BEFORE UPDATE ON stores FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto generate order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.order_number = 'SKT' || TO_CHAR(NOW(), 'YYYYMMDD') || LPAD(nextval('order_seq')::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE SEQUENCE order_seq START 1;
CREATE TRIGGER trg_order_number BEFORE INSERT ON orders FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- ─── SEED DATA ────────────────────────────────────────────────

INSERT INTO stores (name, slug, description, address, city, state, pincode, phone, is_active) VALUES
  ('SKT Bhinder', 'skt-bhinder', 'Our flagship store in Bhinder', 'Main Bazaar, Bhinder', 'Bhinder', 'Rajasthan', '313603', '+91-9876543210', true),
  ('SKT Udaipur', 'skt-udaipur', 'Our Udaipur showroom', 'Hiran Magri, Udaipur', 'Udaipur', 'Rajasthan', '313001', '+91-9876543211', true),
  ('SKT Commerce', 'skt-commerce', 'Online exclusive store', 'Online', 'Online', 'India', '000000', '+91-9876543212', true);

INSERT INTO site_settings (key, value) VALUES
  ('hero_tagline', '"Wear the Art of Rajasthan"'),
  ('free_shipping_threshold', '999'),
  ('currency', '"INR"'),
  ('tax_rate', '0.18'),
  ('social_links', '{"instagram": "https://instagram.com/sktkapdewala", "facebook": "https://facebook.com/sktkapdewala"}');
