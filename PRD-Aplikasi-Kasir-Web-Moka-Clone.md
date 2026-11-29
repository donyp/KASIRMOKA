# PRD (Product Requirements Document)
## Aplikasi Kasir Web (Point of Sale) – Klon Sistem Moka

**Nama Produk:** KasirWeb / Moka-Clone POS  
**Versi Dokumen:** 1.0  
**Tanggal:** November 2026  
**Status:** Draft (Ready for Review)  
**Product Owner:** Tim Produk  
**Stakeholders:** Tim Teknik, UX/UI, QA, Bisnis, Legal, Customer Support  

---

## 1. Ringkasan Eksekutif

Dokumen ini merupakan Product Requirements Document (PRD) untuk pengembangan aplikasi kasir berbasis web (cloud POS) yang fitur dan sistem-nya 100% mirip dengan **Moka** (moka.tech) — salah satu sistem POS terpopuler di Indonesia untuk UMKM, restoran, kafe, ritail, dan multi-cabang.

Aplikasi ini dirancang sebagai solusi **SaaS (Software as a Service)** dengan model **freemium**: terdapat tier gratis untuk pengusaha skala kecil, serta beberapa tier berbayar (Starter, Growth, Pro/Enterprise) yang menawarkan fitur lanjutan seperti multi-pembayaran, loyalty, multi-outlet, integrasi marketplace, dan API.

Tujuan utama PRD ini adalah menjadi referensi tunggal (single source of truth) bagi tim produk, teknik, desain, dan bisnis dalam membangun, meluncurkan, dan mengembangkan aplikasi kasir web ini.

---

## 2. Latar Belakang

Indonesia memiliki jutaan UMKM ritail dan F&B yang masih mencatat transaksi secara manual atau menggunakan aplikasi terpencil. Muka pasar POS cloud di Indonesia didominasi oleh beberapa pemain seperti Moka, Octabiz, Skoot, dan iPos.

Moka menawarkan pengalaman yang terpadu: dari kasir di meja, manajemen inventori, pelanggan, laporan keuangan, hingga integrasi pembayaran dan pemesanan online. Namun, biaya langganan Moka relatif tinggi bagi UMKM mikro, dan beberapa fitur cuma tersedia di paket mahal.

Dengan demikian, ada peluang untuk membangun aplikasi kasir web yang:
1. **Mirip 100% dengan Moka** dalam hal alur kerja (workflow), antarmuka, dan struktur fitur.
2. **Terdapat tier gratis** yang cukup kuat untuk UMKM mikro.
3. **Tier berbayar bersaing** dengan fitur premium namun harga terjangkau.
4. **Berbasis web** (PWA-responsive) sehingga bisa diakses dari laptop, tablet, dan POS terminal tanpa instalasi ribet.

---

## 3. Tujuan & Sasaran Produk

| No | Tujuan | Keterukuran (KPI) |
|----|--------|-------------------|
| 1 | Meluncurkan MVP POS web dengan fitur inti mirip Moka dalam 3–4 bulan | Launch tepat waktu, bug kritis < 5 |
| 2 | Mencapai 1.000 outlet aktif dalam 6 bulan pertama setelah launch | 1.000 outlet terdaftar & transaksi |
| 3 | Konversi pengguna gratis ke berbayar minimal 15% dalam tahun pertama | Conversion rate ≥ 15% |
| 4 | Uptime sistem ≥ 99,9% | SLA uptime |
| 5 | Waktu respons transaksi POS < 200 ms (online) | Performance |
| 6 | Dukungan mode offline dengan sinkronisasi otomatis saat online kembali | Offline-first capability |

---

## 4. Target Audience & User Persona

### 4.1 Segmen Pasar
- **UMKM Mikro:** Warung, toko kelontong, kedai kopi kecil, bengkel, toko obat.
- **Restoran & Kafe:** Warteg, kafe, resto kecil dengan meja dan kasir.
- **Ritail & Butik:** Toko pakaian, accessories, elektronik kecil.
- **Layanan & Kecantikan:** Salon, spa, barber, laundry.
- **Multi-Cabang:** Usaha dengan 2–50 cabang yang butuh pengelolaan terpusat.

### 4.2 Persona
| Persona | Kebutuhan Utama | Favorit Fitur |
|---------|-----------------|---------------|
| Pemilik UMKM | Lihat laporan penjualan harian, kontrol stok | Dashboard, Laporan, Manajemen Produk |
| Kasir | Transaksi cepat, cetak struk, banyak metode bayar | POS, Pembayaran, Struk |
| Pemilik Resto | Kelola meja, pesanan ke dapur, laporan per shift | Meja, KDS, Laporan Shift |
| Manajer Multi-Cabang | Lihat semua cabang dari satu akun, transfer stok | Multi-outlet, Laporan Konsolidasian |

---

## 5. Model Monetisasi & Tier Langganan

Aplikasi menggunakan model **freemium dengan langganan bulanan/tahunan (SaaS)**.

### Tier Gratis (Free Forever)
- Untuk 1 outlet, 1 user kasir.
- Maksimal 100 SKU produk.
- Transaksi tidak terbatas (hanya pembayaran tunai).
- Fitur POS dasar, laporan harian dasar, cetak struk PDF.
- Tidak ada integrasi pembayaran digital, tidak ada loyalty.

### Tier Starter (Berbayar)
- 1 outlet, hingga 3 user.
- Maksimal 1.000 SKU.
- Semua metode pembayaran (tunai, kartu, e-wallet, QRIS, transfer).
- Diskon & promosi dasar.
- Manajemen pelanggan dasar.
- Laporan harian & mingguan.
- Support email.

### Tier Growth (Berbayar)
- Hingga 5 outlet, hingga 10 user.
- Maksimal 10.000 SKU.
- Semua fitur Starter +
- Program loyalitas & member.
- Manajemen karyawan & role akses detail.
- Laporan bulanan, per kategori, per karyawan, per outlet.
- Integrasi e-commerce & marketplace (Tokopedia, Shopee, dll.).
- Integrasi akuntansi (Jurnal, Zahir, dll.).
- API terbatas.
- Support email + chat.

### Tier Pro / Enterprise (Berbayar)
- Outlet & user tidak terbatas (custom).
- SKU tidak terbatas.
- Semua fitur Growth +
- Kitchen Display System (KDS).
- Manajemen meja & pesanan resto (dine-in/takeaway/delivery).
- Integrasi delivery aggregator (GoFood, GrabFood, ShopeeFood).
- Cash drawer, printer thermal, barcode scanner support penuh.
- Offline mode dengan sinkronisasi otomatis.
- API penuh + webhook.
- Backup otomatis harian ke cloud.
- Support prioritas (telepon + chat + email).
- SLA custom, akun manager dedikat.
- White-label opsional.

---

## 6. Daftar Fitur Lengkap per Modul

### 6.1 Dashboard & Analitik (Semua Tier)
- Ringkasan pendapatan hari ini, kemarin, dan minggu ini.
- Jumlah transaksi dan rata-rata nilai transaksi (ATV).
- Produk terlaris (top-selling items).
- Grafik penjualan harian/mingguan/bulanan.
- Peringatan stok rendah (low stock alert).
- Aktivitas transaksi terbaru (real-time feed).

### 6.2 Point of Sale (POS) — Modul Inti
- Antarmuka kasir yang cepat (layar sentuh teman-teman).
- Pemilihan outlet dan shift kasir.
- Tambah produk melalui pencarian, scan barcode, atau klik tombol produk.
- Sesuaikan qty, catatan khusus (notes), dan opsi produk (size, warna, level pedas).
- Diskon otomatis atau manual (persen atau nominal).
- Pajak otomatis (PPN 11%, dapat dikonfigurasi).
- Pembayaran bersetengah (split payment): tunai + kartu, dll.
- Kembalian uang tunai otomatis.
- Cetak struk thermal atau PDF/email.
- Simpan transaksi sebagai draft (belum bayar) dan lanjutkan nanti.
- Pembatalan transaksi (void) dan retur (refund) dengan alasan.
- Riwayat transaksi dan detail pembayaran.

### 6.3 Manajemen Produk & Inventori
- Kategori produk (produk, jasa, paket/bundle).
- SKU, barcode, nama, deskripsi, gambar.
- Harga jual, harga pokok (COGS), margin otomatis.
- Stok per outlet dan stok terpusat.
- Alert stok minimum.
- Mutasi stok (masuk, keluar, opname, retur ke supplier).
- Variasi produk (size, warna, rasa, toppings).
- Produk dengan modifier (contoh: kopi dengan opsi susu, gula, shot).
- Impor/ekspor produk via CSV/Excel.

### 6.4 Manajemen Pelanggan (CRM) & Loyalitas
- Database pelanggan (nama, telepon, email, alamat, tanggal lahir).
- Riwayat pembelian per pelanggan.
- Poin loyalitas (setiap Rp X dapat poin Y).
- Tingkat member (Silver, Gold, Platinum).
- Diskon spesial member.
- SMS/WhatsApp notifikasi opsional.
- Pelanggan walk-in (tidak perlu daftar).

### 6.5 Manajemen Transaksi & Pembayaran
- Metode pembayaran: Tunai, Kartu Debit/Kredit (EDC), E-Wallet (GoPay, OVO, Dana, ShopeePay), QRIS, Transfer Bank, Voucher/Gift Card.
- Integrasi payment gateway (Midtrans, Xendit, Doku, dll.).
- Pembayaran angsuran/cicilan (opsional tier Pro).
- Bukti pembayaran digital.
- Rekap kas harian (closing shift) — kasir input jumlah uang tunai fisik, sistem hitung selisih.

### 6.6 Diskon, Promosi & Voucher
- Diskon produk tertentu atau kategori.
- Diskon seluruh transaksi (kupon).
- Promosi waktu terbatas (flash sale).
- Kode voucher/promo code.
- "Beli 1 Gratis 1" (BOGO) dan paket hemat.
- Historik penggunaan voucher.

### 6.7 Laporan & Keuangan
- Laporan penjualan harian, mingguan, bulanan, tahunan.
- Laporan per outlet, per kasir, per kategori produk.
- Laporan stok dan nilai inventori.
- Laporan pajak (PPN) untuk laporan SPT.
- Export ke PDF dan Excel/CSV.
- Filter tanggal yang fleksibel.
- Grafik visual (Chart.js/Recharts).

### 6.8 Manajemen Karyawan & Hak Akses
- Role-based access control (RBAC):
  - **Super Admin / Pemilik:** Akses penuh semua outlet dan pengaturan.
  - **Admin Cabang:** Kelola satu cabang, user, dan laporan.
  - **Kasir:** HasilPOS dan transaksi sendiri.
  - **Gudang/Inventory:** Kelola stok dan mutasi.
  - **Akuntan:** Akses read-only ke laporan keuangan.
- Absensi karyawan (opsional).
- Komisi penjualan per karyawan (opsional tier Pro).

### 6.9 Multi Outlet / Cabang
- Kelola banyak cabang dari satu akun pemilik.
- Transfer stok antar cabang.
- Laporan konsolidasian semua cabang.
- Atur harga berbeda per cabang.
- Role akses per cabang.

### 6.10 Integrasi Pihak Ketiga
- **Pembayaran:** Midtrans, Xendit, Doku, Stripe (internasional).
- **E-Commerce/Marketplace:** Tokopedia, Shopee, Lazada, Blibli (sinkronisasi order & stok).
- **Delivery:** GoFood, GrabFood, ShopeeFood, Foodpanda (integrasi order masuk ke POS).
- **Akuntansi:** Jurnal, Zahir, Accurate, Quickbooks (export).
- **WhatsApp Business API:** Notifikasi transaksi & promosi.
- **Email:** SendGrid / SMTP untuk struk & laporan.

### 6.11 Offline Mode & Sinkronisasi
- Aplikasi tetap bisa berfungsi saat internet terputus (cached via Service Worker / IndexedDB).
- Transaksi offline tersimpan lokal dan otomatis tersinkron saat online kembali.
- Penanganan konflik stok (last-write-wins atau peringatan).

### 6.12 Hardware Support
- Printer struk thermal (ESC/POS, USB/Bluetooth/Ethernet).
- Cash drawer (terbuka otomatis setelah pembayaran tunai).
- Barcode scanner (USB/Bluetooth).
- KDS (Kitchen Display System) untuk resto — layar dapur menerima pesanan secara real-time.
- Tablet/iPad sebagai terminal POS melalui browser.

### 6.13 Admin & Pengaturan Sistem
- Profil toko (nama, alamat, logo, telepon, NPWP).
- Pengaturan pajak dan mata uang (IDR default).
- Pengaturan nomor struk dan format.
- Backup dan restore data.
- Manajemen langganan & tagihan (invoice otomatis).
- Audit log (siapa, kapan, mengubah apa).
- Notifikasi sistem dalam aplikasi.

### 6.14 Mobile Companion App (Opsional / V2)
- Aplikasi iOS & Android untuk pemilik untuk memantau penjualan dari mana saja.
- Push notification stok rendah dan transaksi anomali.

---

## 7. Peran Pengguna & Hak Akses (RBAC Matrix)

| Fitur | Super Admin | Admin Cabang | Kasir | Gudang | Akuntan |
|-------|-------------|--------------|-------|--------|---------|
| Dashboard semua outlet | ✅ | ❌ (saya cabang) | ❌ | ❌ | ✅ (view) |
| POS / Kasir | ✅ | ✅ | ✅ | ❌ | ❌ |
| Kelola produk & stok | ✅ | ✅ | ❌ | ✅ | ❌ |
| Kelola pelanggan | ✅ | ✅ | ❌ | ❌ | ❌ |
| Laporan keuangan | ✅ | ✅ | ❌ | ❌ | ✅ |
| Kelola karyawan & role | ✅ | ✅ (cabang) | ❌ | ❌ | ❌ |
| Pengaturan sistem | ✅ | ❌ | ❌ | ❌ | ❌ |
| Integrasi pembayaran | ✅ | ✅ | ❌ | ❌ | ❌ |
| Export laporan | ✅ | ✅ | ❌ | ❌ | ✅ |

---

## 8. User Flow Utama

### Alur Transaksi Kasir (Happy Path)
1. Login → Pilih outlet → Pilih shift.
2. Buka modul POS.
3. Scan barcode atau cari produk → masukkan ke keranjang.
4. (Opsional) Pilih pelanggan → poin loyalitas otomatis terhitung.
5. (Opsional) Tambahkan diskon/voucher.
6. Pilih metode pembayaran → input nominal tunai → sistem hitung kembalian.
7. Klik "Bayar & Cetak Struk".
8. Struk dicetak (thermal) dan/atau dikirim via email/WhatsApp.
9. Transaksi tersimpan; stok berkurang otomatis.
10. Laporan harian diperbarui real-time.

### Alur Penutup Shift (Closing)
1. Kasir input jumlah uang tunai fisik di dompet kasir.
2. Sistem bandingkan dengan transaksi tunai tercatat → selisih (kelebihan/kekurangan).
3. Kasir submit closing → Admin verifikasi.

### Alur Penambahan Produk
1. Admin masuk ke Produk → Tambah Produk.
2. Isi nama, kategori, SKU, barcode, harga, stok awal, gambar.
3. Simpan → Produk muncul di POS dan laporan.

---

## 9. Kebutuhan Teknis (Tech Stack Direkomendasikan)

| Layer | Teknologi | Alasan |
|-------|-----------|--------|
| Frontend | Next.js (React) + TypeScript + Tailwind CSS | SSR/SSP, cepat, SEO, mudah dipelajari |
| State Management | Zustand / Redux Toolkit | Manajemen state POS yang kompleks |
| Form & Validasi | React Hook Form + Zod | Validasi input kasir |
| HTTP Client | Axios / TanStack Query (React Query) | Data fetching, caching, offline support |
| Real-time | WebSocket (Socket.io) / Server-Sent Events | KDS, notifikasi real-time, sinkron multi-cabang |
| Backend | Node.js + NestJS atau Go (Gin/Echo) | Skalabilitas, type safety |
| Database | PostgreSQL (relasial) + Redis (cache/session) | Transaksi ACID, cache cepat |
| File Storage | AWS S3 / MinIO / Cloudflare R2 | Gambar produk, struk, backup |
| Search | PostgreSQL Full-Text Search atau Elasticsearch | Pencarian produk cepat |
| Authentication | JWT + Refresh Token + OAuth2 (Google, Microsoft) | Keamanan login |
| Authorization | CASL atau custom RBAC middleware | Role-based access |
| API | REST + GraphQL (opsional) | Fleksibilitas frontend |
| CI/CD | GitHub Actions | Otomatisasi build & deploy |
| Hosting/Infra | AWS / GCP / Azure (region Asia-Southeast) | Dekep wilayah Indonesia |
| Monitoring | Sentry (error), LogRocket (session), Prometheus + Grafana (metric) | Observability |
| Payment | Midtrans / Xendit SDK | Pembayaran Indonesia |

**Keunggulan Web-first:**
- Tidak perlu instalasi di setiap kasir (cukup browser).
- Update otomatis saat versi baru dirilis.
- Bekerja di laptop, tablet, dan POS terminal Android/Windows.

---

## 10. Kebutuhan Non-Fungsional

| Aspek | Persyaratan |
|-------|-------------|
| Ketersediaan | ≥ 99,9% uptime per bulan |
| Waktu respons POS | < 200 ms (online), < 1 detik (offline sync) |
| Skalabilitas | Mendukung 10.000+ transaksi per hari per outlet |
| Keamanan | Enkripsi TLS 1.3, enkripsi data pada waktu istirahat (at-rest), OWASP Top 10 |
| Autentikasi | 2FA (Two-Factor Authentication) untuk admin |
| Kepatuhan Pajak | PPN 11%, format struk sesuai regulasi Direktorat Jenderal Pajak (Indonesia) |
| Kepatuhan Data | UU Perlindungan Data Pribadi (UU PDP) Indonesia |
| Backup | Backup otomatis harian, retensi 30 hari (gratis) / 90 hari (berbayar) |
| Dukungan Browser | Chrome, Edge, Firefox, Safari (versi 2 tahun terakhir) |
| Responsive | Layar 10" hingga 27" (POS terminal, tablet, desktop) |

---

## 11. Roadmap Pengembangan

### Fase 1: MVP (Bulan 1–3) — Tier Gratis + Starter
- Autentikasi & profil toko.
- Dashboard dasar.
- POS dasar (tunai, cetak struk PDF).
- Manajemen produk & stok (100 SKU gratis).
- Laporan harian dasar.
- Mode offline sederhana.
- Deploy ke produksi (beta terbatas).

### Fase 2: Pembayaran & Loyalitas (Bulan 4–5) — Tier Growth
- Integrasi Midtrans/Xendit (kartu, e-wallet, QRIS, transfer).
- Manajemen pelanggan & poin loyalitas.
- Diskon & voucher.
- Laporan bulanan & per kategori.
- Role-based access (karyawan).

### Fase 3: Multi-Cabang & Integrasi (Bulan 6–7) — Tier Pro
- Multi-outlet & transfer stok antar cabang.
- Integrasi marketplace & e-commerce.
- Integrasi akuntansi (export Jurnal/Zahir).
- API terbatas + webhook.
- Support chat.

### Fase 4: Fitur Resto & Enterprise (Bulan 8–9) — Tier Pro/Enterprise
- KDS (Kitchen Display System).
- Manajemen meja & pesanan resto (dine-in/takeaway).
- Integrasi delivery aggregator (GoFood, GrabFood).
- Printer thermal & cash drawer support penuh.
- Offline mode dengan sinkronisasi otomatis lengkap.
- Support prioritas & SLA.
- Mobile companion app (iOS/Android).

### Fase 5: Optimasi & AI (Bulan 10–12)
- Prediksi stok & penjualan dengan machine learning sederhana.
- Rekomendasi produk cross-sell di POS.
- Analitik advanced (cohort, LTV pelanggan).
- White-label untuk reseller.

---

## 12. Di Luar Cakupan (Out of Scope)

Berikut adalah hal yang **tidak** termasuk dalam versi awal (MVP hingga Fase 4):
- Jual beli hardware POS sebagai produk utama (bisa menjadi mitra atau opsi lanjutan).
- Fitur pinjaman, tabungan, atau dompet digital sendiri (butuh lisensi OJK / Bank Indonesia).
- Pembayaran cryptocurrency.
- Fitur perpajakan otomatis pelaporan SPT ke DJP (hanya export data).
- Aplikasi mobile untuk kasir (web PWA cukup untuk MVP).
- Fitur restoran fine-dining yang sangat kompleks (reservasi meja, floor plan visual) — tersedia di Fase 4 versi sederhana.

---

## 13. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|--------|--------|----------|
| Gangguan internet di outlet | Transaksi tidak bisa diproses | Mode offline kuat + SIM cadangan / hotspot |
| Kekurangan stok karena sinkron offline | Overselling | Validasi stok saat sinkron, notifikasi admin |
| Longgornya data pelanggan | Hukum UU PDP | Enkripsi, konsentrasi data di Indonesia, kebijakan privasi |
| Bug pada modul pembayaran | Kehilangan uang pelanggan/toko | Uji coba payment sandbox, audit keamanan, recon harian |
| Konkuren (Moka, dll.) menurunkan harga | Susah konversi ke berbayar | Fitur unik, harga terjangkau, support lokal Indonesia |
| Adopsi pengguna yang lama (berpindah dari manual) | Churn tinggi | Onboarding tutorial, migrasi data CSV, CS support |

---

## 14. Kriteria Keberhasilan / KPI Peluncuran

- **Akquisisi:** 500 outlet terdaftar dalam 3 bulan pertama.
- **Aktivasi:** 70% pengguna baru membuat setidaknya 1 transaksi dalam 7 hari setelah daftar.
- **Retensi:** 40% pengguna masih aktif transaksi minggu ke-4.
- **Monetisasi:** 15% pengguna gratis berupgrade ke berbayar dalam 6 bulan.
- **Teknis:** Uptime 99,9%, nol data loss pada transaksi, < 2% error rate pada pembayaran.
- **Puasan:** CSAT (Customer Satisfaction) ≥ 4,0/5,0.

---

## 15. Glosarium

| Istilah | Arti |
|---------|------|
| POS | Point of Sale — tempat transaksi jual beli terjadi |
| SKU | Stock Keeping Unit — kode unik setiap produk |
| ATV | Average Transaction Value — rata-rata nilai transaksi |
| KDS | Kitchen Display System — layar pesanan dapur |
| QRIS | Quick Response Code Indonesian Standard — standar pembayaran QR Indonesia |
| RBAC | Role-Based Access Control — hak akses berdasarkan peran |
| MVP | Minimum Viable Product — versi produk terkecil yang bisa diluncurkan |
| SaaS | Software as a Service — model langganan perangkat lunak |
| PWA | Progressive Web App — aplikasi web yang seperti aplikasi native |

---

## 16. Referensi & Inspirasi

Referensi utama untuk fitur dan alur kerja dalam dokumen ini adalah **Moka POS (moka.tech)** serta berbagai sistem POS cloud terkemuka di Indonesia dan internasional (Square, Lightspeed, Vend, iPos, Skoot, Octabiz).

Semua nama merek yang disebutkan adalah milik masing-masing pemegang merek dan digunakan hanya sebagai referensi fitur, bukan untuk menyalin merek atau aset visual.

---

*Akhir Dokumen PRD v1.0*

Disusun oleh: Tim Produk  
Direview oleh: Tim Teknik, UX/UI, Bisnis, Legal  
Disetujui oleh: [Pimpinan Perusahaan]