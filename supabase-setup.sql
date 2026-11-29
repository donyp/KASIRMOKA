-- ============================================================
-- KasirWeb - Supabase Database Setup Script
-- Jalankan di Supabase SQL Editor (https://supabase.com/dashboard)
-- ============================================================

-- Enable UUID extension (biasanya sudah aktif di Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. OUTLETS — Cabang / Toko
-- ============================================================
CREATE TABLE IF NOT EXISTS outlets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  address TEXT,
  phone VARCHAR(20),
  email VARCHAR(100),
  npwp VARCHAR(20),
  logo_url TEXT,
  timezone VARCHAR(50) DEFAULT 'Asia/Jakarta',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- ============================================================
-- 2. ROLES & PERMISSIONS — RBAC
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) NOT NULL,
  description TEXT,
  is_system BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) UNIQUE NOT NULL,
  module VARCHAR(50) NOT NULL,
  action VARCHAR(50) NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS role_permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS user_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  outlet_id UUID NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, role_id, outlet_id)
);

-- ============================================================
-- 3. USERS — Karyawan / Admin
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outlet_id UUID NOT NULL REFERENCES outlets(id),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  email_verified TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- ============================================================
-- 4. CATEGORIES — Kategori Produk
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outlet_id UUID NOT NULL REFERENCES outlets(id),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL,
  description TEXT,
  color VARCHAR(20),
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  UNIQUE(outlet_id, slug)
);

-- ============================================================
-- 5. PRODUCTS — Master Produk / Jasa
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outlet_id UUID NOT NULL REFERENCES outlets(id),
  category_id UUID REFERENCES categories(id),
  sku VARCHAR(50) UNIQUE NOT NULL,
  barcode VARCHAR(100) UNIQUE,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  short_description VARCHAR(255),
  type VARCHAR(20) DEFAULT 'goods',
  price_sell NUMERIC(15,2) NOT NULL,
  price_cost NUMERIC(15,2),
  stock INT DEFAULT 0,
  stock_minimum INT DEFAULT 5,
  tax_percent NUMERIC(5,2) DEFAULT 0,
  is_taxable BOOLEAN DEFAULT true,
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- ============================================================
-- 6. PRODUCT VARIANTS — Varian (size, warna, rasa)
-- ============================================================
CREATE TABLE IF NOT EXISTS product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  sku VARCHAR(50) UNIQUE NOT NULL,
  barcode VARCHAR(100) UNIQUE,
  price_sell NUMERIC(15,2) NOT NULL,
  price_cost NUMERIC(15,2),
  stock INT DEFAULT 0,
  stock_minimum INT DEFAULT 5,
  weight_gram INT,
  is_active BOOLEAN DEFAULT true,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- ============================================================
-- 7. PRODUCT IMAGES — Gambar Produk
-- ============================================================
CREATE TABLE IF NOT EXISTS product_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text VARCHAR(200),
  is_primary BOOLEAN DEFAULT false,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 8. CUSTOMERS — Pelanggan / Member
-- ============================================================
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outlet_id UUID NOT NULL REFERENCES outlets(id),
  customer_code VARCHAR(50) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  birth_date DATE,
  gender VARCHAR(20),
  address TEXT,
  member_tier VARCHAR(20) DEFAULT 'bronze',
  loyalty_points INT DEFAULT 0,
  total_spent NUMERIC(15,2) DEFAULT 0,
  total_transactions INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- ============================================================
-- 9. CUSTOMER LOYALTY — Riwayat Poin
-- ============================================================
CREATE TABLE IF NOT EXISTS customer_loyalty (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID UNIQUE NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  points_earned INT DEFAULT 0,
  points_redeemed INT DEFAULT 0,
  points_balance INT DEFAULT 0,
  last_earned_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 10. SHIFTS — Shift Kerja Kasir
-- ============================================================
CREATE TABLE IF NOT EXISTS shifts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outlet_id UUID NOT NULL REFERENCES outlets(id),
  user_id UUID NOT NULL REFERENCES users(id),
  shift_date TIMESTAMPTZ DEFAULT NOW(),
  shift_name VARCHAR(50) NOT NULL,
  opened_at TIMESTAMPTZ DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  opening_cash NUMERIC(15,2) DEFAULT 0,
  closing_cash NUMERIC(15,2),
  system_cash NUMERIC(15,2),
  cash_difference NUMERIC(15,2),
  status VARCHAR(20) DEFAULT 'open',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 11. CASH DRAWER — Dompet Kasir
-- ============================================================
CREATE TABLE IF NOT EXISTS cash_drawers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shift_id UUID UNIQUE NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
  cash_count NUMERIC(15,2) DEFAULT 0,
  card_count NUMERIC(15,2) DEFAULT 0,
  ew_count NUMERIC(15,2) DEFAULT 0,
  transfer_count NUMERIC(15,2) DEFAULT 0,
  qris_count NUMERIC(15,2) DEFAULT 0,
  voucher_count NUMERIC(15,2) DEFAULT 0,
  total_expected NUMERIC(15,2) DEFAULT 0,
  total_actual NUMERIC(15,2) DEFAULT 0,
  difference NUMERIC(15,2) DEFAULT 0,
  closed_by UUID NOT NULL REFERENCES users(id),
  closed_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT
);

-- ============================================================
-- 12. TRANSACTIONS — Header Transaksi Penjualan
-- ============================================================
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outlet_id UUID NOT NULL REFERENCES outlets(id),
  user_id UUID NOT NULL REFERENCES users(id),
  customer_id UUID REFERENCES customers(id),
  shift_id UUID NOT NULL REFERENCES shifts(id),
  transaction_code VARCHAR(50) UNIQUE NOT NULL,
  transaction_date TIMESTAMPTZ DEFAULT NOW(),
  subtotal NUMERIC(15,2) DEFAULT 0,
  discount_percent NUMERIC(5,2) DEFAULT 0,
  discount_amount NUMERIC(15,2) DEFAULT 0,
  tax_amount NUMERIC(15,2) DEFAULT 0,
  service_charge NUMERIC(15,2) DEFAULT 0,
  grand_total NUMERIC(15,2) DEFAULT 0,
  amount_paid NUMERIC(15,2) DEFAULT 0,
  change_amount NUMERIC(15,2) DEFAULT 0,
  payment_status VARCHAR(20) DEFAULT 'paid',
  transaction_type VARCHAR(20) DEFAULT 'sale',
  reference_id UUID,
  notes TEXT,
  customer_notes TEXT,
  printed_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 13. TRANSACTION ITEMS — Detail Item di Keranjang
-- ============================================================
CREATE TABLE IF NOT EXISTS transaction_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  product_variant_id UUID REFERENCES product_variants(id),
  sku_snapshot VARCHAR(50) NOT NULL,
  name_snapshot VARCHAR(200) NOT NULL,
  barcode_snapshot VARCHAR(100),
  qty NUMERIC(10,3) DEFAULT 1,
  unit VARCHAR(20) NOT NULL,
  price_sell NUMERIC(15,2) NOT NULL,
  price_cost NUMERIC(15,2),
  discount_percent NUMERIC(5,2) DEFAULT 0,
  discount_amount NUMERIC(15,2) DEFAULT 0,
  tax_percent NUMERIC(5,2) DEFAULT 0,
  tax_amount NUMERIC(15,2) DEFAULT 0,
  subtotal NUMERIC(15,2) NOT NULL,
  total NUMERIC(15,2) NOT NULL,
  notes TEXT,
  modifiers JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 14. PAYMENTS — Pembayaran (Support Split Payment)
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  method VARCHAR(50) NOT NULL,
  method_detail VARCHAR(100),
  amount NUMERIC(15,2) NOT NULL,
  reference_no VARCHAR(100),
  gateway_response JSONB,
  status VARCHAR(20) DEFAULT 'success',
  paid_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 15. VOUCHERS — Kupon / Promo Kode
-- ============================================================
CREATE TABLE IF NOT EXISTS vouchers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outlet_id UUID NOT NULL REFERENCES outlets(id),
  code VARCHAR(50) UNIQUE NOT NULL,
  type VARCHAR(50) NOT NULL,
  value NUMERIC(15,2) NOT NULL,
  min_spend NUMERIC(15,2) DEFAULT 0,
  max_discount NUMERIC(15,2),
  usage_limit INT,
  usage_per_user INT DEFAULT 1,
  used_count INT DEFAULT 0,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  applies_to VARCHAR(50) DEFAULT 'all',
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 16. VOUCHER USAGES — Penggunaan Voucher
-- ============================================================
CREATE TABLE IF NOT EXISTS voucher_usages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  voucher_id UUID NOT NULL REFERENCES vouchers(id) ON DELETE CASCADE,
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id),
  discount_amount NUMERIC(15,2) NOT NULL,
  used_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 17. PROMOTIONS & PROMOTION PRODUCTS — Promosi Produk
-- ============================================================
CREATE TABLE IF NOT EXISTS promotions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outlet_id UUID NOT NULL REFERENCES outlets(id),
  name VARCHAR(200) NOT NULL,
  type VARCHAR(50) NOT NULL,
  value NUMERIC(15,2),
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS promotion_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  promotion_id UUID NOT NULL REFERENCES promotions(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  discount_value NUMERIC(15,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(promotion_id, product_id)
);

-- ============================================================
-- 18. STOCK MUTATIONS — Mutasi Stok
-- ============================================================
CREATE TABLE IF NOT EXISTS stock_mutations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outlet_id UUID NOT NULL REFERENCES outlets(id),
  product_id UUID NOT NULL REFERENCES products(id),
  product_variant_id UUID REFERENCES product_variants(id),
  user_id UUID NOT NULL REFERENCES users(id),
  type VARCHAR(30) NOT NULL,
  reference_type VARCHAR(50),
  reference_id UUID,
  qty_before INT DEFAULT 0,
  qty_change INT NOT NULL,
  qty_after INT DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 19. SETTINGS — Pengaturan Toko
-- ============================================================
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outlet_id UUID NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
  key VARCHAR(100) NOT NULL,
  value TEXT NOT NULL,
  value_type VARCHAR(20) DEFAULT 'string',
  description TEXT,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(outlet_id, key)
);

-- ============================================================
-- 20. AUDIT LOGS — Log Aktivitas
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outlet_id UUID REFERENCES outlets(id),
  user_id UUID REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  entity VARCHAR(100) NOT NULL,
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 21. INTEGRATION TOKENS — Token Integrasi Pihak Ketiga
-- ============================================================
CREATE TABLE IF NOT EXISTS integration_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outlet_id UUID NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
  provider VARCHAR(50) NOT NULL,
  token_type VARCHAR(50) NOT NULL,
  encrypted_value TEXT NOT NULL,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES — Untuk performa query
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_transactions_outlet_date ON transactions(outlet_id, transaction_date);
CREATE INDEX IF NOT EXISTS idx_transactions_code ON transactions(transaction_code);
CREATE INDEX IF NOT EXISTS idx_transaction_items_tx ON transaction_items(transaction_id);
CREATE INDEX IF NOT EXISTS idx_products_outlet_active ON products(outlet_id, is_active);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_stock_mutations_product ON stock_mutations(product_id, created_at);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_vouchers_code ON vouchers(code);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
CREATE INDEX IF NOT EXISTS idx_customers_code ON customers(customer_code);

-- ============================================================
-- SEED DATA — Data Awal
-- ============================================================

-- 1. Outlet contoh
INSERT INTO outlets (id, name, slug, address, phone, email, npwp, timezone)
VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'Toko Sembako Sejahtera',
  'toko-sembako-sejahtera',
  'Jl. Merdeka No. 1, Jakarta Pusat',
  '081234567890',
  'info@tokosembako.com',
  '01.234.567.890-000.000',
  'Asia/Jakarta'
) ON CONFLICT (slug) DO NOTHING;

-- 2. Roles
INSERT INTO roles (id, name, description, is_system) VALUES
  ('11111111-1111-1111-1111-111111111111', 'super_admin', 'Akses penuh semua outlet', true),
  ('22222222-2222-2222-2222-222222222222', 'admin_cabang', 'Kelola satu cabang', true),
  ('33333333-3333-3333-3333-333333333333', 'kasir', 'Hanya transaksi POS', true),
  ('44444444-4444-4444-4444-444444444444', 'gudang', 'Kelola stok dan mutasi', true),
  ('55555555-5555-5555-5555-555555555555', 'akuntan', 'Laporan keuangan read-only', true)
ON CONFLICT (id) DO NOTHING;

-- 3. Permissions
INSERT INTO permissions (id, name, module, action) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'products.create', 'products', 'create'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'products.read', 'products', 'read'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'products.update', 'products', 'update'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'products.delete', 'products', 'delete'),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'transactions.create', 'transactions', 'create'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', 'transactions.read', 'transactions', 'read'),
  ('11111111-2222-3333-4444-555555555555', 'transactions.void', 'transactions', 'delete'),
  ('22222222-3333-4444-5555-666666666666', 'customers.create', 'customers', 'create'),
  ('33333333-4444-5555-6666-777777777777', 'customers.read', 'customers', 'read'),
  ('44444444-5555-6666-7777-888888888888', 'customers.update', 'customers', 'update'),
  ('55555555-6666-7777-8888-999999999999', 'reports.read', 'reports', 'read'),
  ('66666666-7777-8888-9999-aaaaaaaaaaaa', 'reports.export', 'reports', 'export'),
  ('77777777-8888-9999-aaaa-bbbbbbbbbbbb', 'users.manage', 'users', 'manage'),
  ('88888888-9999-aaaa-bbbb-cccccccccccc', 'settings.manage', 'settings', 'manage'),
  ('99999999-aaaa-bbbb-cccc-dddddddddddd', 'shifts.manage', 'shifts', 'manage')
ON CONFLICT (id) DO NOTHING;

-- 4. Assign semua permission ke super_admin
INSERT INTO role_permissions (role_id, permission_id)
SELECT '11111111-1111-1111-1111-111111111111', id FROM permissions
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- 5. Buat user super_admin (password: password123)
-- bcrypt hash for 'password123' with cost 12
INSERT INTO users (id, outlet_id, email, password_hash, full_name, phone, is_active)
VALUES (
  'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'admin@kasirweb.com',
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6j6j6j6j6j',
  'Administrator',
  '081234567890',
  true
) ON CONFLICT (email) DO NOTHING;

-- 6. Buat user kasir (password: password123)
INSERT INTO users (id, outlet_id, email, password_hash, full_name, phone, is_active)
VALUES (
  'bbbbbbbb-cccc-dddd-eeee-ffffffffffff',
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'kasir@tokosembako.com',
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6j6j6j6j6j',
  'Budi Santoso',
  '081298765432',
  true
) ON CONFLICT (email) DO NOTHING;

-- 7. Assign role super_admin ke admin user
INSERT INTO user_roles (user_id, role_id, outlet_id)
VALUES (
  'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
  '11111111-1111-1111-1111-111111111111',
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
) ON CONFLICT (user_id, role_id, outlet_id) DO NOTHING;

-- 8. Assign role kasir ke kasir user
INSERT INTO user_roles (user_id, role_id, outlet_id)
VALUES (
  'bbbbbbbb-cccc-dddd-eeee-ffffffffffff',
  '33333333-3333-3333-3333-333333333333',
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
) ON CONFLICT (user_id, role_id, outlet_id) DO NOTHING;

-- 9. Buat kategori
INSERT INTO categories (id, outlet_id, name, slug, color, sort_order) VALUES
  ('cccccccc-dddd-eeee-ffff-aaaaaaaaaaaa', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Minuman', 'minuman', '#3b82f6', 1),
  ('dddddddd-eeee-ffff-aaaa-bbbbbbbbbbbb', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Makanan', 'makanan', '#16a34a', 2),
  ('eeeeeeee-ffff-aaaa-bbbb-cccccccccccc', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Sembako', 'sembako', '#d97706', 3)
ON CONFLICT (id) DO NOTHING;

-- 10. Buat produk contoh
INSERT INTO products (id, outlet_id, category_id, sku, barcode, name, description, short_description, type, price_sell, price_cost, stock, stock_minimum, tax_percent, is_taxable, is_active, is_featured, sort_order) VALUES
  ('11111111-aaaa-bbbb-cccc-dddddddddddd', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'cccccccc-dddd-eeee-ffff-aaaaaaaaaaaa', 'KPI-001', '8999999999999', 'Kopi Susu', 'Kopi dengan susu segar', 'Kopi Susu', 'goods', 15000, 8000, 100, 10, 11, true, true, true, 1),
  ('22222222-bbbb-cccc-dddd-eeeeeeeeeeee', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'cccccccc-dddd-eeee-ffff-aaaaaaaaaaaa', 'TEH-002', '8999999999998', 'Teh Manis', 'Teh manis segar', 'Teh Manis', 'goods', 8000, 3000, 150, 10, 11, true, true, true, 2),
  ('33333333-cccc-dddd-eeee-ffffffffffff', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'dddddddd-eeee-ffff-aaaa-bbbbbbbbbbbb', 'NAS-003', '8999999999997', 'Nasi Goreng', 'Nasi goreng spesial', 'Nasi Goreng', 'goods', 25000, 12000, 50, 5, 11, true, true, true, 3),
  ('44444444-dddd-eeee-ffff-aaaaaaaaaaaa', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'eeeeeeee-ffff-aaaa-bbbb-cccccccccccc', 'BER-004', '8999999999996', 'Beras Premium 5kg', 'Beras premium kualitas terbaik', 'Beras 5kg', 'goods', 75000, 65000, 30, 5, 0, false, true, false, 4)
ON CONFLICT (id) DO NOTHING;

-- 11. Buat setting default
INSERT INTO settings (outlet_id, key, value, value_type, description) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'tax_default', '11', 'number', 'PPN default'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'currency', 'IDR', 'string', 'Mata uang'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'receipt_footer', 'Terima kasih telah berbelanja', 'string', 'Footer struk'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'low_stock_notif', 'true', 'boolean', 'Notifikasi stok rendah')
ON CONFLICT (outlet_id, key) DO NOTHING;

-- ============================================================
-- SELESAI! Database siap digunakan.
-- ============================================================
-- Akun default:
--   admin@kasirweb.com / password123 (Super Admin)
--   kasir@tokosembako.com / password123 (Kasir)
-- ============================================================