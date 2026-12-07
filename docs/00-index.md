# Open Karawang (Karawang Open Data & Civic API)

**Tanggal Inisialisasi:** 3 Desember 2026
**Status:** Blueprint & Discovery (Pre-Development)
**Repositori:** https://github.com/karawangdev/open-karawang

---

## Ringkasan Eksekutif

**Open Karawang** (`open-karawang` / `karawang-api`) adalah repositori data terbuka terstruktur (JSON, CSV, GeoJSON, dan REST API) serta portal visualisasi publik untuk Kabupaten Karawang. Proyek ini mengubah data publik yang sebelumnya tersebar di berbagai dokumen PDF BPS, situs dinas, dan peta non-standar menjadi infrastruktur data yang siap pakai bagi developer, peneliti, mahasiswa, dan masyarakat umum.

---

## Daftar Dokumen Blueprint

| Dokumen | Deskripsi | Tautan |
| :--- | :--- | :--- |
| **01. PRD** | Visi produk, problem statement, scope MVP, dan functional requirements | [01-prd.md](file:///Users/mac/Developer/KarawangDev/open-karawang/docs/01-prd.md) |
| **02. User Personas** | Profil pengguna utama, pain points, dan user journey | [02-user-personas.md](file:///Users/mac/Developer/KarawangDev/open-karawang/docs/02-user-personas.md) |
| **03. System Architecture** | Arsitektur sistem, pilihan tech stack, dan alur data | [03-system-architecture.md](file:///Users/mac/Developer/KarawangDev/open-karawang/docs/03-system-architecture.md) |
| **04. Database & Data Schema** | Struktur dataset, skema relasional/JSON, dan kontrak API | [04-database-schema.md](file:///Users/mac/Developer/KarawangDev/open-karawang/docs/04-database-schema.md) |
| **05. Design Guidelines** | Sistem desain portal web, palet warna, tipografi, dan komponen UI | [05-design-guidelines.md](file:///Users/mac/Developer/KarawangDev/open-karawang/docs/05-design-guidelines.md) |
| **06. Implementation Roadmap** | Tahapan eksekusi bertahap dari inisiasi hingga rilis MVP | [06-implementation-roadmap.md](file:///Users/mac/Developer/KarawangDev/open-karawang/docs/06-implementation-roadmap.md) |

---

## Ringkasan Tech Stack & Target MVP

- **Data Layer & Pipeline:** Python / TypeScript scripts untuk konversi, validasi skema (JSON Schema / Zod), dan simplifikasi GeoJSON.
- **API & Edge Runtime:** Cloudflare Workers + Hono (atau Astro SSR / Static JSON endpoints) untuk latensi rendah dan biaya nol pada traffic publik.
- **Database:** Cloudflare D1 (SQLite) untuk data tabular terindeks + R2 / GitHub Raw untuk file GeoJSON dan CSV statis.
- **Portal Web & Visualisasi:** Astro + Tailwind CSS + Leaflet / MapLibre GL JS untuk peta interaktif.
- **Target MVP:** 30 Kecamatan & 309 Desa/Kelurahan (GeoJSON + Kode Pos), Direktori Kawasan Industri utama, dan Data Fasilitas Publik dasar (RS/Puskesmas, titik rawan banjir, stasiun KRL/KAI).
