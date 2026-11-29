-- CreateTable
CREATE TABLE "Outlet" (


-- CreateTable
CREATE TABLE "Role" (


-- CreateTable
CREATE TABLE "Permission" (


-- CreateTable
CREATE TABLE "RolePermission" (


-- CreateTable
CREATE TABLE "UserRole" (


-- CreateTable
CREATE TABLE "User" (


-- CreateTable
CREATE TABLE "Category" (


-- CreateTable
CREATE TABLE "Product" (


-- CreateTable
CREATE TABLE "ProductVariant" (


-- CreateTable
CREATE TABLE "ProductImage" (


-- CreateTable
CREATE TABLE "Customer" (


-- CreateTable
CREATE TABLE "CustomerLoyalty" (


-- CreateTable
CREATE TABLE "Shift" (


-- CreateTable
CREATE TABLE "CashDrawer" (


-- CreateTable
CREATE TABLE "Transaction" (


-- CreateTable
CREATE TABLE "TransactionItem" (


-- CreateTable
CREATE TABLE "Payment" (


-- CreateTable
CREATE TABLE "Voucher" (


-- CreateTable
CREATE TABLE "VoucherUsage" (


-- CreateTable
CREATE TABLE "Promotion" (


-- CreateTable
CREATE TABLE "PromotionProduct" (


-- CreateTable
CREATE TABLE "StockMutation" (


-- CreateTable
CREATE TABLE "Setting" (


-- CreateTable
CREATE TABLE "AuditLog" (


-- CreateTable
CREATE TABLE "IntegrationToken" (


-- CreateIndex
CREATE UNIQUE INDEX "Outlet_slug_key" ON "Outlet"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Permission_name_key" ON "Permission"("name");

-- CreateIndex
CREATE UNIQUE INDEX "RolePermission_roleId_permissionId_key" ON "RolePermission"("roleId", "permissionId");

-- CreateIndex
CREATE UNIQUE INDEX "UserRole_userId_roleId_outletId_key" ON "UserRole"("userId", "roleId", "outletId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_outletId_idx" ON "User"("outletId");

-- CreateIndex
CREATE INDEX "Category_outletId_idx" ON "Category"("outletId");

-- CreateIndex
CREATE INDEX "Category_slug_idx" ON "Category"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "Product_barcode_key" ON "Product"("barcode");

-- CreateIndex
CREATE INDEX "Product_outletId_idx" ON "Product"("outletId");

-- CreateIndex
CREATE INDEX "Product_categoryId_idx" ON "Product"("categoryId");

-- CreateIndex
CREATE INDEX "Product_sku_idx" ON "Product"("sku");

-- CreateIndex
CREATE INDEX "Product_barcode_idx" ON "Product"("barcode");

-- CreateIndex
CREATE INDEX "Product_is_active_idx" ON "Product"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_sku_key" ON "ProductVariant"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_barcode_key" ON "ProductVariant"("barcode");

-- CreateIndex
CREATE INDEX "ProductVariant_productId_idx" ON "ProductVariant"("productId");

-- CreateIndex
CREATE INDEX "ProductVariant_sku_idx" ON "ProductVariant"("sku");

-- CreateIndex
CREATE INDEX "ProductImage_productId_idx" ON "ProductImage"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_customer_code_key" ON "Customer"("customer_code");

-- CreateIndex
CREATE INDEX "Customer_outletId_idx" ON "Customer"("outletId");

-- CreateIndex
CREATE INDEX "Customer_phone_idx" ON "Customer"("phone");

-- CreateIndex
CREATE INDEX "Customer_customer_code_idx" ON "Customer"("customer_code");

-- CreateIndex
CREATE UNIQUE INDEX "CustomerLoyalty_customerId_key" ON "CustomerLoyalty"("customerId");

-- CreateIndex
CREATE INDEX "Shift_outletId_idx" ON "Shift"("outletId");

-- CreateIndex
CREATE INDEX "Shift_userId_idx" ON "Shift"("userId");

-- CreateIndex
CREATE INDEX "Shift_status_idx" ON "Shift"("status");

-- CreateIndex
CREATE UNIQUE INDEX "CashDrawer_shiftId_key" ON "CashDrawer"("shiftId");

-- CreateIndex
CREATE UNIQUE INDEX "Transaction_transaction_code_key" ON "Transaction"("transaction_code");

-- CreateIndex
CREATE INDEX "Transaction_outletId_idx" ON "Transaction"("outletId");

-- CreateIndex
CREATE INDEX "Transaction_userId_idx" ON "Transaction"("userId");

-- CreateIndex
CREATE INDEX "Transaction_customerId_idx" ON "Transaction"("customerId");

-- CreateIndex
CREATE INDEX "Transaction_shiftId_idx" ON "Transaction"("shiftId");

-- CreateIndex
CREATE INDEX "Transaction_transaction_code_idx" ON "Transaction"("transaction_code");

-- CreateIndex
CREATE INDEX "Transaction_transaction_date_idx" ON "Transaction"("transaction_date");

-- CreateIndex
CREATE INDEX "Transaction_payment_status_idx" ON "Transaction"("payment_status");

-- CreateIndex
CREATE INDEX "TransactionItem_transactionId_idx" ON "TransactionItem"("transactionId");

-- CreateIndex
CREATE INDEX "TransactionItem_productId_idx" ON "TransactionItem"("productId");

-- CreateIndex
CREATE INDEX "Payment_transactionId_idx" ON "Payment"("transactionId");

-- CreateIndex
CREATE INDEX "Payment_method_idx" ON "Payment"("method");

-- CreateIndex
CREATE INDEX "Payment_status_idx" ON "Payment"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Voucher_code_key" ON "Voucher"("code");

-- CreateIndex
CREATE INDEX "Voucher_outletId_idx" ON "Voucher"("outletId");

-- CreateIndex
CREATE INDEX "Voucher_code_idx" ON "Voucher"("code");

-- CreateIndex
CREATE INDEX "Voucher_is_active_idx" ON "Voucher"("is_active");

-- CreateIndex
CREATE INDEX "VoucherUsage_voucherId_idx" ON "VoucherUsage"("voucherId");

-- CreateIndex
CREATE INDEX "VoucherUsage_transactionId_idx" ON "VoucherUsage"("transactionId");

-- CreateIndex
CREATE INDEX "Promotion_outletId_idx" ON "Promotion"("outletId");

-- CreateIndex
CREATE UNIQUE INDEX "PromotionProduct_promotionId_productId_key" ON "PromotionProduct"("promotionId", "productId");

-- CreateIndex
CREATE INDEX "StockMutation_outletId_idx" ON "StockMutation"("outletId");

-- CreateIndex
CREATE INDEX "StockMutation_productId_idx" ON "StockMutation"("productId");

-- CreateIndex
CREATE INDEX "StockMutation_type_idx" ON "StockMutation"("type");

-- CreateIndex
CREATE INDEX "StockMutation_created_at_idx" ON "StockMutation"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "Setting_outletId_key_key" ON "Setting"("outletId", "key");

-- CreateIndex
CREATE INDEX "AuditLog_outletId_idx" ON "AuditLog"("outletId");

-- CreateIndex
CREATE INDEX "AuditLog_userId_idx" ON "AuditLog"("userId");

-- CreateIndex
CREATE INDEX "AuditLog_entity_idx" ON "AuditLog"("entity");

-- CreateIndex
CREATE INDEX "AuditLog_created_at_idx" ON "AuditLog"("created_at");

-- CreateIndex
CREATE INDEX "IntegrationToken_outletId_idx" ON "IntegrationToken"("outletId");

-- CreateIndex
CREATE INDEX "IntegrationToken_provider_idx" ON "IntegrationToken"("provider");

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRole" ADD CONSTRAINT "UserRole_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRole" ADD CONSTRAINT "UserRole_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRole" ADD CONSTRAINT "UserRole_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerLoyalty" ADD CONSTRAINT "CustomerLoyalty_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shift" ADD CONSTRAINT "Shift_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shift" ADD CONSTRAINT "Shift_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CashDrawer" ADD CONSTRAINT "CashDrawer_shiftId_fkey" FOREIGN KEY ("shiftId") REFERENCES "Shift"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_shiftId_fkey" FOREIGN KEY ("shiftId") REFERENCES "Shift"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransactionItem" ADD CONSTRAINT "TransactionItem_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransactionItem" ADD CONSTRAINT "TransactionItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransactionItem" ADD CONSTRAINT "TransactionItem_productVariantId_fkey" FOREIGN KEY ("productVariantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Voucher" ADD CONSTRAINT "Voucher_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VoucherUsage" ADD CONSTRAINT "VoucherUsage_voucherId_fkey" FOREIGN KEY ("voucherId") REFERENCES "Voucher"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VoucherUsage" ADD CONSTRAINT "VoucherUsage_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VoucherUsage" ADD CONSTRAINT "VoucherUsage_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Promotion" ADD CONSTRAINT "Promotion_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PromotionProduct" ADD CONSTRAINT "PromotionProduct_promotionId_fkey" FOREIGN KEY ("promotionId") REFERENCES "Promotion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PromotionProduct" ADD CONSTRAINT "PromotionProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMutation" ADD CONSTRAINT "StockMutation_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMutation" ADD CONSTRAINT "StockMutation_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMutation" ADD CONSTRAINT "StockMutation_productVariantId_fkey" FOREIGN KEY ("productVariantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMutation" ADD CONSTRAINT "StockMutation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Setting" ADD CONSTRAINT "Setting_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IntegrationToken" ADD CONSTRAINT "IntegrationToken_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- ============================================================
-- SEED DATA
-- ============================================================

-- 1. Outlet
INSERT INTO "Outlet" (id, name, slug, address, phone, email, npwp, timezone, is_active, created_at, updated_at)
VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'Toko Sembako Sejahtera',
  'toko-sembako-sejahtera',
  'Jl. Merdeka No. 1, Jakarta Pusat',
  '081234567890',
  'info@tokosembako.com',
  '01.234.567.8-900.000',
  'Asia/Jakarta',
  true,
  NOW(),
  NOW()
) ON CONFLICT (slug) DO NOTHING;

-- 2. Roles
INSERT INTO "Role" (id, name, description, is_system, created_at, updated_at) VALUES
  ('11111111-1111-1111-1111-111111111111', 'super_admin', 'Akses penuh semua outlet', true, NOW(), NOW()),
  ('22222222-2222-2222-2222-222222222222', 'admin_cabang', 'Kelola satu cabang', true, NOW(), NOW()),
  ('33333333-3333-3333-3333-333333333333', 'kasir', 'Hanya transaksi POS', true, NOW(), NOW()),
  ('44444444-4444-4444-4444-444444444444', 'gudang', 'Kelola stok dan mutasi', true, NOW(), NOW()),
  ('55555555-5555-5555-5555-555555555555', 'akuntan', 'Laporan keuangan read-only', true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- 3. Permissions
INSERT INTO "Permission" (id, name, module, action, created_at) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'products.create', 'products', 'create', NOW()),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'products.read', 'products', 'read', NOW()),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'products.update', 'products', 'update', NOW()),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'products.delete', 'products', 'delete', NOW()),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'transactions.create', 'transactions', 'create', NOW()),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', 'transactions.read', 'transactions', 'read', NOW()),
  ('11111111-2222-3333-4444-555555555555', 'transactions.void', 'transactions', 'delete', NOW()),
  ('22222222-3333-4444-5555-666666666666', 'customers.create', 'customers', 'create', NOW()),
  ('33333333-4444-5555-6666-777777777777', 'customers.read', 'customers', 'read', NOW()),
  ('44444444-5555-6666-7777-888888888888', 'customers.update', 'customers', 'update', NOW()),
  ('55555555-6666-7777-8888-999999999999', 'reports.read', 'reports', 'read', NOW()),
  ('66666666-7777-8888-9999-aaaaaaaaaaaa', 'reports.export', 'reports', 'export', NOW()),
  ('77777777-8888-9999-aaaa-bbbbbbbbbbbb', 'users.manage', 'users', 'manage', NOW()),
  ('88888888-9999-aaaa-bbbb-cccccccccccc', 'settings.manage', 'settings', 'manage', NOW()),
  ('99999999-aaaa-bbbb-cccc-dddddddddddd', 'shifts.manage', 'shifts', 'manage', NOW())
ON CONFLICT (id) DO NOTHING;

-- 4. Assign semua permission ke super_admin
INSERT INTO "RolePermission" (id, "roleId", "permissionId", created_at)
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111111', id, NOW() FROM "Permission"
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- 4b. Assign permissions ke kasir
INSERT INTO "RolePermission" (id, "roleId", "permissionId", created_at)
SELECT gen_random_uuid(), '33333333-3333-3333-3333-333333333333', id, NOW()
FROM "Permission" WHERE name IN ('products.read', 'transactions.create', 'transactions.read', 'customers.read', 'shifts.manage')
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- 4c. Assign permissions ke admin_cabang
INSERT INTO "RolePermission" (id, "roleId", "permissionId", created_at)
SELECT gen_random_uuid(), '22222222-2222-2222-2222-222222222222', id, NOW()
FROM "Permission" WHERE name != 'users.manage'
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- 4d. Assign permissions ke gudang
INSERT INTO "RolePermission" (id, "roleId", "permissionId", created_at)
SELECT gen_random_uuid(), '44444444-4444-4444-4444-444444444444', id, NOW()
FROM "Permission" WHERE name IN ('products.create', 'products.read', 'products.update', 'products.delete', 'shifts.manage')
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- 4e. Assign permissions ke akuntan
INSERT INTO "RolePermission" (id, "roleId", "permissionId", created_at)
SELECT gen_random_uuid(), '55555555-5555-5555-5555-555555555555', id, NOW()
FROM "Permission" WHERE name IN ('reports.read', 'reports.export', 'transactions.read')
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

-- 5. Buat user super_admin (password: password123)
INSERT INTO "User" (id, "outletId", email, password_hash, full_name, phone, is_active, created_at, updated_at)
VALUES (
  'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'admin@kasirweb.com',
  '$2a$12$cO3sAsS60uo5MgkOdW5xiuYvMHeT7/13k1InpIlcFgo47ZIFZ5d9m',
  'Administrator',
  '081234567890',
  true,
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- 6. Buat user kasir (password: password123)
INSERT INTO "User" (id, "outletId", email, password_hash, full_name, phone, is_active, created_at, updated_at)
VALUES (
  'bbbbbbbb-cccc-dddd-eeee-ffffffffffff',
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'kasir@tokosembako.com',
  '$2a$12$cO3sAsS60uo5MgkOdW5xiuYvMHeT7/13k1InpIlcFgo47ZIFZ5d9m',
  'Budi Santoso',
  '081298765432',
  true,
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- 7. Assign role super_admin ke admin user
INSERT INTO "UserRole" (id, "userId", "roleId", "outletId", created_at)
VALUES (
  gen_random_uuid(),
  'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
  '11111111-1111-1111-1111-111111111111',
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  NOW()
) ON CONFLICT ("userId", "roleId", "outletId") DO NOTHING;

-- 8. Assign role kasir ke kasir user
INSERT INTO "UserRole" (id, "userId", "roleId", "outletId", created_at)
VALUES (
  gen_random_uuid(),
  'bbbbbbbb-cccc-dddd-eeee-ffffffffffff',
  '33333333-3333-3333-3333-333333333333',
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  NOW()
) ON CONFLICT ("userId", "roleId", "outletId") DO NOTHING;

-- 9. Buat kategori
INSERT INTO "Category" (id, "outletId", name, slug, color, sort_order, is_active, created_at, updated_at)
VALUES
  ('cccccccc-dddd-eeee-ffff-aaaaaaaaaaaa', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Minuman', 'minuman', '#3b82f6', 1, true, NOW(), NOW()),
  ('dddddddd-eeee-ffff-aaaa-bbbbbbbbbbbb', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Makanan', 'makanan', '#16a34a', 2, true, NOW(), NOW()),
  ('eeeeeeee-ffff-aaaa-bbbb-cccccccccccc', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Sembako', 'sembako', '#d97706', 3, true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- 10. Buat produk contoh
INSERT INTO "Product" (id, "outletId", "categoryId", sku, barcode, name, description, short_description, type, price_sell, price_cost, stock, stock_minimum, tax_percent, is_taxable, is_active, is_featured, sort_order, created_at, updated_at)
VALUES
  ('11111111-aaaa-bbbb-cccc-dddddddddddd', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'cccccccc-dddd-eeee-ffff-aaaaaaaaaaaa', 'KPI-001', '8999999999999', 'Kopi Susu', 'Kopi dengan susu segar', 'Kopi Susu', 'goods', 15000, 8000, 100, 10, 11, true, true, true, 1, NOW(), NOW()),
  ('22222222-bbbb-cccc-dddd-eeeeeeeeeeee', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'cccccccc-dddd-eeee-ffff-aaaaaaaaaaaa', 'TEH-002', '8999999999998', 'Teh Manis', 'Teh manis segar', 'Teh Manis', 'goods', 8000, 3000, 150, 10, 11, true, true, true, 2, NOW(), NOW()),
  ('33333333-cccc-dddd-eeee-ffffffffffff', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'dddddddd-eeee-ffff-aaaa-bbbbbbbbbbbb', 'NAS-003', '8999999999997', 'Nasi Goreng', 'Nasi goreng spesial', 'Nasi Goreng', 'goods', 25000, 12000, 50, 5, 11, true, true, true, 3, NOW(), NOW()),
  ('44444444-dddd-eeee-ffff-aaaaaaaaaaaa', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'eeeeeeee-ffff-aaaa-bbbb-cccccccccccc', 'BER-004', '8999999999996', 'Beras Premium 5kg', 'Beras premium kualitas terbaik', 'Beras 5kg', 'goods', 75000, 65000, 30, 5, 0, false, true, false, 4, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- 11. Buat setting default
INSERT INTO "Setting" (id, "outletId", key, value, value_type, description, updated_at, created_at)
VALUES
  (gen_random_uuid(), 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'tax_default', '11', 'number', 'PPN default', NOW(), NOW()),
  (gen_random_uuid(), 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'currency', 'IDR', 'string', 'Mata uang', NOW(), NOW()),
  (gen_random_uuid(), 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'receipt_footer', 'Terima kasih telah berbelanja', 'string', 'Footer struk', NOW(), NOW()),
  (gen_random_uuid(), 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'low_stock_notif', 'true', 'boolean', 'Notifikasi stok rendah', NOW(), NOW())
ON CONFLICT ("outletId", key) DO NOTHING;

-- ============================================================
-- SELESAI!
-- ============================================================
