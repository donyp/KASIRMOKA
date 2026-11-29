# Panduan Deploy KasirWeb ke Railway (Full-Stack)

Proyek ini sekarang **full-stack** dalam satu repository Next.js 14 (App Router). Frontend dan backend API berada di repo yang sama, menggunakan PostgreSQL dari Railway.

## Prasyarat
- Akun [Railway](https://railway.app)
- Git repository (GitHub/GitLab)
- PostgreSQL (disediakan otomatis Railway)

---

## Langkah 1: Push ke Git

```bash
cd D:\DOWNLOAD\KASIR
git init
git add .
git commit -m "Initial commit KasirWeb full-stack"
git remote add origin https://github.com/username/kasir-web.git
git push -u origin main
```

---

## Langkah 2: Buat Project di Railway

1. Login ke [railway.app](https://railway.app)
2. Klik **"New Project"** → **"Deploy from GitHub repo"**
3. Pilih repository `kasir-web`
4. Railway akan mendeteksi `Dockerfile` dan `railway.toml` otomatis

---

## Langkah 3: Tambahkan Database PostgreSQL

Di Railway Dashboard:
1. Klik project `kasir-web`
2. Klik **"New"** → **"Database"** → **"PostgreSQL"**
3. Salin `DATABASE_URL` dari tab **Connect**

---

## Langkah 4: Tambahkan Redis (Opsional, untuk cache)

1. Klik **"New"** → **"Database"** → **"Redis"**
2. Salin `REDIS_URL` (jika diperlukan)

---

## Langkah 5: Konfigurasi Variabel Lingkungan

Di Railway Dashboard → project → tab **Variables**, tambahkan:

| Variable | Contoh Nilai | Wajib |
|----------|-------------|-------|
| `DATABASE_URL` | `postgresql://...` (dari Railway DB) | ✅ |
| `NEXTAUTH_URL` | `https://kasir-web-xxx.railway.app` | ✅ |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` | ✅ |
| `NEXT_PUBLIC_API_URL` | `` (kosong, same-origin) | ❌ |
| `NEXT_PUBLIC_APP_URL` | `https://kasir-web-xxx.railway.app` | ✅ |
| `MIDTRANS_SERVER_KEY` | `sb-xxxx` | ❌ |
| `MIDTRANS_CLIENT_KEY` | `sb-xxxx` | ❌ |

> `NEXT_PUBLIC_API_URL` bisa dikosongkan karena API Routes berada di same-origin. Cookie httpOnly akan dikirim otomatis oleh browser.

> Jangan commit file `.env` ke Git. Gunakan Railway Variables untuk production.

---

## Langkah 6: Jalankan Migrasi Database

Setelah deploy berhasil, buka Railway **Terminal** (Dashboard → Deployment → Terminal):

```bash
# Generate Prisma Client
npx prisma generate

# Jalankan migrasi
npx prisma migrate deploy

# Jalankan seed data awal (opsional)
npx ts-node --compiler-options '{"module":"commonjs"}' prisma/seed.ts
```

Atau gunakan Railway CLI:
```bash
railway connect
npx prisma migrate deploy
npx prisma db seed
```

---

## Langkah 7: Verifikasi

Buka URL Railway:
- `https://kasir-web-xxx.railway.app` → Halaman login
- `https://kasir-web-xxx.railway.app/api/health` → Health check
- `https://kasir-web-xxx.railway.app/dashboard` → Dashboard (setelah login)

---

## Akun Default (Setelah Seed)

| Email | Password | Role |
|-------|----------|------|
| admin@kasirweb.com | (lihat seed.ts) | super_admin |
| kasir@tokosembako.com | (lihat seed.ts) | kasir |

> ⚠️ Password dalam `prisma/seed.ts` adalah placeholder bcrypt. Ganti dengan hash bcrypt yang valid sebelum production.

---

## Checklist Deploy

- [ ] `Dockerfile` sudah ada ✅
- [ ] `railway.toml` sudah ada ✅
- [ ] `prisma/schema.prisma` sudah ada ✅
- [ ] Semua API Route (`/api/auth`, `/api/products`, `/api/transactions`, dll.) sudah ada ✅
- [ ] Database PostgreSQL di Railway sudah dibuat
- [ ] `DATABASE_URL` dan `NEXTAUTH_SECRET` diatur di Railway Variables
- [ ] `prisma migrate deploy` sudah dijalankan
- [ ] `prisma db seed` sudah dijalankan (opsional)

---

## Troubleshooting

**Error: Cannot find module '@prisma/client'**
```
npx prisma generate
```

**Error: Database connection failed**
- Pastikan `DATABASE_URL` benar di Railway Variables
- Pastikan PostgreSQL service sudah aktif di Railway

**Error: 401 Unauthorized pada API**
- Pastikan cookie `access_token` tersimpan (login berhasil)
- Pastikan `NEXTAUTH_URL` sesuai dengan domain Railway

**Error: Build gagal di Railway**
- Periksa log build di Railway Dashboard
- Pastikan semua dependensi di `package.json` terinstal
