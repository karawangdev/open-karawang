<div align="center">

# Open Karawang

**Karawang Open Data & Civic API**

[![Status](https://img.shields.io/badge/Status-v1.0%20Alpha-059669?style=for-the-badge)](https://github.com/karawangdev/open-karawang)
[![License](https://img.shields.io/badge/License-MIT-2563EB?style=for-the-badge)](https://github.com/karawangdev/open-karawang)
[![Maintained by](https://img.shields.io/badge/Maintained%20by-KarawangDev-181717?style=for-the-badge&logo=github)](https://github.com/karawangdev)

Repositori data terbuka terstruktur (`JSON`, `CSV`, `GeoJSON`, dan `REST API`) serta portal visualisasi publik untuk Kabupaten Karawang.

[Dokumentasi Blueprint](./docs/00-index.md) · [Struktur Dataset](./docs/04-database-schema.md) · [Roadmap](./docs/06-implementation-roadmap.md)

</div>

---

## Mengapa Open Karawang?

Data publik Kabupaten Karawang (batas wilayah, kawasan industri, fasilitas kesehatan, titik rawan banjir, dan transportasi) selama ini tersebar di berbagai PDF BPS, situs dinas, dan peta non-standar. **Open Karawang** menyatukannya ke dalam satu repositori yang bersih, tervalidasi, dan siap pakai untuk developer, mahasiswa, maupun peneliti.

---

## Cakupan Dataset

| Kategori | Cakupan | Format | Status |
| :--- | :--- | :--- | :--- |
| **Administrasi** | 30 Kecamatan, 309 Desa/Kelurahan, Kode Pos | `JSON`, `GeoJSON` | Sampel Awal |
| **Kawasan Industri** | KIIC, Suryacipta, KIM, KNIC, & Perusahaan | `JSON`, `CSV` | Sampel Awal |
| **Fasilitas Publik** | RS, Puskesmas, Sekolah, Stasiun KRL/KAI | `JSON` | Terjadwal |
| **Kebencanaan** | Titik Rawan Banjir DAS Citarum & Cibeet | `GeoJSON` | Terjadwal |

---

## Quick Start (Lokal)

Clone repositori, validasi dataset, dan jalankan portal web lokal:

```bash
git clone https://github.com/karawangdev/open-karawang.git
cd open-karawang

# Validasi seluruh skema dataset
npm run validate

# Jalankan portal web lokal
npm run dev
```

Buka `http://localhost:4321/` di browser untuk melihat katalog dataset dan Data Explorer.

---

## Struktur Direktori

```text
open-karawang/
├── api/        # Slot endpoint (REST API ada di functions/api/v1)
├── data/       # Dataset terkurasi (JSON, CSV, GeoJSON)
├── docs/       # Blueprint arsitektur, PRD, skema, dan roadmap
├── functions/  # Cloudflare Pages Functions (REST API + middleware)
├── scripts/    # Skrip validasi skema & simplifikasi GeoJSON
└── src/        # Portal Astro (halaman, layout, katalog dataset)
```

---

## Dokumentasi Blueprint

| Dokumen | Deskripsi |
| :--- | :--- |
| [00-index.md](./docs/00-index.md) | Ringkasan eksekutif & daftar dokumen |
| [01-prd.md](./docs/01-prd.md) | Product Requirements Document |
| [02-user-personas.md](./docs/02-user-personas.md) | Persona & User Journey |
| [03-system-architecture.md](./docs/03-system-architecture.md) | Arsitektur sistem & Tech Stack |
| [04-database-schema.md](./docs/04-database-schema.md) | ERD, struktur dataset, & kontrak API |
| [05-design-guidelines.md](./docs/05-design-guidelines.md) | Panduan desain portal web |
| [06-implementation-roadmap.md](./docs/06-implementation-roadmap.md) | Roadmap implementasi bertahap |

---

<div align="center">

Dikelola oleh komunitas **[KarawangDev](https://github.com/karawangdev)**. Kontribusi data dan kode sangat terbuka melalui Pull Request.

</div>
