import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

export interface DatasetEntry {
  slug: string;
  cat: string;
  title: string;
  seoTitle: string;
  desc: string;
  api: string;
  raw: string;
  format: 'JSON' | 'GeoJSON';
  source: string;
  highlights: string[];
}

export const SITE_ORIGIN = 'https://open.karawangdev.com';

export const DATASETS: DatasetEntry[] = [
  {
    slug: 'districts',
    cat: 'Administrasi',
    title: '30 Kecamatan Karawang',
    seoTitle: 'Data 30 Kecamatan Kabupaten Karawang (JSON & REST API)',
    desc: 'Daftar lengkap 30 kecamatan di Kabupaten Karawang beserta kode wilayah BPS 6 digit, luas wilayah, koordinat, dan jumlah penduduk.',
    api: '/api/v1/districts',
    raw: '/data/administrative/districts.json',
    format: 'JSON',
    source: 'BPS & Kemendagri Kabupaten Karawang',
    highlights: ['Kode Kemendagri / BPS 6 digit', '30 kecamatan lengkap', 'Siap filter query ?q= via REST API'],
  },
  {
    slug: 'villages',
    cat: 'Administrasi',
    title: '309 Desa & Kelurahan',
    seoTitle: 'Daftar 309 Desa & Kelurahan Karawang + Kode Pos (JSON)',
    desc: 'Daftar lengkap 309 desa dan kelurahan di seluruh kecamatan Kabupaten Karawang lengkap dengan kode wilayah 10 digit dan kode pos.',
    api: '/api/v1/villages',
    raw: '/data/administrative/villages.json',
    format: 'JSON',
    source: 'Kemendagri & BPS Karawang',
    highlights: ['309 desa dan kelurahan', 'Kode pos 5 digit akurat', 'Dukungan filter ?district= per kecamatan'],
  },
  {
    slug: 'boundary',
    cat: 'Administrasi',
    title: 'Batas Wilayah Kabupaten Karawang (GeoJSON)',
    seoTitle: 'Peta Batas Wilayah Kabupaten Karawang (GeoJSON EPSG:4326)',
    desc: 'Poligon batas wilayah administratif Kabupaten Karawang dalam format GeoJSON standar EPSG:4326 untuk Leaflet, Mapbox, dan QGIS.',
    api: '/api/v1/boundary',
    raw: '/data/administrative/geojson/karawang.geojson',
    format: 'GeoJSON',
    source: 'BIG / Batas Administrasi Nasional',
    highlights: ['Koordinat WGS84 / EPSG:4326', 'Kompatibel Leaflet & MapLibre', 'Ringan untuk web map interaktif'],
  },
  {
    slug: 'districts-geojson',
    cat: 'Administrasi',
    title: 'Batas Wilayah 30 Kecamatan (GeoJSON)',
    seoTitle: 'GeoJSON Batas 30 Kecamatan Kabupaten Karawang Siap Peta',
    desc: 'Poligon batas wilayah administratif 30 kecamatan di Kabupaten Karawang (EPSG:4326) untuk pemetaan choropleth dan GIS.',
    api: '/api/v1/districts-geojson',
    raw: '/data/administrative/geojson/karawang-districts.geojson',
    format: 'GeoJSON',
    source: 'BIG & BPS Karawang',
    highlights: ['30 fitur poligon kecamatan', 'Standar RFC 7946 GeoJSON', 'Cocok untuk visualisasi sebaran data'],
  },
  {
    slug: 'villages-geojson',
    cat: 'Administrasi',
    title: 'Batas Wilayah 309 Desa & Kelurahan (GeoJSON)',
    seoTitle: 'GeoJSON Batas 309 Desa & Kelurahan Karawang (EPSG:4326)',
    desc: 'Poligon batas wilayah administratif 309 desa dan kelurahan di Kabupaten Karawang dalam format GeoJSON siap pakai.',
    api: '/api/v1/villages-geojson',
    raw: '/data/administrative/geojson/karawang-villages.geojson',
    format: 'GeoJSON',
    source: 'BIG & Pemkab Karawang',
    highlights: ['309 poligon level desa/kelurahan', 'Metadata kode & nama wilayah', 'Siap download langsung'],
  },
  {
    slug: 'estates',
    cat: 'Industri',
    title: 'Kawasan Industri Karawang',
    seoTitle: 'Daftar 12 Kawasan Industri Karawang: KIIC, Suryacipta, KIM (JSON)',
    desc: 'Data 12 kawasan industri utama di Kabupaten Karawang (KIIC, Suryacipta, KIM, KNIC, Indotaisei, dll) lengkap dengan koordinat dan luas lahan.',
    api: '/api/v1/estates',
    raw: '/data/industrial/estates.json',
    format: 'JSON',
    source: 'Open Karawang Industrial Registry',
    highlights: ['12 koridor & kawasan industri', 'Koordinat latitude & longitude', 'Referensi ekosistem manufaktur Karawang'],
  },
  {
    slug: 'stats',
    cat: 'Ekonomi',
    title: 'Statistik Kunci BPS',
    seoTitle: 'Statistik Makro Ekonomi, PDRB & Demografi Karawang (JSON)',
    desc: 'Ringkasan indikator makro ekonomi, PDRB, jumlah penduduk, dan ketenagakerjaan Kabupaten Karawang tahun 2025/2026.',
    api: '/api/v1/stats',
    raw: '/data/economy/key-statistics.json',
    format: 'JSON',
    source: 'BPS Kabupaten Karawang Dalam Angka',
    highlights: ['Data penduduk & PDRB terstruktur', 'Ringkas & mudah di-consume frontend', 'Update berkala'],
  },
  {
    slug: 'trade',
    cat: 'Ekonomi',
    title: 'Fasilitas Perdagangan 2025',
    seoTitle: 'Data Pasar & Fasilitas Perdagangan Karawang 2025 (JSON)',
    desc: 'Rekapitulasi pasar tradisional, pusat perbelanjaan, dan fasilitas perdagangan di Kabupaten Karawang tahun 2025.',
    api: '/api/v1/trade',
    raw: '/data/economy/trade-facilities-2025.json',
    format: 'JSON',
    source: 'BPS & Dinas Perindag Karawang',
    highlights: ['Data perdagangan per wilayah', 'Format JSON bersih', 'Gratis via REST API'],
  },
  {
    slug: 'schools',
    cat: 'Pendidikan',
    title: 'Sekolah & Pendidikan 2025',
    seoTitle: 'Data Jumlah Sekolah SD, SMP, SMA/SMK Karawang 2025 (JSON)',
    desc: 'Rekapitulasi jumlah sekolah SD, SMP, SMA, dan SMK negeri/swasta per kecamatan di Kabupaten Karawang tahun 2025.',
    api: '/api/v1/schools',
    raw: '/data/education/schools-2025.json',
    format: 'JSON',
    source: 'BPS & Kemendikbudristek',
    highlights: ['Rekap per jenjang & kecamatan', 'Cocok untuk riset pendidikan', 'Mendukung filter ?q='],
  },
  {
    slug: 'schools-directory',
    cat: 'Pendidikan',
    title: 'Direktori Sekolah SIMDIK Karawang',
    seoTitle: 'Direktori 475 Sekolah Karawang Lengkap NPSN & Alamat (JSON)',
    desc: 'Direktori 475 sekolah (TK, SD, SMP, PKBM) di Kabupaten Karawang lengkap dengan NPSN, alamat, dan titik koordinat lokasi.',
    api: '/api/v1/schools-directory',
    raw: '/data/education/schools-directory.json',
    format: 'JSON',
    source: 'SIMDIK / Disdikpora Karawang',
    highlights: ['475 sekolah terdata', 'Dilengkapi NPSN & koordinat', 'Siap untuk peta fasilitas publik'],
  },
  {
    slug: 'dapodik-progres',
    cat: 'Pendidikan',
    title: 'Progres Dapodik Kabupaten Karawang',
    seoTitle: 'Data Progres Sinkronisasi Dapodik per Kecamatan Karawang (JSON)',
    desc: 'Rekapitulasi progres sinkronisasi Dapodik per kecamatan di Kabupaten Karawang untuk monitoring data pendidikan daerah.',
    api: '/api/v1/dapodik-progres',
    raw: '/data/education/dapodik-progres.json',
    format: 'JSON',
    source: 'Dapodikdasmen Karawang',
    highlights: ['Data sinkronisasi per kecamatan', 'Format array JSON rapi', 'Akses CORS aktif'],
  },
  {
    slug: 'health',
    cat: 'Kesehatan',
    title: 'Fasilitas Kesehatan 2025',
    seoTitle: 'Data Puskesmas, Klinik & Fasilitas Kesehatan Karawang 2025 (JSON)',
    desc: 'Rekapitulasi fasilitas kesehatan (rumah sakit, puskesmas, klinik) dan tenaga kesehatan di Kabupaten Karawang tahun 2025.',
    api: '/api/v1/health',
    raw: '/data/civic/health-summary-2025.json',
    format: 'JSON',
    source: 'BPS & Dinas Kesehatan Karawang',
    highlights: ['Cakupan seluruh kecamatan', 'Data fasilitas & nakes', 'Mendukung filter query'],
  },
  {
    slug: 'hospitals',
    cat: 'Kesehatan',
    title: 'Daftar Rumah Sakit Karawang',
    seoTitle: 'Daftar 26 Rumah Sakit di Kabupaten Karawang & Alamat (JSON)',
    desc: 'Direktori 26 rumah sakit di Kabupaten Karawang lengkap dengan alamat dan informasi layanan kesehatan daerah.',
    api: '/api/v1/hospitals',
    raw: '/data/civic/hospitals.json',
    format: 'JSON',
    source: 'Dinas Kesehatan & Kemenkes RI',
    highlights: ['26 rumah sakit Karawang', 'Alamat lengkap siap pencarian', 'Format JSON terstruktur'],
  },
  {
    slug: 'disasters',
    cat: 'Kebencanaan',
    title: 'Kejadian Bencana Karawang 2025',
    seoTitle: 'Data Kejadian Bencana Banjir & Longsor Karawang 2025 (JSON)',
    desc: 'Catatan kejadian bencana alam seperti banjir, angin kencang, dan longsor per kecamatan di Kabupaten Karawang tahun 2025.',
    api: '/api/v1/disasters',
    raw: '/data/civic/disasters-2025.json',
    format: 'JSON',
    source: 'BPBD & BPS Karawang',
    highlights: ['Histori bencana per kecamatan', 'Mendukung aplikasi mitigasi & GIS', 'Bebas akses MIT'],
  },
  {
    slug: 'ikk',
    cat: 'Pemerintahan',
    title: 'Indikator Kinerja Kunci (LPPD 2023)',
    seoTitle: '81 Indikator Kinerja Kunci LPPD Pemkab Karawang (JSON)',
    desc: 'Dataset 81 Indikator Kinerja Kunci (IKK) hasil penyelenggaraan pemerintahan daerah Kabupaten Karawang (LPPD 2023).',
    api: '/api/v1/ikk',
    raw: '/data/civic/lppd-ikk-2023.json',
    format: 'JSON',
    source: 'LPPD Kabupaten Karawang',
    highlights: ['81 indikator kinerja resmi', 'Cocok untuk riset tata kelola', 'Filter mudah via ?q='],
  },
  {
    slug: 'roads-condition',
    cat: 'Infrastruktur',
    title: 'Kondisi Jalan Kabupaten Karawang',
    seoTitle: 'Data 90 Kondisi Jalan Kabupaten Karawang (JSON & API)',
    desc: 'Dataset 90 ruas dan kondisi jalan kabupaten di seluruh wilayah Kabupaten Karawang untuk analisis infrastruktur publik.',
    api: '/api/v1/roads-condition',
    raw: '/data/civic/roads-condition.json',
    format: 'JSON',
    source: 'Dinas PUPR Kabupaten Karawang',
    highlights: ['90 data kondisi ruas jalan', 'Klasifikasi status jalan', 'Siap riset & dashboard'],
  },
  {
    slug: 'bridges',
    cat: 'Infrastruktur',
    title: 'Database Jembatan per Kecamatan',
    seoTitle: 'Database 541 Jembatan di Kabupaten Karawang (JSON & REST API)',
    desc: 'Rekapitulasi 541 data jembatan di seluruh kecamatan Kabupaten Karawang beserta informasi infrastruktur per wilayah.',
    api: '/api/v1/bridges',
    raw: '/data/civic/bridges.json',
    format: 'JSON',
    source: 'Dinas PUPR Kabupaten Karawang',
    highlights: ['541 jembatan terdata', 'Terpetakan per kecamatan', 'Query filter ?district='],
  },
  {
    slug: 'markets',
    cat: 'Ekonomi',
    title: 'Pasar Pemda Karawang',
    seoTitle: 'Daftar 8 Pasar Pemerintah Daerah Kabupaten Karawang (JSON)',
    desc: 'Data 8 pasar resmi milik Pemerintah Daerah Kabupaten Karawang beserta lokasi kecamatan.',
    api: '/api/v1/markets',
    raw: '/data/economy/markets-pemda.json',
    format: 'JSON',
    source: 'Dinas Perindag Karawang',
    highlights: ['8 pasar utama Pemda', 'Data bersih siap konsumsi', 'Mendukung filter query'],
  },
  {
    slug: 'umkm',
    cat: 'Ekonomi',
    title: 'Pelaku UMKM per Kecamatan',
    seoTitle: 'Data Jumlah Pelaku UMKM per Kecamatan di Karawang (JSON)',
    desc: 'Rekapitulasi jumlah pelaku Usaha Mikro, Kecil, dan Menengah (UMKM) per kecamatan di Kabupaten Karawang.',
    api: '/api/v1/umkm',
    raw: '/data/economy/umkm-by-district.json',
    format: 'JSON',
    source: 'Dinas Koperasi & UKM Karawang',
    highlights: ['Distribusi UMKM per kecamatan', 'Ideal untuk peta ekonomi lokal', 'Open-source lisensi MIT'],
  },
  {
    slug: 'cooperatives',
    cat: 'Ekonomi',
    title: 'Koperasi Unit Desa 2022',
    seoTitle: 'Data Koperasi Unit Desa (KUD) Kabupaten Karawang (JSON)',
    desc: 'Data jumlah dan sebaran koperasi unit desa per kecamatan di Kabupaten Karawang tahun 2022.',
    api: '/api/v1/cooperatives',
    raw: '/data/economy/cooperatives-2022.json',
    format: 'JSON',
    source: 'Dinas Koperasi & BPS Karawang',
    highlights: ['Sebaran per kecamatan', 'Format JSON ringkas', 'Terintegrasi endpoint /api/v1'],
  },
  {
    slug: 'cultural-facilities',
    cat: 'Pariwisata',
    title: 'Sarana Seni & Budaya Karawang',
    seoTitle: 'Data Sarana Seni & Budaya Kabupaten Karawang (JSON)',
    desc: 'Rekapitulasi sarana penyelenggaraan seni, sanggar, dan budaya di Kabupaten Karawang.',
    api: '/api/v1/cultural-facilities',
    raw: '/data/tourism/cultural-facilities.json',
    format: 'JSON',
    source: 'Disparbud Kabupaten Karawang',
    highlights: ['Data sarana seni & budaya', 'Siap riset kebudayaan lokal', 'Akses REST API langsung'],
  },
  {
    slug: 'tourism',
    cat: 'Pariwisata',
    title: 'Destinasi Wisata Karawang',
    seoTitle: 'Daftar Destinasi Wisata Alam, Sejarah & Budaya Karawang (JSON)',
    desc: 'Katalog destinasi wisata alam, sejarah, religi, dan budaya di Kabupaten Karawang (Pantai Tanjung Baru, Candi Jiwa, dll).',
    api: '/api/v1/tourism',
    raw: '/data/tourism/attractions.json',
    format: 'JSON',
    source: 'Disparbud & Open Karawang',
    highlights: ['Objek wisata populer Karawang', 'Siap dipakai aplikasi travel/peta', 'Endpoint JSON bebas CORS'],
  },
  {
    slug: 'investment-jobs',
    cat: 'Ekonomi',
    title: 'Penyerapan Tenaga Kerja PMA & PMDN',
    seoTitle: 'Data Tenaga Kerja Investasi PMA & PMDN Karawang 2024 (JSON & API)',
    desc: 'Jumlah penyerapan tenaga kerja pada penanaman modal asing (PMA) dan penanaman modal dalam negeri (PMDN) di Kabupaten Karawang tahun 2024, bersumber dari DPMPTSP.',
    api: '/api/v1/investment-jobs',
    raw: '/data/economy/investment-jobs.json',
    format: 'JSON',
    source: 'Open Data Karawang (DPMPTSP Kabupaten Karawang)',
    highlights: ['PMA & PMDN penanaman modal', 'Penyerapan tenaga kerja per jenis investasi', 'Data tahun 2024 dengan filter & CSV'],
  },
  {
    slug: 'sd-negeri',
    cat: 'Pendidikan',
    title: 'Jumlah SD Negeri per Kecamatan',
    seoTitle: 'Data Jumlah Sekolah Dasar (SD) Negeri per Kecamatan Karawang (JSON)',
    desc: 'Rekapitulasi jumlah sekolah dasar negeri di setiap kecamatan Kabupaten Karawang tahun 2024, dilengkapi kode wilayah BPS dan Kemendagri.',
    api: '/api/v1/sd-negeri',
    raw: '/data/education/sd-negeri-by-district.json',
    format: 'JSON',
    source: 'Open Data Karawang',
    highlights: ['30 kecamatan lengkap', 'Kode wilayah BPS & Kemendagri', 'Filter ?district= dan format CSV'],
  },
  {
    slug: 'rsud-outpatient',
    cat: 'Kesehatan',
    title: 'Kunjungan Rawat Jalan RSUD Karawang',
    seoTitle: 'Data Kunjungan Pasien Rawat Jalan RSUD Karawang per Poliklinik (JSON)',
    desc: 'Jumlah kunjungan pasien rawat jalan RSUD Kabupaten Karawang berdasarkan jenis poliklinik seperti penyakit dalam dan anak, tahun 2024.',
    api: '/api/v1/rsud-outpatient',
    raw: '/data/civic/rsud-outpatient-visits.json',
    format: 'JSON',
    source: 'Open Data Karawang',
    highlights: ['25 jenis poliklinik', 'Jumlah kunjungan pasien tahun 2024', 'Endpoint JSON, CSV, dan filter ?q='],
  },
  {
    slug: 'sanitation',
    cat: 'Perumahan & Lingkungan',
    title: 'Instalasi Sanitasi per Kecamatan',
    seoTitle: 'Data Instalasi Sanitasi per Kecamatan di Kabupaten Karawang (JSON)',
    desc: 'Jumlah instalasi sanitasi di seluruh kecamatan Kabupaten Karawang tahun 2024 untuk analisis akses sanitasi dasar dan permukiman sehat.',
    api: '/api/v1/sanitation',
    raw: '/data/civic/sanitation-by-district.json',
    format: 'JSON',
    source: 'Open Data Karawang',
    highlights: ['30 kecamatan lengkap', 'Jumlah instalasi sanitasi (unit)', 'Cocok untuk riset kesehatan lingkungan'],
  },
  {
    slug: 'housing-quality',
    cat: 'Perumahan & Lingkungan',
    title: 'Kualitas Rumah & Rumah Layak Huni',
    seoTitle: 'Data Kualitas Perumahan & Rumah Layak Huni per Kecamatan Karawang (JSON)',
    desc: 'Rekapitulasi kondisi rumah, termasuk rumah layak huni, per kecamatan di Kabupaten Karawang tahun 2024 sebagai dasar data perumahan dan permukiman.',
    api: '/api/v1/housing-quality',
    raw: '/data/civic/housing-quality.json',
    format: 'JSON',
    source: 'Open Data Karawang',
    highlights: ['90 baris data kondisi rumah', 'Per kecamatan & jenis kondisi', 'Filter wilayah dan unduhan CSV'],
  },
  {
    slug: 'waste-management',
    cat: 'Perumahan & Lingkungan',
    title: 'Pengelolaan Sampah per Kecamatan',
    seoTitle: 'Data Volume & Pengelolaan Sampah per Kecamatan Karawang (JSON & API)',
    desc: 'Rekapitulasi pengelolaan sampah di setiap kecamatan Kabupaten Karawang, meliputi volume sampah dan kategori pengelolaan lainnya, tahun 2024.',
    api: '/api/v1/waste-management',
    raw: '/data/civic/waste-management.json',
    format: 'JSON',
    source: 'Open Data Karawang',
    highlights: ['180 baris rekap pengelolaan sampah', 'Volume sampah per kecamatan (ton/bulan)', 'Siap untuk dashboard lingkungan hidup'],
  },
  {
    slug: 'market-traders',
    cat: 'Ekonomi',
    title: 'Pedagang Kios & PKL di Pasar Pemda',
    seoTitle: 'Data Pedagang Kios dan PKL Pasar Pemerintah Daerah Karawang (JSON)',
    desc: 'Jumlah pedagang kios dan pedagang kaki lima (PKL) di pasar-pasar pemerintah daerah Kabupaten Karawang tahun 2024, dirinci per nama pasar.',
    api: '/api/v1/market-traders',
    raw: '/data/economy/market-traders.json',
    format: 'JSON',
    source: 'Open Data Karawang',
    highlights: ['63 baris data pedagang pasar', 'Kios & PKL per nama pasar', 'Lengkapi data pasar pemda Karawang'],
  },
  {
    slug: 'umkm-by-type',
    cat: 'Ekonomi',
    title: 'UMKM per Kecamatan Berdasarkan Jenis Usaha',
    seoTitle: 'Data Jumlah UMKM per Kecamatan & Jenis Usaha di Karawang (JSON)',
    desc: 'Rekapitulasi jumlah pelaku Usaha Mikro, Kecil, dan Menengah (UMKM) per kecamatan di Kabupaten Karawang yang dirinci berdasarkan jenis usaha tahun 2024.',
    api: '/api/v1/umkm-by-type',
    raw: '/data/economy/umkm-by-type.json',
    format: 'JSON',
    source: 'Open Data Karawang',
    highlights: ['120 baris data UMKM per jenis', 'Sebaran di seluruh kecamatan', 'Filter ?district= dan format CSV'],
  },
  {
    slug: 'jamsostek',
    cat: 'Ekonomi',
    title: 'Kepesertaan Jamsostek Pekerja',
    seoTitle: 'Data Kepesertaan Jamsostek (BPJS Ketenagakerjaan) Pekerja Karawang (JSON)',
    desc: 'Rekapitulasi kepesertaan jaminan sosial ketenagakerjaan (Jamsostek/BPJS Ketenagakerjaan) pekerja di Kabupaten Karawang tahun 2024.',
    api: '/api/v1/jamsostek',
    raw: '/data/economy/jamsostek-workers.json',
    format: 'JSON',
    source: 'Open Data Karawang',
    highlights: ['Rekap kepesertaan pekerja', 'Jumlah peserta (orang) tahun 2024', 'REST API dengan CORS & filter'],
  },
  {
    slug: 'industrial-companies',
    cat: 'Industri',
    title: 'Perusahaan Menurut Klasifikasi Industri',
    seoTitle: 'Data Jumlah Perusahaan per Klasifikasi Industri di Karawang (JSON)',
    desc: 'Jumlah perusahaan di Kabupaten Karawang yang dikelompokkan berdasarkan klasifikasi jenis industri, seperti industri pakaian jadi dan barang dari kayu, tahun 2024.',
    api: '/api/v1/industrial-companies',
    raw: '/data/industrial/companies-by-classification.json',
    format: 'JSON',
    source: 'Open Data Karawang',
    highlights: ['177 baris klasifikasi industri', 'Jumlah perusahaan per kategori', 'Lengkapi ekosistem data industri Karawang'],
  },
];

export interface DatasetInspection {
  recordCount: number;
  columns: string[];
  sampleRows: Record<string, unknown>[];
  fileSizeKb: number;
}

export function inspectDatasetFile(rawPath: string): DatasetInspection {
  const rel = rawPath.replace(/^\//, '');
  const abs = resolve(process.cwd(), rel);
  if (!existsSync(abs)) {
    return { recordCount: 0, columns: [], sampleRows: [], fileSizeKb: 0 };
  }

  try {
    const rawStr = readFileSync(abs, 'utf8');
    const fileSizeKb = Math.max(1, Math.round(Buffer.byteLength(rawStr, 'utf8') / 1024));
    const parsed = JSON.parse(rawStr);

    if (Array.isArray(parsed)) {
      const sampleRows = parsed.slice(0, 6).map((item) =>
        typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : { value: item }
      );
      const columns = Array.from(
        new Set(sampleRows.flatMap((row) => Object.keys(row)))
      ).slice(0, 6);
      return { recordCount: parsed.length, columns, sampleRows, fileSizeKb };
    }

    if (parsed && typeof parsed === 'object' && Array.isArray(parsed.features)) {
      const features = parsed.features as Array<{ properties?: Record<string, unknown>; geometry?: { type?: string } }>;
      const sampleRows = features.slice(0, 6).map((f) => ({
        ...(f.properties || {}),
        geometry_type: f.geometry?.type || 'Geometry',
      }));
      const columns = Array.from(
        new Set(sampleRows.flatMap((row) => Object.keys(row)))
      ).slice(0, 6);
      return { recordCount: features.length, columns, sampleRows, fileSizeKb };
    }

    if (parsed && typeof parsed === 'object') {
      // Dataset berbungkus: { source, count, data/schools/indicators: [...] }
      const collectionEntry = Object.entries(parsed).find(([, value]) => Array.isArray(value));
      if (collectionEntry) {
        const items = collectionEntry[1] as unknown[];
        const sampleRows = items.slice(0, 6).map((item) =>
          typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : { value: item }
        );
        const columns = Array.from(
          new Set(sampleRows.flatMap((row) => Object.keys(row)))
        ).slice(0, 6);
        return { recordCount: items.length, columns, sampleRows, fileSizeKb };
      }

      const entries = Object.entries(parsed).slice(0, 6);
      const sampleRows = entries.map(([key, value]) => ({
        key,
        value: typeof value === 'object' ? JSON.stringify(value).slice(0, 120) : value,
      }));
      return {
        recordCount: Object.keys(parsed).length,
        columns: ['key', 'value'],
        sampleRows,
        fileSizeKb,
      };
    }
  } catch {
    // ignore malformed preview
  }

  return { recordCount: 0, columns: [], sampleRows: [], fileSizeKb: 0 };
}

/** Jumlah entri aktual per dataset, dihitung sekali saat build. */
export const DATASET_COUNTS: Record<string, number> = Object.fromEntries(
  DATASETS.map((d) => [d.slug, inspectDatasetFile(d.raw).recordCount])
);
