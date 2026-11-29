# KasirWeb — Aplikasi Kasir Web (Moka Clone)

Aplikasi kasir berbasis web (Point of Sale) dengan fitur lengkap mirip sistem Moka, dirancang untuk UMKM, restoran, kafe, ritail, dan multi-cabang. Dibangun dengan Next.js, TypeScript, Tailwind CSS, dan PostgreSQL.

## Struktur Dokumen

| File | Deskripsi |
|------|-----------|
| `PRD-Aplikasi-Kasir-Web-Moka-Clone.md` | Product Requirements Document lengkap |
| `agent.md` | Instruksi desain & kode untuk AI agent (modern, bukan AI slop, responsif) |
| `DATABASE_SCHEMA.md` | Desain database lengkap (21 tabel, ERD, Prisma schema) |
| `API_SPECIFICATION.md` | Spesifikasi REST API lengkap (endpoint, request/response, auth) |
| `DESIGN_SYSTEM.md` | Design System: warna, tipografi, komponen UI, aturan responsif |
| `prisma/schema.prisma` | Skema database Prisma siap digunakan |
| `package.json` | Dependensi proyek |
| `README.md` | Dokumen ini |

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| State Management | Zustand |
| Data Fetching | TanStack Query (React Query) |
| Form & Validasi | React Hook Form + Zod |
| Icons | Lucide React |
| Animasi | Framer Motion |
| Backend ORM | Prisma + PostgreSQL |
| Cache | Redis |
| Auth | JWT (Access + Refresh Token) |
| Payment | Midtrans, Xendit |
| Print | Browser `window.print()` + CSS `@media print` |
| Offline | Service Worker + IndexedDB |

## Instalasi

### Prasyarat
- Node.js 18+
- PostgreSQL 14+
- npm, yarn, atau pnpm

### Langkah-langkah

```bash
# 1. Clone / masuk ke direktori proyek
cd D:\DOWNLOAD\KASIR

# 2. Install dependensi
npm install

# 3. Salin environment file
cp .env.example .env
# Edit .env sesuai konfigurasi DATABASE_URL dan variabel lainnya

# 4. Generate Prisma Client
npm run prisma:generate

# 5. Jalankan migrasi database
npm run prisma:migrate

# 6. Jalankan seed data (opsional)
npm run prisma:seed

# 7. Jalankan development server
npm run dev

# 8. Buka http://localhost:3000
```

### Akun Default (Setelah Seed)

| Email | Password | Role |
|-------|----------|------|
| admin@kasirweb.com | (lihat seed.ts) | super_admin |
| kasir@tokosembako.com | (lihat seed.ts) | kasir |

> ⚠️ Password dalam `seed.ts` adalah placeholder bcrypt. Ganti dengan hash bcrypt yang valid sebelum production.

## Role-Based Access Control (RBAC)

Aplikasi menggunakan **satu antarmuka untuk semua role** (tidak terpisah halaman per role). Bedanya adalah **menu yang tersedia di sidebar** dan **halaman tujuan setelah login** berdasarkan role:

| Role | Redirect Setelah Login | Menu Sidebar yang Tersedia |
|------|----------------------|---------------------------|
| **Kasir** | `/pos` (langsung ke layar kasir) | POS Kasir, Transaksi, Profile |
| **Admin Cabang** | `/dashboard` | Semua menu manajemen satu cabang |
| **Owner / Super Admin** | `/dashboard` | Semua menu + multi-cabang, pengaturan sistem |

### Compact Mode POS untuk Kasir

Saat role **kasir** membuka halaman `/pos`, tampilan akan otomatis beralih ke **Compact Mode**:
- Tombol produk lebih besar dan lebih mudah disentuh (layar sentuh teman-teman)
- Grand total ditampilkan lebih prominent di header
- Tombol "Bayar & Cetak Struk" lebih besar dan berwarna biru mencolok
- Warna aksen biru di seluruh layar POS untuk fokus transaksi

Hak akses detail diatur melalui sistem permission di database (tabel `roles`, `permissions`, `role_permissions`, `user_roles`).

## Fitur Utama

### Gratis (Free Tier)
- 1 outlet, 1 user kasir
- Maksimal 100 SKU produk
- POS dasar (pembayaran tunai)
- Cetak struk PDF
- Laporan harian dasar

### Starter (Berbayar)
- Pembayaran kartu, e-wallet, QRIS, transfer
- Diskon & voucher
- Manajemen pelanggan
- Laporan mingguan

### Growth (Berbayar)
- Hingga 5 outlet
- Program loyalitas & member
- Role-based access control (RBAC)
- Integrasi marketplace & akuntansi
- API terbatas

### Pro / Enterprise (Custom)
- Kitchen Display System (KDS)
- Manajemen meja resto (dine-in/takeaway)
- Integrasi delivery aggregator (GoFood, GrabFood)
- Printer thermal & cash drawer support
- Offline mode dengan sinkronisasi otomatis
- API penuh + webhook
- Support prioritas

## Responsivitas

Aplikasi dirancang responsif untuk semua perangkat:

| Device | Breakpoint | Penggunaan |
|--------|-----------|------------|
| Smartphone | `sm` (640px+) | Memantau laporan, transaksi cepat |
| Tablet / iPad | `md` (768px+) | POS terminal portable, sentuh ramah |
| POS Terminal / Laptop | `lg` (1024px+) | Layout penuh, keyboard-first |
| Desktop Admin | `xl` (1280px+) | Laporan luas, multi-cabang |

## Panduan Kontribusi (Untuk AI Agent)

Semua agent AI yang mengerjakan proyek ini **wajib** membaca dan mengikuti `agent.md` sebelum menulis kode. Prinsip utama:

1. **Modern, bukan AI slop** — tidak ada gradient mesh, blur blobs, tombol pil (`rounded-full`), atau ilustrasi hiasan tanpa fungsi.
2. **Responsif wajib** — semua komponen harus diuji di `sm`, `md`, `lg`, dan `xl`.
3. **Keyboard-first** — setiap fitur utama bisa diakses tanpa mouse.
4. **Touch target** minimal 44×44 px.
5. **TypeScript strict** — tidak ada `any` tanpa alasan.
6. **Decimal untuk uang** — jangan gunakan `Float` di database.

## Lisensi

MIT License. Silakan gunakan untuk keperluan komersial dan pengembangan internal.

---

Dibuat dengan ❤️ untuk UMKM Indonesia.
