# API SPECIFICATION — KasirWeb (Moka Clone POS)

**Versi:** 1.0  
**Base URL:** `https://api.kasirweb.com/v1`  
**Auth:** Bearer JWT (Access Token + Refresh Token)  
**Content-Type:** `application/json`  
**Tanggal:** November 2026  

---

## 1. Autentikasi

### POST /auth/login
Masuk dengan email dan sandi.

**Request:**
```json
{
  "email": "kasir@tokosembako.com",
  "password": "rahasia123",
  "outlet_slug": "toko-sembako-sejahtera"
}
```

**Response (200):**
```json
{
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
    "expires_in": 900,
    "user": {
      "id": "uuid",
      "email": "kasir@tokosembako.com",
      "full_name": "Budi Santoso",
      "roles": [
        { "role": "kasir", "outlet_id": "uuid", "outlet_name": "Toko Sembako Sejahtera" }
      ],
      "permissions": ["products.read", "transactions.create", "transactions.read"]
    },
    "outlet": {
      "id": "uuid",
      "name": "Toko Sembako Sejahtera",
      "slug": "toko-sembako-sejahtera",
      "timezone": "Asia/Jakarta"
    }
  }
}
```

### POST /auth/refresh
Refresh access token menggunakan refresh token.

**Request:**
```json
{ "refresh_token": "..." }
```

### POST /auth/logout
Invalidasi token.

### POST /auth/forgot-password
Minta reset sandi via email.

### POST /auth/reset-password
Reset sandi dengan token.

---

## 2. Outlet (Cabang)

### GET /outlets
Daftar outlet yang diakses user login.

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Toko Sembako Sejahtera",
      "slug": "toko-sembako-sejahtera",
      "address": "Jl. Merdeka No. 1, Jakarta",
      "phone": "08123456789",
      "npwp": "01.234.567.890-000",
      "is_active": true,
      "created_at": "2026-11-01T00:00:00Z"
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 1 }
}
```

### GET /outlets/:id
Detail satu outlet.

### PATCH /outlets/:id
Update profil outlet (hanya super_admin / admin_cabang).

---

## 3. Produk

### GET /products
Daftar produk dengan filter, pencarian, dan pagination.

**Query Params:**
- `outlet_id` (required)
- `search` (nama, SKU, barcode)
- `category_id`
- `is_active` (boolean)
- `is_featured` (boolean)
- `low_stock` (boolean)
- `page`, `limit`, `sort_by`, `sort_order`

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "sku": "KPI-001",
      "barcode": "8999999999999",
      "name": "Kopi Susu",
      "category": { "id": "uuid", "name": "Minuman" },
      "type": "goods",
      "price_sell": 15000,
      "price_cost": 8000,
      "stock": 120,
      "stock_minimum": 10,
      "tax_percent": 11,
      "is_taxable": true,
      "is_active": true,
      "is_featured": true,
      "images": [{ "url": "https://...", "is_primary": true }],
      "variants": [
        { "id": "uuid", "name": "Besar", "sku": "KPI-001-L", "price_sell": 20000, "stock": 50 }
      ],
      "created_at": "2026-11-01T00:00:00Z"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 150 }
}
```

### POST /products
Tambah produk (admin/gudang).

**Request:**
```json
{
  "category_id": "uuid",
  "sku": "KPI-001",
  "barcode": "8999999999999",
  "name": "Kopi Susu",
  "description": "Kopi dengan susu segar",
  "type": "goods",
  "price_sell": 15000,
  "price_cost": 8000,
  "stock": 100,
  "stock_minimum": 10,
  "tax_percent": 11,
  "is_taxable": true,
  "is_featured": true,
  "variant_data": [
    { "name": "Besar", "sku": "KPI-001-L", "price_sell": 20000, "stock": 50 }
  ],
  "images": [{ "url": "https://...", "is_primary": true }]
}
```

### PATCH /products/:id
Update produk.

### DELETE /products/:id
Soft delete produk.

### GET /products/:id
Detail produk lengkap.

---

## 4. Kategori

### GET /categories
Daftar kategori per outlet.

### POST /categories
Tambah kategori.

### PATCH /categories/:id
Update kategori.

---

## 5. Pelanggan (CRM)

### GET /customers
Daftar pelanggan.

**Query:** `search`, `member_tier`, `phone`, `page`, `limit`

### POST /customers
Tambah pelanggan baru.

**Request:**
```json
{
  "full_name": "Siti Rahayu",
  "phone": "081298765432",
  "email": "siti@example.com",
  "birth_date": "1990-05-20",
  "gender": "perempuan",
  "address": "Jl. Melati No. 5",
  "member_tier": "silver"
}
```

### GET /customers/:id
Detail pelanggan + riwayat transaksi + poin loyalitas.

### PATCH /customers/:id
Update data pelanggan.

---

## 6. Loyalitas

### GET /customers/:id/loyalty
Lihat saldo poin dan riwayat penambahan/penggunaan.

### POST /loyalty/earn
Tambah poin setelah transaksi (dipanggil otomatis saat transaksi sukses).

**Request:**
```json
{
  "customer_id": "uuid",
  "transaction_id": "uuid",
  "points_earned": 150
}
```

### POST /loyalty/redeem
Tukarkan poin dengan diskon.

---

## 7. Transaksi (POS Intan)

### GET /transactions
Daftar transaksi dengan filter.

**Query:** `outlet_id`, `user_id`, `customer_id`, `shift_id`, `start_date`, `end_date`, `payment_status`, `transaction_type`, `page`, `limit`

### POST /transactions
Buat transaksi baru (dari POS).

**Request:**
```json
{
  "outlet_id": "uuid",
  "user_id": "uuid",
  "customer_id": "uuid",
  "shift_id": "uuid",
  "discount_percent": 0,
  "discount_amount": 0,
  "service_charge": 0,
  "notes": "",
  "customer_notes": "Tidak pedas",
  "items": [
    {
      "product_id": "uuid",
      "product_variant_id": "uuid",
      "qty": 2,
      "unit": "pcs",
      "price_sell": 15000,
      "discount_percent": 0,
      "discount_amount": 0,
      "tax_percent": 11,
      "notes": "Extra gula",
      "modifiers": { "pedas": "sedang", "gula": "normal" }
    }
  ],
  "payments": [
    { "method": "cash", "method_detail": "Tunai", "amount": 35000 },
    { "method": "ewallet", "method_detail": "GoPay", "amount": 2000 }
  ],
  "voucher_code": "DISKON10"
}
```

**Response (201):**
```json
{
  "data": {
    "id": "uuid",
    "transaction_code": "INV-20261129-0001",
    "transaction_date": "2026-11-29T10:30:00Z",
    "subtotal": 30000,
    "discount_amount": 0,
    "tax_amount": 3300,
    "grand_total": 33300,
    "amount_paid": 33300,
    "change_amount": 1700,
    "payment_status": "paid",
    "items": [...],
    "payments": [...]
  }
}
```

### GET /transactions/:id
Detail transaksi lengkap (untuk cetak struk).

### POST /transactions/:id/void
Batalkan transaksi (hanya admin, dengan alasan).

### POST /transactions/:id/refund
Retur transaksi.

---

## 8. Pembayaran (Payment)

### GET /payments
Daftar pembayaran (untuk rekoniliasi).

**Query:** `method`, `status`, `start_date`, `end_date`, `outlet_id`

### POST /payments/callback
Webhook dari payment gateway (Midtrans, Xendit, dll.).

---

## 9. Shift (Buka/Tutup Kasir)

### GET /shifts
Daftar shift per outlet.

**Query:** `status` (open, closed, reconciled), `start_date`, `end_date`

### POST /shifts
Buka shift baru.

**Request:**
```json
{
  "outlet_id": "uuid",
  "user_id": "uuid",
  "shift_name": "Pagi",
  "opening_cash": 500000
}
```

### PATCH /shifts/:id/close
Tutup shift.

**Request:**
```json
{
  "closing_cash": 1250000,
  "notes": "Selisih karena kembalian"
}
```

### GET /shifts/:id
Detail shift + ringkasan transaksi + selisih kas.

---

## 10. Stok & Mutasi

### GET /stock-mutations
Riwayat mutasi stok.

**Query:** `product_id`, `type`, `start_date`, `end_date`, `outlet_id`

### POST /stock-mutations
Catat mutasi stok manual (opname, retur supplier, rusak).

**Request:**
```json
{
  "product_id": "uuid",
  "product_variant_id": "uuid",
  "type": "adjustment",
  "qty_change": 10,
  "notes": "Opname harian"
}
```

### GET /products/:id/stock
Lihat stok real-time produk.

---

## 11. Voucher & Promosi

### GET /vouchers
Daftar voucher aktif per outlet.

### POST /vouchers
Buat voucher baru.

**Request:**
```json
{
  "code": "DISKON10",
  "type": "percent",
  "value": 10,
  "min_spend": 50000,
  "max_discount": 50000,
  "usage_limit": 100,
  "start_date": "2026-11-01T00:00:00Z",
  "end_date": "2026-12-31T23:59:59Z",
  "applies_to": "all"
}
```

### POST /vouchers/validate
Validasi voucher sebelum diterapkan ke transaksi.

**Request:**
```json
{ "code": "DISKON10", "outlet_id": "uuid", "grand_total": 100000 }
```

**Response:**
```json
{ "valid": true, "discount_amount": 10000, "message": "Diskon 10% berhasil diterapkan" }
```

---

## 12. Laporan

### GET /reports/sales
Laporan penjualan per rentang tanggal.

**Query:** `outlet_id`, `start_date`, `end_date`, `group_by` (day, week, month)

**Response:**
```json
{
  "data": [
    { "date": "2026-11-25", "total_sales": 5000000, "transaction_count": 45, "average_transaction": 111111 }
  ],
  "meta": { "start_date": "2026-11-25", "end_date": "2026-11-29" }
}
```

### GET /reports/sales-by-product
Laporan penjualan per produk.

### GET /reports/stock-value
Nilai inventori saat ini.

### GET /reports/tax
Laporan PPN untuk SPT.

### GET /reports/export
Export laporan ke Excel/CSV.

---

## 13. User & Role (RBAC)

### GET /users
Daftar user per outlet.

### POST /users
Tambah user baru.

### PATCH /users/:id
Update user.

### DELETE /users/:id
Nonaktifkan user (soft delete).

### GET /roles
Daftar role.

### GET /permissions
Daftar permission.

---

## 14. Pengaturan (Settings)

### GET /settings
Daftar pengaturan outlet.

**Query:** `outlet_id`

### PATCH /settings/:key
Update satu pengaturan.

**Request:**
```json
{ "value": "11", "value_type": "number" }
```

---

## 15. Integrasi (Webhook & Third Party)

### POST /integrations/midtrans/callback
Webhook pembayaran Midtrans.

### POST /integrations/xendit/callback
Webhook pembayaran Xendit.

### POST /integrations/marketplace/sync
Sinkronisasi order dari Tokopedia/Shopee.

---

## 16. Format Respons API (Envelope)

Semua respons sukses menggunakan format:

```json
{
  "data": { ... } | [ ... ],
  "meta": { "page": 1, "limit": 20, "total": 100 },
  "message": "Operasi berhasil"
}
```

Respons error:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data input tidak valid",
    "details": [
      { "field": "email", "message": "Email tidak valid" }
    ]
  }
}
```

### Status Code
| Code | Arti |
|------|------|
| 200 | Sukses |
| 201 | Dibuat |
| 204 | Tidak ada konten |
| 400 | Validasi gagal |
| 401 | Tidak terautentikasi |
| 403 | Tidak diizinkan |
| 404 | Tidak ditemukan |
| 409 | Konflik (duplikasi, stok tidak cukup) |
| 422 | Tidak dapat diproses |
| 500 | Error server |

---

## 17. Rate Limiting

| Endpoint | Limit |
|----------|-------|
| /auth/login | 5 request per menit per IP |
| /transactions | 100 request per menit per outlet |
| Semua endpoint | 1000 request per menit per API key |

---

## 18. Webhook Events

| Event | Description |
|-------|-------------|
| `transaction.created` | Transaksi baru dibuat |
| `payment.received` | Pembayaran diterima via gateway |
| `stock.low` | Stok produk di bawah minimum |
| `shift.closed` | Shift ditutup |
| `voucher.used` | Voucher digunakan |

---

## 19. Contoh Implementasi Frontend (TanStack Query)

```typescript
// lib/api.ts
import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      // Coba refresh token
      // Jika gagal, arahkan ke login
    }
    return Promise.reject(error);
  }
);
```

---

*File ini menjadi referensi untuk tim backend dan frontend. Semua endpoint harus mengikuti standar di atas.*
