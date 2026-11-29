# AGENT.md — Instruksi untuk AI Coding Agent

Proyek: **KasirWeb** — Aplikasi kasir berbasis web (Point of Sale) mirip sistem Moka.
Tujuan file ini: Memberi arahan spesifik kepada agent AI soal gaya desain, standar kode, dan konvensi proyek agar output konsisten, modern, dan **bukan AI slop**.

---

## 1. Filosofi Desain: Modern, Tapi Bukan AI Slop

Antarmuka ini adalah **aplikasi kerja (tool)**, bukan landing page atau situs portofolio. Penggunanya adalah kasir, pemilik toko, dan manajer yang butuh kecepatan, kejelasan, dan efisiensi.

### ❌ Hindari (AI Slop / Indikasi Desain AI Generik)
- Gradient mesh, blur blobs, atau bentuk organik float-floating di latar belakang.
- Semua tombol berbentuk pil (pill-shaped) dengan radius 9999px.
- Bayangan lembut berlebihan (soft shadow) di setiap elemen.
- Warna pastel mencolok (mint, lavender, peach, baby blue) sebagai warna utama.
- Ilustrasi 3D generik, karakter isometrik, atau hiasan dekorasi tanpa fungsi.
- Typography yang terlalu indah tapi sulit dibaca di layar POS (display font, handwritten, dll.).
- Whitespace berlebihan yang membuat konten menyebar dan sulit di-scan oleh kasir.
- Hover state yang berlebihan (scale, glow, rotate) di aplikasi transaksi serius.
- Glassmorphism yang membuat teks sulit dibaca di bawah cahaya toko.

### ✅ Terapkan (Modern Professional UI)
- Warna netral dominan (abu-abu gelap, putih, abu-abu sedang) dengan aksen satu atau dua warna murni (biru laut, hijau toskan, oranye terracotta, atau merah muda terlembut tapi tidak pastel).
- Border radius modest: 4px–8px. Hindari seluruhnya jadi pil.
- Tipografi sistemis: font sans-serif bersih (Inter, system-ui, atau Segoe UI/Roboto), ukuran standar, tinggi baris nyaman, kontras tinggi.
- Hierarki visual yang jelas: judul transaksi besar, harga jadi elemen paling dominan di keranjang, tombol "Bayar" mudah ditemukan.
- Density tinggi: layar kasir harus padat informasi, tidak longgar seperti website perusahaan.
- Status dan feedback yang instan: toast, badge, outline warna untuk stok rendah, dll.
- Keyboard-first: setiap fitur utama bisa diakses tanpa mouse (tab, enter, esc, arrow, scan barcode).

---

## 1.5. Responsif UI untuk Semua Device (WAJIB)

Aplikasi harus tampil dan berfungsi dengan baik di semua ukuran layar yang umum digunakan di toko:

| Device | Breakpoint (Tailwind) | Konteks Penggunaan | Prioritas Desain |
|--------|----------------------|-------------------|------------------|
| Smartphone (pemilik/manajer memantau) | `sm` (640px+) | Cek laporan, transaksi, stok cepat | Navigasi mudah dengan jari, tombol besar, scroll vertikal |
| Tablet / iPad (POS terminal portable) | `md` (768px+) | Kasir di meja, resto kafe | Layout dua kolom (produk kiri, keranjang kanan), sentuh ramah |
| POS Terminal / Laptop (kasir utama) | `lg` (1024px+) | Transaksi cepat, banyak produk | Layout penuh, sidebar navigasi, keyboard-first, cetak struk |
| Desktop Besar / Monitor Admin | `xl` (1280px+) | Laporan, manajemen multi-cabang | Tabel lebar, grafik besar, banyak data sekaligus |

### Aturan Responsif yang Harus Diikuti

- **Gunakan breakpoint Tailwind secara konsisten:** `sm`, `md`, `lg`, `xl`, `2xl`. Jangan mengandalkan hanya satu breakpoint.
- **Sidebar navigasi:** Di `lg` ke atas, sidebar selalu terlihat (fixed). Di bawah `lg`, sidebar bersembunyi dan muncul sebagai drawer/overlay saat tombol menu diklik.
- **Layar POS (Keranjang + Produk):**
  - Di `md` ke atas: produk di kiri, keranjang di kanan, atau produk atas dan keranjang bawah dengan layar penuh.
  - Di bawah `md`: tumpuk secara vertikal (produk di atas, keranjang di bawah), tombol "Bayar" selalu menempel di bawah (sticky bottom).
- **Tombol aksi utama:** Di layar kecil, tombol "Bayar" harus lebar penuh (`w-full`) dan cukup besar untuk disentuh jari (minimal 44px tinggi).
- **Tabel laporan:** Di layar kecil, tabel harus bisa scroll horizontal (`overflow-x-auto`) atau diubah menjadi kartu per baris. Jangan memaksa tabel lebar penuh yang merusak layout.
- **Input dan formulir:** Di mobile, input harus lebar penuh (`w-full`), jangan buat dua input berdampingan jika sempit.
- **Gambar produk:** Di layar kecil, kurangi ukuran thumbnail agar banyak produk muat dalam satu layar tanpa scroll berlebihan.
- **Modal / Dialog:** Di mobile, modal harus menutupi hampir seluruh layar (`max-w-full`, `max-h-[90vh]`), tidak kecil di tengah layar.
- **Teks:** Ukuran font tidak boleh mengecil terlalu parah di mobile. Gunakan `text-sm` minimum untuk teks penting (harga, total, tombol).
- **Touch target:** Setiap elemen yang diklik/disentuh minimal 44×44 px. Hindari ikon kecil tanpa area sentuh yang cukup.
- **Jangan mengandalkan hover:** State hover tidak ada di layar sentuh. Pastikan semua fungsi bisa diakses dengan klik/tap, bukan hanya hover.
- **Uji visual di semua breakpoint:** Setiap komponen baru harus dicek di `sm`, `md`, `lg`, dan `xl` sebelum dianggap selesai.

### Contoh Kelas Tailwind Responsif (Pola yang Diperbolehkan)

```tsx
// Sidebar: tersembunyi di mobile, selalu tampil di desktop
<aside className="fixed inset-y-0 left-0 z-50 w-64 transform -translate-x-full transition-transform lg:relative lg:translate-x-0">
  {/* navigasi */}
</aside>

// Tombol Bayar: lebar penuh di mobile, ukuran normal di desktop
<button className="w-full lg:w-auto py-3 lg:py-2 bg-blue-600 text-white rounded-md">
  Bayar
</button>

// Grid produk: 1 kolom mobile, 2 kolom tablet, 4 kolom desktop
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
  {/* produk */}
</div>
```

---

## 2. Stack Teknologi yang Disetujui

| Layer | Teknologi | Catatan |
|-------|-----------|---------|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS | Gunakan Tailwind untuk styling, hindari CSS-in-JS kecuali diperlukan |
| State | Zustand | State global untuk keranjang, sesi kasir, outlet aktif |
| Data Fetching | TanStack Query (React Query) | Cache, synchronasi offline, mutation |
| Form | React Hook Form + Zod | Validasi input kasir |
| Icons | Lucide React | Ikon linier, monoline, tidak berwarna berlebihan |
| Animasi | Framer Motion (hanya untuk transisi halaman & toast) | Jangan berlebihan; hindari animasi masuk yang menunda kerja kasir |
| Print | Browser `window.print()` + CSS `@media print` | Struk termal dan PDF |
| Offline | Service Worker (next-pwa atau workbox) + IndexedDB (idb-keyval) | Transaksi offline tersimpan lokal |
| Real-time | WebSocket (Socket.io) atau SSE | KDS, notifikasi transaksi baru |
| Backend | Node.js + NestJS atau Go | REST API, JWT auth, PostgreSQL |
| Database | PostgreSQL + Redis | Transaksi ACID, cache sesi |

---

## 3. Struktur Folder (Contoh)

```
kasir-web/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Login, register, lupa sandi
│   ├── (dashboard)/        # Dashboard utama (perlindungan auth)
│   │   ├── pos/            # Modul kasir utama
│   │   ├── products/       # Manajemen produk
│   │   ├── customers/      # CRM pelanggan
│   │   ├── reports/        # Laporan penjualan
│   │   ├── settings/       # Pengaturan toko & user
│   │   └── layout.tsx      # Sidebar + topbar dashboard
│   ├── api/                # Route handler API (jika perlu)
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Landing / redirect
├── components/
│   ├── pos/                # Komponen khusus POS (keranjang, layar pembayaran, tombol produk)
│   ├── ui/                 # Komponen dasar (Button, Input, Card, Badge, Modal, Table)
│   ├── layout/             # Sidebar, Topbar, Breadcrumbs
│   └── charts/             # Grafik penjualan (Recharts atau Chart.js)
├── lib/
│   ├── api.ts              # Axios instance & interceptors
│   ├── store.ts            # Zustand stores
│   ├── utils.ts            # Fungsi bantu (formatRupiah, formatDate, dll.)
│   ├── validations.ts      # Skema Zod
│   └── offline.ts          # Logic sinkronisasi IndexedDB
├── types/                  # TypeScript interfaces
├── hooks/                  # Custom React hooks (usePos, useAuth, useOffline)
├── public/                 # Aset statis (logo, ikon, manifest)
└── styles/
    └── globals.css         # Tailwind directives + variabel CSS
```

---

## 4. Panduan Komponen UI

### Button
- Variasi: `primary` (aksi utama, mis. Bayar), `secondary`, `danger` (hapus/batalkan), `ghost` (aksi tambahan).
- Ukuran: `sm`, `md`, `lg`. Hindari ukuran yang terlalu besar.
- Radius: `rounded-md` (6px). Jangan `rounded-full`.
- Fokus: outline jelas saat navigasi keyboard.

### Input & Form
- Label selalu ada (tidak hanya placeholder).
- Error message di bawah input, warna merah atau oranye gelap, tidak terlalu mencolok.
- Untuk input nominal (uang tunai, diskon), gunakan `inputmode="numeric"` atau `type="number"`.
- Autofocus pada input pertama saat modal dibuka.

### Modal / Dialog
- Overlay gelap dengan opacity sekitar 40–50%.
- Konten di tengah, tidak terlalu lebar (max-width `md` atau `lg`).
- Tombol tutup (X) di pojok kanan atas + klik di luar untuk menutup + tombol Esc.
- Aksi utama di kanan, batal di kiri (konvensi web).

### Table (Laporan & Riwayat)
- Sticky header saat scroll.
- Baris berwarna selang-selang opsional (sangat ringan).
- Aksi baris (edit, hapus) sebagai ikon tanpa teks, dengan tooltip.
- Pagination atau infinite scroll; jangan muat ribuan baris sekaligus.

### Card
- Border halus (1px abu-abu terang), bayangan minimal atau tanpa bayangan.
- Padding internal standar (`p-4` atau `p-6`).
- Judul card di kiri, aksi di kanan jika ada.

### Badge / Status
- Stok rendah: background merah muda, teks merah gelap.
- Aktif: background hijau muda, teks hijau gelap.
- Pending: background oranye muda, teks oranye gelap.
- Hindari badge yang berdenyut atau animasi berlebihan.

---

## 5. Palet Warna (Referensi)

Gunakan variabel CSS di `globals.css`. Contoh:

```css
:root {
  --bg-body: #ffffff;
  --bg-surface: #f3f4f6;
  --bg-sidebar: #1f2937;
  --text-primary: #111827;
  --text-secondary: #6b7280;
  --text-muted: #9ca3af;
  --border: #e5e7eb;
  --accent-primary: #2563eb;   /* Biru aksi utama */
  --accent-success: #16a34a;   /* Hijau sukses / bayar */
  --accent-danger: #dc2626;    /* Merah hapus / batal */
  --accent-warning: #d97706;   /* Oranye peringatan */
  --accent-info: #0891b2;      /* Biru muda info */
}
```

Terapkan ke Tailwind melalui `extend.colors`. Hindari menggunakan kelas warna bawaan Tailmind secara acak tanpa konsistensi.

---

## 6. Typografi

- Gunakan font sistem atau **Inter** (via Google Fonts atau self-hosted).
- Ukuran dasar: `14px` (text-sm) untuk antarmuka padat, `16px` (text-base) untuk konten baca.
- Tinggi baris: `1.5` untuk paragraf, `1.25` untuk judul.
- Berat: `400` normal, `500` atau `600` untuk emphasis, `700` untuk judul utama.
- Hindari font italik berlebihan dan huruf kapital seluruhnya untuk paragraf panjang.

---

## 7. Alur Kerja Kasir (User Flow) — Prioritas Implementasi

Agent harus memprioritaskan implementasi alur ini agar aplikasi terasa seperti POS nyata:

1. **Login → Pilih Outlet → Buka Shift**
2. **POS Layar Utama**
   - Pencarian produk (input otofocus, scan barcode).
   - Daftar produk tombol cepat (quick buttons) di sisi kanan/kiri.
   - Keranjang di tengah/kanan: produk, qty, subtotal, tombol hapus.
   - Ringkasan: total, diskon, pajak, grand total.
   - Tombol "Bayar" besar dan jelas.
3. **Layar Pembayaran**
   - Pilih metode: Tunai, Kartu, E-Wallet, QRIS, Transfer, Split.
   - Input jumlah uang tunai → hitung kembalian otomatis.
   - Catatan transaksi opsional.
   - Cetak struk setelah sukses.
4. **Penutup Shift (Closing)**
   - Input jumlah uang fisik di dompet.
   - Sistem hitung selisih dengan tercatat.
   - Simpan laporan shift.
5. **Manajemen Produk**
   - Tambah/edit produk: nama, SKU, barcode, kategori, harga, stok, gambar.
   - Impor CSV.

---

## 8. Standar Kode & Konvensi

### TypeScript
- Selalu tulis tipe untuk props, respons API, dan state. Hindari `any`.
- Gunakan `interface` untuk objek data, `type` untuk union / primitif.
- Nama file komponen: PascalCase (`PosScreen.tsx`, `ProductForm.tsx`).
- Nama file utilitas dan hook: camelCase (`formatRupiah.ts`, `usePos.ts`).

### React
- Functional components + hooks saja. Hindari class components.
- Gunakan `"use client"` hanya di komponen yang butuh interaktivitas.
- Pastikan setiap input memiliki `id` yang terhubung dengan `<label htmlFor>`.
- Hindari `useEffect` untuk data fetching; gunakan TanStack Query.

### Tailwind
- Susun kelas secara logis: layout → flex/grid → spacing → typografi → warna → rounded → shadow.
- Gunakan `@apply` di CSS custom untuk pola yang berulang, jangan di dalam JSX berulang kali.
- Jangan buat kelas utilitas one-off yang sangat panjang tanpa alasan; ekstrak ke komponen jika reused.

### API
- Respons API selalu berbentuk envelope: `{ data, error, message, meta }`.
- Status HTTP yang tepat: 200, 201, 400, 401, 403, 404, 422, 500.
- Tangani error global dengan interceptor Axios (tampilkan toast jika gagal jaringan).

---

## 9. Offline Mode (Wajib Diimplementasikan)

- Aplikasi tetap bisa dibuka saat offline (Service Worker cache ASET statis).
- Transaksi POS saat offline disimpan ke IndexedDB dengan status `pending_sync`.
- Saat koneksi pulih, sinkronkan otomatis ke server di background.
- Tampilkan indikator visual kecil (badge "Offline" atau ikon awalan dengan tanda seru) di topbar saat tidak terkoneksi.
- Jangan biarkan kasir klik "Bayar" berulang kali saat offline; disable tombol atau beri peringatan.

---

## 10. Accessibility (a11y)

- Semua elemen interaktif bisa diakses melalui keyboard (Tab).
- Fokus indikator jelas (`focus-visible`).
- Kontras teks minimal WCAG AA (4.5:1 untuk teks normal).
- Alt text pada gambar produk.
- ARIA label pada ikon-only tombol (mis. hapus, tambah, cari).
- Hindari warna tunggal sebagai penguat informasi sole (sertakan ikon atau teks juga).

---

## 11. Testing

- Unit test untuk fungsi utilitas (formatRupiah, hitungKembalian, validasi diskon).
- Integration test untuk alur POS (tambah produk → ubah qty → bayar → cetak struk).
- Jangan sampai menunda pengembangan hanya untuk mencakup 100% cakupan; fokus pada alur transaksi utama.

---

## 12. Hal yang TIDAK Perlu Dibuat (Out of Scope untuk Agent)

- Aplikasi mobile native (React Native / Flutter). Ini adalah proyek web/PWA.
- Fitur pinjaman, dompet digital, atau pembayaran cryptocurrency.
- Pelaporan pajak otomatis ke DJP (hanya export data).
- Jual beli hardware POS sebagai produk fisik.
- Ilustrasi hiasan atau animasi dekorasi halaman login.

---

## 13. Checklist Sebelum Mengajukan Kode

- [ ] Tidak ada gradient mesh atau blur blob dekoratif.
- [ ] Tidak ada tombol berbentuk pil (`rounded-full`) di seluruh aplikasi.
- [ ] Semua input punya label yang terasosikan.
- [ ] Warna kontras memenuhi standar bacaan.
- [ ] Komponen POS bisa dioperasi hanya dengan keyboard.
- [ ] Tidak ada `console.log` tersisa di kode produksi.
- [ ] TypeScript tidak ada error (`npm run tsc --noEmit` atau `tsc`).
- [ ] Tailwind kelas tidak berkuluman tanpa konsistensi.
- [ ] Responsif di layar tablet (10 inci) dan desktop (24 inci).

---

*Jika ada ambigu dalam spesifikasi, tanyakan sebelum menggenerate kode besar-besaran. Prioritaskan fungsi kasir yang cepat dan bisa diandalkan di atas estetika hiasan.*
