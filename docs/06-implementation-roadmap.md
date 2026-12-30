# Implementation Roadmap: Open Karawang

> Catatan: checkbox diperbarui sesuai kondisi repositori aktual. Teks miring menjelaskan penyimpangan implementasi dari rencana awal atau sisa pekerjaan.

## Fase 1: Fondasi Repositori & Skema Data (Minggu 1)
- [x] Inisialisasi struktur folder `data/`, `scripts/`, `api/`, dan `web/`. *(Portal web berada di `src/`, bukan `web/`.)*
- [x] Susun JSON Schema / Zod validator untuk data administrasi, kawasan industri, dan fasilitas publik. *(Validasi berjalan via `scripts/validate.mjs`, bukan Zod.)*
- [x] Siapkan GitHub Actions workflow untuk validasi otomatis setiap Pull Request ke folder `data/`. *(`.github/workflows/ci.yml` menjalankan `npm run validate` dan build pada setiap PR.)*
- [x] Buat `README.md` utama dengan panduan kontribusi data (`CONTRIBUTING.md`).

## Fase 2: Kurasi & Pembersihan Dataset Inti (Minggu 2-3)
- [x] Kumpulkan dan validasi data 30 Kecamatan dan 309 Desa/Kelurahan beserta kode pos.
- [ ] Simplifikasi file GeoJSON batas kecamatan dan desa agar ringan (< 2 MB). *(Sebagian: `karawang.geojson` 596 KB, tetapi `karawang-districts.geojson` 2,8 MB dan `karawang-villages.geojson` 7,4 MB — simplifikasi lanjutan belum dilakukan.)*
- [x] Susun direktori awal Kawasan Industri utama (KIIC, Suryacipta, KIM, KNIC) dan daftar perusahaan inti.
- [ ] Kumpulkan data awal fasilitas publik (RS, Puskesmas, titik rawan banjir Citarum/Cibeet, stasiun KRL/KAI). *(Sebagian: 26 RS, rekap fasilitas/tenaga kesehatan, dan catatan kejadian bencana 2025 sudah tersedia; titik rawan banjir GeoJSON dan data stasiun KRL/KAI belum.)*

## Fase 3: REST API & Edge Deployment (Minggu 4)
- [x] Inisialisasi proyek Cloudflare Workers + Hono + Cloudflare D1. *(Realisasi: Cloudflare Pages Functions di `functions/`, bukan Workers/Hono; D1 dipakai untuk tabel API key, sedangkan data dataset disajikan sebagai JSON statis via ASSETS.)*
- [ ] Buat skrip seeding otomatis dari `data/` ke D1. *(Tidak diterapkan — arsitektur memilih data statis via ASSETS; D1 hanya untuk autentikasi API key.)*
- [x] Implementasikan endpoint `/api/v1/districts`, `/villages`, `/industrial-estates`, `/companies`, dan `/facilities`. *(Endpoint aktual: `districts`, `villages`, `estates` (industrial-estates), `industrial-companies` (companies), `hospitals`/`health` (facilities), dan resource domain lainnya — total 32 endpoint di `functions/api/v1/[[route]].js`.)*
- [x] Aktifkan CORS publik dan edge caching.

## Fase 4: Portal Web & Visualisasi Peta (Minggu 5-6)
- [x] Bangun portal web menggunakan Astro + Tailwind CSS sesuai `05-design-guidelines.md`. *(Astro ya; styling memakai CSS kustom per komponen, bukan Tailwind.)*
- [x] Integrasikan peta interaktif (Leaflet / MapLibre) dengan toggle layer data.
- [x] Tambahkan halaman Katalog Dataset (unduh JSON/CSV/GeoJSON) dan API Playground sederhana.
- [ ] Rilis publik v1.0 dan publikasi ke komunitas KarawangDev. *(Portal live di https://open.karawangdev.com dengan deploy otomatis via Cloudflare Pages; tag rilis GitHub dan publikasi komunitas menunggu.)*
