# Panduan Kontribusi Open Karawang

Terima kasih sudah tertarik berkontribusi di **Open Karawang**!

## Alur Kontribusi

1. **Fork** repositori [karawangdev/open-karawang](https://github.com/karawangdev/open-karawang) dan buat branch baru.
2. **Tambah / perbarui dataset** di folder `data/` sesuai kategori (`administrative/`, `industrial/`, `economy/`, `education/`, `civic/`, `tourism/`).
3. Jika menambah dataset baru yang perlu diakses via REST API, daftarkan path-nya di `functions/api/v1/[[route]].js`, tambahkan entri di `src/data/catalog.ts`, lalu validasi dengan `node scripts/validate.mjs`.
4. **Validasi** seluruh dataset sebelum commit:
   ```bash
   node scripts/validate.mjs
   ```
5. **Buat Pull Request** dengan menyertakan ringkasan perubahan dan **sumber data** yang digunakan.

## Kriteria Update, Revisi & Tambah Data

- **Sumber Terverifikasi:** Data harus berasal dari sumber resmi (BPS, Kemendagri, BIG/Ina-Geoportal, Pemkab/Dinas terkait) atau sumber publik yang dapat dipertanggungjawabkan.
- **Format Standar:** Gunakan JSON UTF-8 (`indent: 2`) atau GeoJSON dengan proyeksi `EPSG:4326`.
- **Konsisten dengan Skema:** Ikuti struktur field yang sudah ada (misal `district_code` mengacu ke `data/administrative/districts.json`, tidak ada duplikat `id`/`code`).
- **Lulus Validasi:** Wajib lulus `node scripts/validate.mjs` tanpa error.
- **Tanpa Data Pribadi:** Dilarang memasukkan data pribadi/sensitif (NIK, nomor HP pribadi, dll.).
