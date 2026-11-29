# DESIGN SYSTEM — KasirWeb

**Versi:** 1.0  
**Tanggal:** November 2026  
**Referensi:** `agent.md` (Filosofi Desain: Modern, Bukan AI Slop)  

---

## 1. Prinsip Desain

| Prinsip | Penerapan |
|---------|-----------|
| **Fungsi dulu** | Setiap elemen punya tujuan operasional kasir, tidak sekadar hiasan |
| **Kecepatan** | Konten padat, klik minimum, navigasi keyboard-first |
| **Konsistensi** | Satu gaya tombol, input, dan spacing di seluruh aplikasi |
| **Aksesibilitas** | Kontras WCAG AA, fokus jelas, touch target 44px+ |
| **Responsif** | Mobile → Tablet → Desktop dengan breakpoint Tailwind (`sm`, `md`, `lg`, `xl`) |

---

## 2. Palet Warna

Definisi di `styles/globals.css` sebagai variabel CSS, diekspor ke Tailwind via `extend.colors`.

| Nama | Nilai Hex | Penggunaan |
|------|-----------|------------|
| `--bg-body` | `#ffffff` | Latar halaman utama |
| `--bg-surface` | `#f3f4f6` | Latar kartu, sidebar, zona sekunder |
| `--bg-sidebar` | `#1f2937` | Latar navigasi utama |
| `--text-primary` | `#111827` | Teks judul, label utama |
| `--text-secondary` | `#6b7280` | Teks keterangan, caption |
| `--text-muted` | `#9ca3af` | Placeholder, teks nonaktif |
| `--border` | `#e5e7eb` | Garis pemisah, input border |
| `--accent-primary` | `#2563eb` | Aksi utama (Bayar, Simpan, Tambah) |
| `--accent-success` | `#16a34a` | Sukses, stok aman, pembayaran lunas |
| `--accent-danger` | `#dc2626` | Hapus, batal, error, stok rendah |
| `--accent-warning` | `#d97706` | Peringatan, pending, stok menipis |
| `--accent-info` | `#0891b2` | Info, notifikasi neutral |

**Aturan:** Jangan menggunakan warna pastel sebagai warna utama. Semua aksi transaksi harus menggunakan `accent-primary` atau `accent-success` yang gelap dan kontras.

---

## 3. Tipografi

- **Font utama:** `Inter` (atau `system-ui`, `Segoe UI`, `Roboto` sebagai fallback)
- **Skala ukuran:**
  - `text-xs`: 12px (caption, label kecil)
  - `text-sm`: 14px (input, teks tabel, tombol)
  - `text-base`: 16px (paragraf, teks body)
  - `text-lg`: 18px (subtitle, judul section)
  - `text-xl`: 20px (judul halaman)
  - `text-2xl`: 24px (judul dashboard besar)
- **Tinggi baris:** `1.5` untuk paragraf, `1.25` untuk judul
- **Berat:** `400` normal, `500` emphasis, `600` semibold, `700` bold
- **Hindari:** Italik berlebihan, huruf kapital seluruhnya untuk paragraf panjang, font display/handwritten

---

## 4. Komponen UI Dasar

### 4.1 Button

Variasi: `primary`, `secondary`, `danger`, `ghost`, `outline`  
Ukuran: `sm`, `md`, `lg`  
Radius: `rounded-md` (6px) — **tidak `rounded-full`**

```
Contoh Tailwind:
<button className="btn btn-primary btn-md">
  Bayar Sekarang
</button>
```

- `primary`: bg-blue-600, text-white, hover:bg-blue-700
- `secondary`: bg-gray-200, text-gray-900, hover:bg-gray-300
- `danger`: bg-red-600, text-white, hover:bg-red-700
- `ghost`: bg-transparent, text-gray-600, hover:bg-gray-100
- `outline`: border border-gray-300, bg-transparent, text-gray-700

State:
- `disabled`: opacity-50, cursor-not-allowed
- `focus-visible`: ring-2 ring-blue-500 ring-offset-2

### 4.2 Input

- Label selalu ada (`<label>` dengan `htmlFor`)
- Border: `border border-gray-300 rounded-md`
- Fokus: `ring-2 ring-blue-500 border-blue-500`
- Error: `border-red-500`, teks error di bawah warna `text-red-600 text-sm`
- Ukuran padding: `py-2 px-3` (md), `py-1.5 px-2` (sm)
- Input angka: `inputmode="numeric"` atau `type="number"`
- Input teks: `text-sm`

### 4.3 Card

- Border: `border border-gray-200 rounded-lg`
- Bayangan: `shadow-sm` (opsional, ringan)
- Padding: `p-4` (default), `p-6` (card besar)
- Latar: `bg-white`

### 4.4 Badge / Status

| Status | Warna Background | Warna Teks | Penggunaan |
|--------|-----------------|------------|------------|
| Aktif | `bg-green-100` | `text-green-800` | Stok aman, user aktif |
| Pending | `bg-yellow-100` | `text-yellow-800` | Pembayaran menunggu |
| Peringatan | `bg-orange-100` | `text-orange-800` | Stok menipis |
| Danger | `bg-red-100` | `text-red-800` | Stok rendah, transaksi gagal |
| Info | `bg-blue-100` | `text-blue-800` | Informasi neutral |

Radius: `rounded-full` hanya untuk badge kecil (ukuran `text-xs`, `px-2 py-0.5`).

### 4.5 Modal / Dialog

- Overlay: `bg-black/40 fixed inset-0 z-50`
- Konten: `bg-white rounded-lg shadow-lg max-w-lg w-full max-h-[90vh] overflow-y-auto`
- Di mobile: `max-w-full`, hampir layar penuh
- Tombol tutup: ikon X di pojok kanan atas + klik di luar + tombol Esc
- Aksi utama di kanan, batal di kiri

### 4.6 Table

- Header: `bg-gray-50 text-gray-600 text-xs uppercase border-b border-gray-200`
- Baris: `border-b border-gray-100 hover:bg-gray-50`
- Sel: `p-3 text-sm text-gray-900`
- Sticky header: `position: sticky top-0 z-10`
- Mobile: `overflow-x-auto` di wrapper, jangan memaksa lebar penuh

### 4.7 Toast / Notifikasi

- Posisi: kanan bawah layar (`fixed bottom-4 right-4 z-50`)
- Durasi: 3–5 detik
- Variasi: `success`, `error`, `warning`, `info`
- Judul + pesan singkat, tombol tutup (X)

---

## 5. Layout Komponen

### 5.1 Sidebar (Navigasi Utama)

- Latar: `bg-gray-800` (gelap, profesional)
- Lebar: `w-64` di desktop (`lg:`), tersembunyi di mobile
- Item navigasi: `flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-gray-700 hover:text-white`
- Item aktif: `bg-gray-700 text-white border-l-4 border-blue-500`
- Ikon: Lucide React, ukuran `w-5 h-5`

### 5.2 Topbar

- Tinggi: `h-16` (64px)
- Latar: `bg-white border-b border-gray-200`
- Kiri: Logo toko + nama outlet
- Kanan: Profil user, notifikasi, pengaturan, logout

### 5.3 Halaman POS (Layar Kasir)

Struktur layar kasir (prioritas utama):

```
┌─────────────────────────────────────────────────────────┐
│ Topbar (Outlet, Waktu, User, Notifikasi)                │
├──────────┬──────────────────────────────┬───────────────┤
│ Sidebar  │      KERANJANG TRANSAKSI     │ TOMBOL PRODUK │
│ (Cepat)  │                              │ (Quick Buttons)│
│          │ Produk | Qty | Subtotal     │               │
│          │ --------------------------------------      │
│          │ Total: Rp 150.000            │               │
│          │ Diskon: Rp 0                 │               │
│          │ Grand Total: Rp 150.000      │               │
│          │                              │               │
│          │ [ TOMBOL BAYAR - BESAR ]     │               │
└──────────┴──────────────────────────────┴───────────────┘
```

**Responsif:**
- Desktop (`lg+`): 3 kolom (sidebar navigasi cepat, keranjang tengah, tombol produk kanan)
- Tablet (`md`): 2 kolom (produk kiri, keranjang kanan)
- Mobile (`<md`): Tumpuk vertikal, tombol Bayar `w-full` di bawah layar (`sticky bottom`)

---

## 6. Ikonography

- Library: **Lucide React**
- Gaya: Linier (stroke width 2), monoline, tidak diisi (no fill)
- Ukuran standar: `w-5 h-5` (20px), `w-4 h-4` (16px) untuk ukuran kecil
- Warna: `text-gray-600` default, `text-white` di atas bg gelap, `text-blue-600` untuk aksi aktif

Ikon yang sering digunakan:
- `ShoppingCart` — Keranjang
- `CreditCard` — Pembayaran kartu
- `Phone` — E-wallet / telepon
- `Barcode` — Scan barcode
- `Printer` — Cetak struk
- `Users` — Pelanggan
- `Box` — Produk / Inventori
- `TrendingUp` — Laporan penjualan
- `Clock` — Shift / riwayat
- `Settings` — Pengaturan
- `LogOut` — Keluar

---

## 7. Aturan Responsif (Tailwind Breakpoint)

| Breakpoint | Nilai | Digunakan untuk |
|------------|-------|-----------------|
| `sm` | 640px | Smartphone |
| `md` | 768px | Tablet / iPad |
| `lg` | 1024px | POS Terminal / Laptop |
| `xl` | 1280px | Desktop Admin |
| `2xl` | 1536px | Monitor besar |

**Pola kelas yang diperbolehkan:**
```tsx
// Grid produk: 1 kolom mobile, 2 tablet, 4 desktop
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

// Sidebar: tersembunyi mobile, tetap tampil desktop
<aside className="fixed inset-y-0 left-0 z-50 w-64 -translate-x-full transition-transform lg:relative lg:translate-x-0">

// Tombol Bayar: lebar penuh mobile, ukuran normal desktop
<button className="w-full lg:w-auto py-3 lg:py-2">

// Tabel: scroll horizontal di mobile
<div className="overflow-x-auto">
  <table>...</table>
</div>
```

**Aturan:**
- Tidak ada elemen yang rusak atau overflow di `sm`
- Touch target minimal `44px` × `44px`
- Jangan mengandalkan `hover` untuk fungsi penting (tidak ada di layar sentuh)
- Setiap komponen baru harus diuji di semua breakpoint sebelum dianggap selesai

---

## 8. File Referensi

- `styles/globals.css` — Variabel CSS + Tailwind directives
- `components/ui/button.tsx` — Komponen Button dasar
- `components/ui/input.tsx` — Komponen Input dasar
- `components/ui/modal.tsx` — Komponen Modal dasar
- `components/ui/table.tsx` — Komponen Tabel dasar
- `components/ui/badge.tsx` — Komponen Badge dasar
- `components/layout/sidebar.tsx` — Sidebar navigasi
- `components/layout/topbar.tsx` — Topbar aplikasi

---

*Design System ini harus diikuti oleh semua agent AI yang mengerjakan frontend. Tidak ada elemen dekoratif tanpa fungsi operasional.*
