import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, join, relative } from 'node:path';

const root = process.cwd();
const dataRoot = resolve(root, 'data');
let hasError = false;
let warningCount = 0;

// Batas kasar Kabupaten Karawang untuk sanity check koordinat.
const BOUNDS = { minLat: -6.65, maxLat: -5.9, minLng: 107.0, maxLng: 107.7 };

function readJson(relPath) {
  const fullPath = resolve(root, relPath);
  if (!existsSync(fullPath)) {
    console.error(`[FAIL] File tidak ditemukan: ${relPath}`);
    hasError = true;
    return null;
  }
  try {
    return JSON.parse(readFileSync(fullPath, 'utf8'));
  } catch (err) {
    console.error(`[FAIL] JSON tidak valid di ${relPath}: ${err.message}`);
    hasError = true;
    return null;
  }
}

function assert(condition, message) {
  if (!condition) {
    console.error(`[FAIL] ${message}`);
    hasError = true;
  }
}

function warn(message) {
  warningCount += 1;
  console.warn(`[WARN] ${message}`);
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.(json|geojson)$/.test(entry.name) ? [full] : [];
  });
}

function collectionOf(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === 'object') {
    if (Array.isArray(parsed.features)) return parsed.features;
    for (const value of Object.values(parsed)) {
      if (Array.isArray(value)) return value;
    }
  }
  return null;
}

function inBounds(lat, lng) {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    lat >= BOUNDS.minLat &&
    lat <= BOUNDS.maxLat &&
    lng >= BOUNDS.minLng &&
    lng <= BOUNDS.maxLng
  );
}

// 1. Validasi districts.json
const districts = readJson('data/administrative/districts.json');
const districtCodes = new Set();
if (Array.isArray(districts)) {
  for (const d of districts) {
    assert(typeof d.code === 'string' && d.code.length === 6, `District code harus 6 digit: ${JSON.stringify(d)}`);
    assert(typeof d.name === 'string' && d.name.length > 0, `District name wajib diisi: ${d.code}`);
    assert(!districtCodes.has(d.code), `Duplikat district code: ${d.code}`);
    districtCodes.add(d.code);
  }
  console.log(`[OK] districts.json (${districts.length} kecamatan)`);
}

// 2. Validasi villages.json
const villages = readJson('data/administrative/villages.json');
const villageCodes = new Set();
const villagesByDistrict = new Map();
if (Array.isArray(villages)) {
  for (const v of villages) {
    assert(typeof v.code === 'string' && v.code.length === 10, `Village code harus 10 digit: ${JSON.stringify(v)}`);
    assert(districtCodes.has(v.district_code), `district_code ${v.district_code} pada desa ${v.name} tidak ada di districts.json`);
    assert(v.type === 'desa' || v.type === 'kelurahan', `type harus 'desa' atau 'kelurahan' pada ${v.name}`);
    assert(typeof v.postal_code === 'string' && /^\d{5}$/.test(v.postal_code), `postal_code harus 5 digit pada ${v.name}`);
    assert(!villageCodes.has(v.code), `Duplikat village code: ${v.code}`);
    villageCodes.add(v.code);
    const current = villagesByDistrict.get(v.district_code) || { desa: 0, kelurahan: 0 };
    current[v.type] += 1;
    villagesByDistrict.set(v.district_code, current);
  }
  console.log(`[OK] villages.json (${villages.length} desa/kelurahan)`);
}

// 2b. Konsistensi jumlah desa/kelurahan per kecamatan
if (Array.isArray(districts) && Array.isArray(villages)) {
  for (const d of districts) {
    const actual = villagesByDistrict.get(d.code) || { desa: 0, kelurahan: 0 };
    const declared = { desa: d.villages_count, kelurahan: d.kelurahan_count };
    assert(
      actual.desa === declared.desa && actual.kelurahan === declared.kelurahan,
      `Jumlah desa/kelurahan ${d.name} tidak cocok (declared ${declared.desa}/${declared.kelurahan}, actual ${actual.desa}/${actual.kelurahan})`
    );
  }
}

// 3. Validasi estates.json
const estates = readJson('data/industrial/estates.json');
if (Array.isArray(estates)) {
  for (const e of estates) {
    assert(typeof e.id === 'string' && e.id.length > 0, `Estate id wajib diisi: ${JSON.stringify(e)}`);
    assert(typeof e.name === 'string' && e.name.length > 0, `Estate name wajib diisi: ${e.id}`);
    assert(typeof e.lat === 'number' && typeof e.lng === 'number', `Koordinat lat/lng harus angka pada ${e.id}`);
    assert(inBounds(e.lat, e.lng), `Koordinat ${e.lat},${e.lng} di luar batas Karawang pada ${e.id}`);
  }
  console.log(`[OK] estates.json (${estates.length} kawasan industri)`);
}

// 4. Validasi generik seluruh dataset JSON/GeoJSON di folder data/
const dataFiles = walk(dataRoot).sort();
let checkedFiles = 0;

for (const full of dataFiles) {
  const rel = relative(root, full);
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(full, 'utf8'));
  } catch (err) {
    console.error(`[FAIL] JSON tidak valid di ${rel}: ${err.message}`);
    hasError = true;
    continue;
  }

  checkedFiles += 1;

  // GeoJSON
  if (rel.endsWith('.geojson')) {
    assert(parsed && parsed.type === 'FeatureCollection', `${rel}: type harus 'FeatureCollection'`);
    assert(Array.isArray(parsed.features) && parsed.features.length > 0, `${rel}: features harus array tidak kosong`);

    if (Array.isArray(parsed.features)) {
      const seen = new Set();
      for (const [idx, f] of parsed.features.entries()) {
        assert(
          f && f.type === 'Feature' && f.geometry && typeof f.geometry.type === 'string',
          `${rel}: feature #${idx} tidak memiliki geometry valid`
        );
        const code = f?.properties?.KDBBPS ?? f?.properties?.KDCBPS;
        if (code) {
          assert(!seen.has(code), `${rel}: duplikat kode wilayah ${code}`);
          seen.add(code);
        }
      }
    }
    continue;
  }

  // Objek berbungkus: count wajib cocok dengan isi koleksi
  const collection = collectionOf(parsed);
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && typeof parsed.count === 'number' && collection) {
    assert(
      parsed.count === collection.length,
      `${rel}: field count (${parsed.count}) tidak cocok dengan jumlah data (${collection.length})`
    );
  }

  if (!Array.isArray(collection)) continue;

  // Duplikat identifier umum
  const idKey = ['code', 'id', 'npsn', 'kode'].find((key) =>
    collection.some((item) => item && typeof item === 'object' && item[key] !== undefined)
  );
  if (idKey) {
    const ids = new Set();
    for (const item of collection) {
      const id = item?.[idKey];
      if (id === undefined || id === null || id === '') continue;
      assert(!ids.has(id), `${rel}: duplikat ${idKey} "${id}"`);
      ids.add(id);
    }
  }

  // Sanity check koordinat bila ada (peringatan, bukan error)
  const outOfBounds = collection.filter(
    (item) =>
      item &&
      typeof item === 'object' &&
      typeof item.lat === 'number' &&
      typeof item.lng === 'number' &&
      !inBounds(item.lat, item.lng)
  );
  if (outOfBounds.length > 0) {
    warn(`${rel}: ${outOfBounds.length} koordinat di luar batas Karawang (perlu perbaikan data)`);
  }
}

console.log(`[OK] ${checkedFiles} file data JSON/GeoJSON diperiksa`);

if (hasError) {
  console.error(`\n[FAIL] Validasi gagal.`);
  process.exit(1);
}
if (warningCount > 0) {
  console.log(`\n[PASS] Semua dataset valid dengan ${warningCount} peringatan.`);
} else {
  console.log('[PASS] Semua dataset valid.');
}
