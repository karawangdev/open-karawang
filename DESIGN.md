# DESIGN.md — Open Karawang

## Identity & Purpose
**Open Karawang** (`open-karawang`) adalah portal data terbuka dan dokumentasi Civic API untuk Kabupaten Karawang. Antarmuka harus terasa seperti **alat kerja teknis yang terpercaya dan hidup** — bukan landing page pemasaran generik.

## Personality & Mood
- **Editorial Civic Tech**: Tegas, terstruktur, padat informasi yang berguna, dan mudah dipindai.
- **Data-First**: Angka makro, tabel kecamatan, peta interaktif, dan JSON Explorer adalah bintang utama, bukan dekorasi kosong.

## Dials (antislop)
- **ENERGY:** 2 (Terkendali, fokus pada kejelasan data dan interaksi yang responsif)
- **RHYTHM:** 2 (Variasi antara kartu metrik makro, peta interaktif, tabel analitik 30 kecamatan, dan JSON Explorer)
- **MOTION:** 1 (Transisi mikro fungsional pada hover, tab, dan progress bar; tanpa animasi dekoratif berlebihan)

## Palette
- **Background:** `#050507` (near-black)
- **Surface:** `rgba(24, 24, 27, 0.65)` dengan border `rgba(255, 255, 255, 0.08)` (1px solid)
- **Text Primary:** `#F4F4F5` (Zinc 100)
- **Text Secondary:** `#A1A1AA` (Zinc 400)
- **Subtle:** `#71717A` (Zinc 500)
- **Primary Accent (Civic Emerald):** `#10B981` / terang `#34D399` — progres cakupan data, indikator positif, CTA utama
- **Secondary Accent (Industrial Blue):** `#2563EB` — marker kawasan industri, filter aktif
- **Alert / Disaster:** `#DC2626` — indikator kejadian bencana / banjir
- **Code Surface:** `#09090B` dengan teks `#E4E4E7`

## Typography
- **UI & Heading:** `Plus Jakarta Sans` / `Inter`
- **Data, Kode Wilayah, & JSON:** `JetBrains Mono` (tabular-nums untuk seluruh angka di tabel dan metrik)
