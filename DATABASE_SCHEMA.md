# DATABASE SCHEMA & ERD — KasirWeb (Moka Clone POS)

**Versi:** 1.0  
**Tanggal:** November 2026  
**Stack:** PostgreSQL + Prisma ORM + Next.js (App Router)  
**Referensi:** PRD v1.0 & agent.md  

---

## 1. Ringkasan Arsitektur Database

- **Multi-outlet / Multi-cabang:** Setiap data inti (produk, transaksi, user, stok) terikat pada `outlet_id`. Pemilik super admin bisa lihat semua outlet.
- **Multi-tenant ringan:** Tidak ada schema terpisah per outlet; semua dalam satu database dengan `outlet_id` sebagai pemisah logis (lebih mudah maintenance dan query lintas cabang).
- **Soft delete:** Semua tabel inti menggunakan `deleted_at` untuk audit dan pemulihan data.
- **Timestamps:** `created_at` dan `updated_at` otomatis di setiap tabel.
- **UUID vs Integer ID:** Primary key menggunakan `UUID` untuk keamanan (tidak mudah ditebak), kecuali tabel transaksi yang butuh performa insert tinggi bisa menggunakan `BigInt` atau tetap UUID dengan indeks yang tepat.

---

## 2. Mermaid ERD Diagram

```mermaid
erDiagram
    OUTLET ||--o{ USER : "memiliki banyak"
    OUTLET ||--o{ PRODUCT : "memiliki banyak"
    OUTLET ||--o{ TRANSACTION : "mencatat banyak"
    OUTLET ||--o{ SHIFT : "mempunyai banyak"
    OUTLET ||--o{ STOCK_MUTATION : "mencatat banyak"
    OUTLET ||--o{ VOUCHER : "membuat banyak"
    OUTLET ||--o{ SETTING : "mempunyai satu"
    OUTLET ||--o{ CUSTOMER : "terkait banyak"

    ROLE ||--o{ USER_ROLE : "memiliki banyak"
    PERMISSION ||--o{ ROLE_PERMISSION : "memiliki banyak"
    ROLE ||--o{ ROLE_PERMISSION : "memiliki banyak"
    USER ||--o{ USER_ROLE : "memiliki banyak"

    USER ||--o{ TRANSACTION : "melayani banyak"
    USER ||--o{ SHIFT : "membuka banyak"
    USER ||--o{ STOCK_MUTATION : "membuat banyak"

    CATEGORY ||--o{ PRODUCT : "mengelompokkan banyak"
    PRODUCT ||--o{ PRODUCT_VARIANT : "memiliki banyak"
    PRODUCT ||--o{ PRODUCT_IMAGE : "memiliki banyak"
    PRODUCT ||--o{ TRANSACTION_ITEM : "terjadi banyak"
    PRODUCT ||--o{ STOCK_MUTATION : "terlibat banyak"
    PRODUCT ||--o{ PROMOTION_PRODUCT : "terlibat banyak"

    TRANSACTION ||--o{ TRANSACTION_ITEM : "memiliki banyak"
    TRANSACTION ||--o{ PAYMENT : "memiliki banyak (split)"
    TRANSACTION ||--1{ CUSTOMER : "untuk satu pelanggan (opsional)"
    TRANSACTION ||--1{ USER : "dilayani oleh satu kasir"
    TRANSACTION }|--|| SHIFT : "terjadi di satu shift"
    TRANSACTION }|--|| OUTLET : "di satu outlet"

    CUSTOMER ||--o{ TRANSACTION : "melakukan banyak"
    CUSTOMER ||--o{ CUSTOMER_LOYALTY : "memiliki satu"

    VOUCHER ||--o{ VOUCHER_USAGE : "digunakan banyak"
    VOUCHER ||--o{ TRANSACTION : "diterapkan banyak"

    PROMOTION ||--o{ PROMOTION_PRODUCT : "mengatur banyak"

    SHIFT ||--o{ TRANSACTION : "mencatat banyak"
    SHIFT ||--1{ CASH_DRAWER : "satu dompet kasir"

    SETTING }|--|| OUTLET : "satu per outlet"
```

---

## 3. Prisma Schema (`schema.prisma`)

Berikut adalah skema lengkap yang dapat langsung digunakan dengan Prisma.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// 1. OUTLET — Cabang / Toko
// ============================================
model Outlet {
  id            String   @id @default(uuid()) @db.Uuid
  name          String   @db.VarChar(100)
  slug          String   @unique @db.VarChar(100)
  address       String?  @db.Text
  phone         String?  @db.VarChar(20)
  email         String?  @db.VarChar(100)
  npwp          String?  @db.VarChar(20) // Nomor Pokok Wajib Pajak
  logo_url      String?  @db.Text
  timezone      String   @default("Asia/Jakarta") @db.VarChar(50)
  is_active     Boolean  @default(true)
  created_at    DateTime @default(now())
  updated_at    DateTime @updatedAt
  deleted_at    DateTime?

  // Relasi
  users         User[]
  products      Product[]
  transactions  Transaction[]
  shifts        Shift[]
  stockMutations StockMutation[]
  vouchers      Voucher[]
  customers     Customer[]
  settings      Setting[]
}

// ============================================
// 2. ROLE & PERMISSION — RBAC
// ============================================
model Role {
  id          String     @id @default(uuid()) @db.Uuid
  name        String     @db.VarChar(50) // super_admin, admin_cabang, kasir, gudang, akuntan
  description String?
  is_system   Boolean    @default(false) // Tidak bisa dihapus jika system role
  created_at  DateTime   @default(now())
  updated_at  DateTime   @updatedAt

  userRoles    UserRole[]
  rolePermissions RolePermission[]
}

model Permission {
  id          String   @id @default(uuid()) @db.Uuid
  name        String   @unique @db.VarChar(100) // products.create, transactions.view, reports.export
  module      String   @db.VarChar(50) // products, transactions, reports, users, settings
  action      String   @db.VarChar(50) // create, read, update, delete, export, print
  description String?
  created_at  DateTime @default(now())

  rolePermissions RolePermission[]
}

model RolePermission {
  id            String   @id @default(uuid()) @db.Uuid
  roleId        String   @db.Uuid
  permissionId  String   @db.Uuid
  created_at    DateTime @default(now())

  role        Role     @relation(fields: [roleId], references: [id], onDelete: Cascade)
  permission  Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@unique([roleId, permissionId])
}

model UserRole {
  id        String   @id @default(uuid()) @db.Uuid
  userId    String   @db.Uuid
  roleId    String   @db.Uuid
  outletId  String   @db.Uuid // Role bisa berbeda per outlet
  created_at DateTime @default(now())

  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  role    Role    @relation(fields: [roleId], references: [id], onDelete: Cascade)
  outlet  Outlet @relation(fields: [outletId], references: [id], onDelete: Cascade)

  @@unique([userId, roleId, outletId])
}

// ============================================
// 3. USER — Karyawan / Admin
// ============================================
model User {
  id            String     @id @default(uuid()) @db.Uuid
  outletId      String     @db.Uuid
  email         String     @unique @db.VarChar(255)
  password_hash String     @db.VarChar(255)
  full_name     String     @db.VarChar(100)
  phone         String?    @db.VarChar(20)
  avatar_url    String?    @db.Text
  is_active     Boolean    @default(true)
  email_verified DateTime? 
  last_login_at DateTime?
  created_at    DateTime   @default(now())
  updated_at    DateTime   @updatedAt
  deleted_at    DateTime?

  outlet   Outlet        @relation(fields: [outletId], references: [id])
  userRoles UserRole[]
  transactions Transaction[]
  shifts     Shift[]
  stockMutations StockMutation[]
  auditLogs AuditLog[]

  @@index([outletId])
}

// ============================================
// 4. CATEGORY — Kategori Produk
// ============================================
model Category {
  id          String   @id @default(uuid()) @db.Uuid
  outletId    String   @db.Uuid
  name        String   @db.VarChar(100)
  slug        String   @db.VarChar(100)
  description String?
  color       String?  @db.VarChar(20) // Warna label di POS
  sort_order  Int      @default(0)
  is_active   Boolean  @default(true)
  created_at  DateTime @default(now())
  updated_at  DateTime @updatedAt
  deleted_at  DateTime?

  outlet   Outlet   @relation(fields: [outletId], references: [id])
  products Product[]

  @@index([outletId])
  @@index([slug])
}

// ============================================
// 5. PRODUCT — Master Produk / Jasa
// ============================================
model Product {
  id                String   @id @default(uuid()) @db.Uuid
  outletId          String   @db.Uuid
  categoryId        String?  @db.Uuid
  sku               String   @unique @db.VarChar(50)
  barcode           String?  @unique @db.VarChar(100)
  name              String   @db.VarChar(200)
  description       String?  @db.Text
  short_description String?  @db.VarChar(255) // Untuk cetak struk singkat
  type              String   @default("goods") // goods, service, bundle
  price_sell        Decimal  @db.Decimal(15, 2)
  price_cost        Decimal? @db.Decimal(15, 2) // Harga pokok (COGS)
  stock             Int      @default(0)
    stock_minimum   Int      @default(5) // Alert stok rendah
  tax_percent       Decimal  @default(0) @db.Decimal(5, 2) // PPN default
  is_taxable        Boolean  @default(true)
  is_active         Boolean  @default(true)
  is_featured       Boolean  @default(false) // Produk unggulan di layar kasir
  sort_order        Int      @default(0)
  created_at        DateTime @default(now())
  updated_at        DateTime @updatedAt
  deleted_at        DateTime?

  outlet       Outlet          @relation(fields: [outletId], references: [id])
  category     Category?       @relation(fields: [categoryId], references: [id])
  variants     ProductVariant[]
  images       ProductImage[]
  transactionItems TransactionItem[]
  stockMutations StockMutation[]
  promotionProducts PromotionProduct[]

  @@index([outletId])
  @@index([categoryId])
  @@index([sku])
  @@index([barcode])
  @@index([is_active])
}

// ============================================
// 6. PRODUCT_VARIANT — Varian (size, warna, rasa)
// ============================================
model ProductVariant {
  id           String   @id @default(uuid()) @db.Uuid
  productId    String   @db.Uuid
  name         String   @db.VarChar(100) // Contoh: "Kopi Susu - Besar"
  sku          String   @unique @db.VarChar(50)
  barcode      String?  @unique @db.VarChar(100)
  price_sell   Decimal  @db.Decimal(15, 2)
  price_cost   Decimal? @db.Decimal(15, 2)
  stock        Int      @default(0)
  stock_minimum Int     @default(5)
  weight_gram  Int?     @db.Integer
  is_active    Boolean  @default(true)
  sort_order   Int      @default(0)
  created_at   DateTime @default(now())
  updated_at   DateTime @updatedAt
  deleted_at   DateTime?

  product      Product   @relation(fields: [productId], references: [id], onDelete: Cascade)
  transactionItems TransactionItem[]

  @@index([productId])
  @@index([sku])
}

// ============================================
// 7. PRODUCT_IMAGE — Gambar Produk
// ============================================
model ProductImage {
  id        String   @id @default(uuid()) @db.Uuid
  productId String   @db.Uuid
  url       String   @db.Text
  alt_text  String?  @db.VarChar(200)
  is_primary Boolean  @default(false)
  sort_order Int     @default(0)
  created_at DateTime @default(now())

  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([productId])
}

// ============================================
// 8. CUSTOMER — Pelanggan / Member
// ============================================
model Customer {
  id             String   @id @default(uuid()) @db.Uuid
  outletId       String   @db.Uuid
  customer_code  String   @unique @db.VarChar(50) // Kode pelanggan otomatis
  full_name      String   @db.VarChar(100)
  email          String?  @db.VarChar(255)
  phone          String?  @db.VarChar(20)
  birth_date     DateTime?
  gender         String?  @db.VarChar(20) // laki-laki, perempuan, lainnya
  address        String?  @db.Text
  member_tier    String   @default("bronze") // bronze, silver, gold, platinum
  loyalty_points Int      @default(0)
  total_spent    Decimal  @default(0) @db.Decimal(15, 2)
  total_transactions Int  @default(0)
  is_active      Boolean  @default(true)
  created_at     DateTime @default(now())
  updated_at     DateTime @updatedAt
  deleted_at     DateTime?

  outlet   Outlet          @relation(fields: [outletId], references: [id])
  loyalty  CustomerLoyalty?
  transactions Transaction[]

  @@index([outletId])
  @@index([phone])
  @@index([customer_code])
}

// ============================================
// 9. CUSTOMER_LOYALTY — Riwayat Poin
// ============================================
model CustomerLoyalty {
  id             String   @id @default(uuid()) @db.Uuid
  customerId     String   @db.Uuid
  points_earned  Int      @default(0)
  points_redeemed Int     @default(0)
  points_balance Int      @default(0)
  last_earned_at DateTime?
  updated_at     DateTime @updatedAt

  customer Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)

  @@unique([customerId])
}

// ============================================
// 10. SHIFT — Shift Kerja Kasir
// ============================================
model Shift {
  id                String   @id @default(uuid()) @db.Uuid
  outletId          String   @db.Uuid
  userId            String   @db.Uuid // Kasir yang buka shift
  shift_date        DateTime @default(now()) // Tanggal shift
  shift_name        String   @db.VarChar(50) // Pagi, Siang, Malam, atau custom
  opened_at         DateTime @default(now())
  closed_at         DateTime?
  opening_cash      Decimal  @default(0) @db.Decimal(15, 2) // Uang awal di dompet
  closing_cash      Decimal? @db.Decimal(15, 2) // Uang fisik saat tutup
  system_cash       Decimal? @db.Decimal(15, 2) // Uang yang seharusnya ada (tercatat)
  cash_difference   Decimal? @db.Decimal(15, 2) // Selisih (closing - system)
  status            String   @default("open") // open, closed, reconciled
  notes             String?  @db.Text
  created_at        DateTime @default(now())
  updated_at        DateTime @updatedAt

  outlet     Outlet   @relation(fields: [outletId], references: [id])
  user       User     @relation(fields: [userId], references: [id])
  transactions Transaction[]
  cashDrawer CashDrawer?

  @@index([outletId])
  @@index([userId])
  @@index([status])
}

// ============================================
// 11. CASH_DRAWER — Dompet Kasir (Closing Detail)
// ============================================
model CashDrawer {
  id              String   @id @default(uuid()) @db.Uuid
  shiftId         String   @db.Uuid
  cash_count      Decimal  @default(0) @db.Decimal(15, 2)
  card_count      Decimal  @default(0) @db.Decimal(15, 2)
  ew_count        Decimal  @default(0) @db.Decimal(15, 2) // E-wallet
  transfer_count  Decimal  @default(0) @db.Decimal(15, 2)
  qris_count      Decimal  @default(0) @db.Decimal(15, 2)
  voucher_count   Decimal  @default(0) @db.Decimal(15, 2)
  total_expected  Decimal  @default(0) @db.Decimal(15, 2)
  total_actual    Decimal  @default(0) @db.Decimal(15, 2)
  difference      Decimal  @default(0) @db.Decimal(15, 2)
  closed_by       String   @db.Uuid
  closed_at       DateTime @default(now())
  notes           String?  @db.Text

  shift Shift @relation(fields: [shiftId], references: [id], onDelete: Cascade)

  @@unique([shiftId])
}

// ============================================
// 12. TRANSACTION — Header Transaksi Penjualan
// ============================================
model Transaction {
  id                String   @id @default(uuid()) @db.Uuid
  outletId          String   @db.Uuid
  userId            String   @db.Uuid // Kasir
  customerId        String?  @db.Uuid
  shiftId           String   @db.Uuid
  transaction_code  String   @unique @db.VarChar(50) // INV-20261129-0001
  transaction_date  DateTime @default(now())
  subtotal          Decimal  @default(0) @db.Decimal(15, 2)
  discount_percent  Decimal  @default(0) @db.Decimal(5, 2)
  discount_amount   Decimal  @default(0) @db.Decimal(15, 2)
  tax_amount        Decimal  @default(0) @db.Decimal(15, 2)
  service_charge    Decimal  @default(0) @db.Decimal(15, 2) // Untuk resto
  grand_total       Decimal  @default(0) @db.Decimal(15, 2)
  amount_paid       Decimal  @default(0) @db.Decimal(15, 2)
  change_amount     Decimal  @default(0) @db.Decimal(15, 2)
  payment_status    String   @default("paid") // paid, partial, pending, voided, refunded
  transaction_type  String   @default("sale") // sale, return, exchange
  reference_id      String?  @db.Uuid // Referensi ke transaksi asli jika return
  notes             String?  @db.Text
  customer_notes    String?  @db.Text // Catatan khusus dari pelanggan (restro)
  printed_count     Int      @default(0) // Berapa kali struk dicetak
  created_at        DateTime @default(now())
  updated_at        DateTime @updatedAt

  outlet     Outlet          @relation(fields: [outletId], references: [id])
  user       User            @relation(fields: [userId], references: [id])
  customer   Customer?       @relation(fields: [customerId], references: [id])
  shift      Shift           @relation(fields: [shiftId], references: [id])
  items      TransactionItem[]
  payments   Payment[]
  voucherUsages VoucherUsage[]

  @@index([outletId])
  @@index([userId])
  @@index([customerId])
  @@index([shiftId])
  @@index([transaction_code])
  @@index([transaction_date])
  @@index([payment_status])
}

// ============================================
// 13. TRANSACTION_ITEM — Detail Item di Keranjang
// ============================================
model TransactionItem {
  id               String   @id @default(uuid()) @db.Uuid
  transactionId    String   @db.Uuid
  productId        String   @db.Uuid
  productVariantId String?  @db.Uuid
  sku_snapshot     String   @db.VarChar(50) // Snapshot SKU saat transaksi
  name_snapshot    String   @db.VarChar(200) // Snapshot nama produk
  barcode_snapshot String?  @db.VarChar(100)
  qty              Decimal  @default(1) @db.Decimal(10, 3) // Dukungan desimal (beras, daging)
  unit             String   @db.VarChar(20) // pcs, kg, liter, box
  price_sell       Decimal  @db.Decimal(15, 2) // Harga satuan saat transaksi
  price_cost       Decimal? @db.Decimal(15, 2) // Harga pokok saat transaksi
  discount_percent Decimal  @default(0) @db.Decimal(5, 2)
  discount_amount  Decimal  @default(0) @db.Decimal(15, 2)
  tax_percent      Decimal  @default(0) @db.Decimal(5, 2)
  tax_amount       Decimal  @default(0) @db.Decimal(15, 2)
  subtotal         Decimal  @db.Decimal(15, 2) // qty * price - disc
  total            Decimal  @db.Decimal(15, 2) // subtotal + tax
  notes            String?  @db.Text // Catatan khusus (contoh: "tidak pedas")
  modifiers        Json?    // Opsi produk: extra cheese, level pedas, dll.
  created_at       DateTime @default(now())

  transaction Transaction @relation(fields: [transactionId], references: [id], onDelete: Cascade)
  product     Product   @relation(fields: [productId], references: [id])
  variant     ProductVariant? @relation(fields: [productVariantId], references: [id])

  @@index([transactionId])
  @@index([productId])
}

// ============================================
// 14. PAYMENT — Pembayaran (Support Split Payment)
// ============================================
model Payment {
  id               String   @id @default(uuid()) @db.Uuid
  transactionId    String   @db.Uuid
  method           String   @db.VarChar(50) // cash, card, ewallet, qris, transfer, voucher, split
  method_detail    String?  @db.VarChar(100) // GoPay, OVO, Visa, BCA, dll.
  amount           Decimal  @db.Decimal(15, 2)
  reference_no     String?  @db.VarChar(100) // No referensi pembayaran gateway / EDC
  gateway_response Json?    // Respons lengkap dari Midtrans/Xendit/dll.
  status           String   @default("success") // success, pending, failed, refunded
  paid_at          DateTime @default(now())
  created_at       DateTime @default(now())

  transaction Transaction @relation(fields: [transactionId], references: [id], onDelete: Cascade)

  @@index([transactionId])
  @@index([method])
  @@index([status])
}

// ============================================
// 15. VOUCHER — Kupon / Promo Kode
// ============================================
model Voucher {
  id             String   @id @default(uuid()) @db.Uuid
  outletId       String   @db.Uuid
  code           String   @unique @db.VarChar(50) // DISKON50
  type           String   @db.VarChar(50) // percent, fixed_amount, buy_one_get_one
  value          Decimal  @db.Decimal(15, 2)
  min_spend      Decimal  @default(0) @db.Decimal(15, 2)
  max_discount   Decimal? @db.Decimal(15, 2)
  usage_limit    Int?     // Total penggunaan (null = unlimited)
  usage_per_user Int?     @default(1) // Per pelanggan
  used_count     Int      @default(0)
  start_date     DateTime
  end_date       DateTime?
  is_active      Boolean  @default(true)
  applies_to     String   @default("all") // all, specific_categories, specific_products
  created_by     String   @db.Uuid
  created_at     DateTime @default(now())
  updated_at     DateTime @updatedAt

  outlet      Outlet         @relation(fields: [outletId], references: [id])
  usages      VoucherUsage[]
  transactions Transaction[] // Jika ingin relasi langsung

  @@index([outletId])
  @@index([code])
  @@index([is_active])
}

// ============================================
// 16. VOUCHER_USAGE — Penggunaan Voucher
// ============================================
model VoucherUsage {
  id             String   @id @default(uuid()) @db.Uuid
  voucherId      String   @db.Uuid
  transactionId  String   @db.Uuid
  customerId     String?  @db.Uuid
  discount_amount Decimal @db.Decimal(15, 2)
  used_at        DateTime @default(now())

  voucher      Voucher     @relation(fields: [voucherId], references: [id], onDelete: Cascade)
  transaction Transaction @relation(fields: [transactionId], references: [id], onDelete: Cascade)
  customer   Customer?   @relation(fields: [customerId], references: [id])

  @@index([voucherId])
  @@index([transactionId])
}

// ============================================
// 17. PROMOTION & PROMOTION_PRODUCT — Promosi Produk
// ============================================
model Promotion {
  id          String   @id @default(uuid()) @db.Uuid
  outletId    String   @db.Uuid
  name        String   @db.VarChar(200)
  type        String   @db.VarChar(50) // discount, bundle, bogo, flash_sale
  value       Decimal? @db.Decimal(15, 2)
  start_date  DateTime
  end_date    DateTime?
  is_active   Boolean  @default(true)
  created_at  DateTime @default(now())
  updated_at  DateTime @updatedAt

  outlet       Outlet             @relation(fields: [outletId], references: [id])
  products     PromotionProduct[]

  @@index([outletId])
}

model PromotionProduct {
  id           String   @id @default(uuid()) @db.Uuid
  promotionId  String   @db.Uuid
  productId    String   @db.Uuid
  discount_value Decimal? @db.Decimal(15, 2)
  created_at   DateTime @default(now())

  promotion Promotion @relation(fields: [promotionId], references: [id], onDelete: Cascade)
  product   Product   @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([promotionId, productId])
}

// ============================================
// 18. STOCK_MUTATION — Mutasi Stok (Masuk/Keluar/Opname)
// ============================================
model StockMutation {
  id              String   @id @default(uuid()) @db.Uuid
  outletId        String   @db.Uuid
  productId       String   @db.Uuid
  productVariantId String? @db.Uuid
  userId          String   @db.Uuid
  type            String   @db.VarChar(30) // in, out, adjustment, return_to_supplier, expired, damage
  reference_type  String?  @db.VarChar(50) // transaction, purchase, adjustment, inventory_count
  reference_id    String?  @db.Uuid
  qty_before      Int      @default(0)
  qty_change      Int      // Positif = masuk, Negatif = keluar
  qty_after       Int      @default(0)
  notes           String?  @db.Text
  created_at      DateTime @default(now())

  outlet   Outlet          @relation(fields: [outletId], references: [id])
  product  Product         @relation(fields: [productId], references: [id])
  variant  ProductVariant? @relation(fields: [productVariantId], references: [id])
  user     User            @relation(fields: [userId], references: [id])

  @@index([outletId])
  @@index([productId])
  @@index([type])
  @@index([created_at])
}

// ============================================
// 19. SETTING — Pengaturan Toko
// ============================================
model Setting {
  id          String   @id @default(uuid()) @db.Uuid
  outletId    String   @db.Uuid
  key         String   @db.VarChar(100) // tax_default, receipt_footer, currency, low_stock_notif
  value       String   @db.Text
  value_type  String   @default("string") // string, number, boolean, json
  description String?
  updated_by  String?  @db.Uuid
  updated_at  DateTime @updatedAt
  created_at  DateTime @default(now())

  outlet Outlet @relation(fields: [outletId], references: [id], onDelete: Cascade)

  @@unique([outletId, key])
}

// ============================================
// 20. AUDIT_LOG — Log Aktivitas
// ============================================
model AuditLog {
  id        String   @id @default(uuid()) @db.Uuid
  outletId  String?  @db.Uuid
  userId    String?  @db.Uuid
  action    String   @db.VarChar(100) // create, update, delete, login, logout, payment
  entity    String   @db.VarChar(100) // product, transaction, user, outlet
  entityId  String?  @db.Uuid
  old_values Json?
  new_values Json?
  ip_address String? @db.VarChar(45)
  user_agent String? @db.Text
  created_at DateTime @default(now())

  user   User?   @relation(fields: [userId], references: [id])
  outlet Outlet? @relation(fields: [outletId], references: [id])

  @@index([outletId])
  @@index([userId])
  @@index([entity])
  @@index([created_at])
}

// ============================================
// 21. INTEGRATION_TOKEN — Token Integrasi Pihak Ketiga
// ============================================
model IntegrationToken {
  id           String   @id @default(uuid()) @db.Uuid
  outletId     String   @db.Uuid
  provider     String   @db.VarChar(50) // midtrans, xendit, tokopedia, shopee, jurnal
  token_type   String   @db.VarChar(50) // access, refresh, webhook_secret
  encrypted_value String @db.Text // Nilai token terenkripsi
  expires_at   DateTime?
  created_at   DateTime @default(now())
  updated_at   DateTime @updatedAt

  outlet Outlet @relation(fields: [outletId], references: [id], onDelete: Cascade)

  @@index([outletId])
  @@index([provider])
}
```

---

## 4. Detail Tabel Penting (Penjelasan Kolom)

### 4.1 `outlets`
Tabel induk untuk multi-cabang. Setiap toko/cabang memiliki satu baris di sini.  
Kolom kunci: `slug` (untuk subdomain atau path cabang), `npwp` (untuk laporan pajak), `timezone`.

### 4.2 `users` + `user_roles` + `roles` + `permissions`
Sistem RBAC (Role-Based Access Control):
- Satu user bisa punya banyak role di berbagai outlet.
- Satu role bisa memiliki banyak permission.
- Contoh: User "Budi" di Cabang A punya role `kasir`, di Cabang B punya role `admin_cabang`.

### 4.3 `products` + `product_variants` + `product_images`
- `products` adalah master. Varian memungkinkan satu produk memiliki banyak opsi (mis. Kopi: Regular, Besar; dengan harga dan stok berbeda).
- `sku` dan `barcode` di enforced unique untuk pencarian cepat di kasir.

### 4.4 `transactions` + `transaction_items` + `payments`
- Satu transaksi bisa memiliki banyak item dan banyak pembayaran (**split payment**: tunai + kartu + e-wallet sekaligus).
- `payment_status` melacak apakah lunas, parsial, atau batal.
- Semua kolom harga menggunakan snapshot (mis. `price_sell` di `transaction_items`) agar transaksi historis tidak berubah jika harga produk diubah nanti.

### 4.5 `shifts` + `cash_drawer`
- Setiap kasir buka shift sebelum transaksi. `opening_cash` adalah uang awal di dompet.
- Saat penutupan, `closing_cash` diinput manual. Sistem hitung `cash_difference` otomatis.

### 4.6 `stock_mutations`
- Catat semua pergerakan stok: penjualan (out), restok (in), opname (adjustment), kadaluarsa, rusak.
- Digunakan untuk laporan stok dan deteksi selisih inventori.

---

## 5. Index & Performa (Rekomendasi)

| Tabel | Kolom Index | Alasan |
|-------|------------|--------|
| `transactions` | `(outlet_id, transaction_date)` | Laporan harian per outlet cepat |
| `transactions` | `(transaction_code)` | Pencarian transaksi oleh kode struk |
| `transaction_items` | `(transaction_id)` | Join detail transaksi |
| `products` | `(outlet_id, is_active)` | Daftar produk aktif di POS |
| `products` | `(barcode)` | Scan barcode cepat |
| `stock_mutations` | `(product_id, created_at)` | Riwayat stok per produk |
| `users` | `(email)` | Login |
| `audit_logs` | `(created_at)` | Pencarian log rentang waktu |

---

## 6. Contoh Seed Data (Awal)

```sql
-- Outlet contoh
INSERT INTO outlets (name, slug, address, phone, npwp, timezone)
VALUES ('Toko Sembako Sejahtera', 'toko-sembako-sejahtera', 'Jl. Merdeka No. 1, Jakarta', '08123456789', '01.234.567.890-000', 'Asia/Jakarta');

-- Role sistem
INSERT INTO roles (name, description, is_system) VALUES
('super_admin', 'Akses penuh semua outlet', true),
('admin_cabang', 'Kelola satu cabang', true),
('kasir', 'Hanya transaksi POS', true),
('gudang', 'Kelola stok dan mutasi', true),
('akuntan', 'Laporan keuangan read-only', true);

-- Permission contoh
INSERT INTO permissions (name, module, action) VALUES
('products.create', 'products', 'create'),
('products.read', 'products', 'read'),
('products.update', 'products', 'update'),
('transactions.create', 'transactions', 'create'),
('transactions.read', 'transactions', 'read'),
('reports.export', 'reports', 'export'),
('users.manage', 'users', 'manage');

-- User kasir contoh (password harus di-hash di aplikasi, tidak disimpan plainteks)
INSERT INTO users (outlet_id, email, password_hash, full_name, phone)
VALUES ('<outlet-id>', 'kasir@tokosembako.com', '<bcrypt-hash>', 'Budi Santoso', '08123456789');
```

---

## 7. Catatan Implementasi (Untuk Agent)

1. **Prisma ORM:** Gunakan `prisma` client untuk type safety. Semua relasi harus didefinisikan di `schema.prisma` di atas.
2. **Decimal untuk Uang:** Selalu gunakan `Decimal` di Prisma untuk kolom mata uang. Jangan gunakan `Float` (risiko presisi).
3. **Snapshot Data:** Ketika membuat transaksi, salin `price_sell`, `sku`, `name` dari produk ke `transaction_items` agar transaksi lama tidak berubah jika master produk diedit.
4. **Soft Delete:** Jangan pernah `DELETE` data transaksi atau stok. Gunakan `deleted_at` dan filter di aplikasi.
5. **UUID Primary Key:** Semua ID utama adalah UUID. Untuk kode transaksi yang ditampilkan ke pengguna (struk), generate `transaction_code` terpisah (format: `INV-YYYYMMDD-XXXX`).
6. **Mult Outlet Query:** Semua query data transaksi/produk/user harus selalu difilter oleh `outlet_id` kecuali super_admin yang melihat semua.

---

## 8. File Terkait

- `PRD-Aplikasi-Kasir-Web-Moka-Clone.md` — Spesifikasi fitur & bisnis
- `agent.md` — Instruksi desain & kode untuk AI agent
- `DATABASE_SCHEMA.md` — Dokumen ini (desain database)

---

*Selanjutnya setelah schema ini disetujui: langkahnya adalah membuat **API Specification** (endpoint, request/response) dan **Design System** (komponen UI dasar).*
