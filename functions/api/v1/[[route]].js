const DATA_MAP = {
  districts: '/data/administrative/districts.json',
  villages: '/data/administrative/villages.json',
  boundary: '/data/administrative/geojson/karawang.geojson',
  'districts-geojson': '/data/administrative/geojson/karawang-districts.geojson',
  'villages-geojson': '/data/administrative/geojson/karawang-villages.geojson',
  estates: '/data/industrial/estates.json',
  stats: '/data/economy/key-statistics.json',
  trade: '/data/economy/trade-facilities-2025.json',
  schools: '/data/education/schools-2025.json',
  'schools-directory': '/data/education/schools-directory.json',
  'dapodik-progres': '/data/education/dapodik-progres.json',
  health: '/data/civic/health-summary-2025.json',
  disasters: '/data/civic/disasters-2025.json',
  ikk: '/data/civic/lppd-ikk-2023.json',
  tourism: '/data/tourism/attractions.json',
  hospitals: '/data/civic/hospitals.json',
  'roads-condition': '/data/civic/roads-condition.json',
  bridges: '/data/civic/bridges.json',
  markets: '/data/economy/markets-pemda.json',
  umkm: '/data/economy/umkm-by-district.json',
  cooperatives: '/data/economy/cooperatives-2022.json',
  'investment-jobs': '/data/economy/investment-jobs.json',
  'sd-negeri': '/data/education/sd-negeri-by-district.json',
  'rsud-outpatient': '/data/civic/rsud-outpatient-visits.json',
  sanitation: '/data/civic/sanitation-by-district.json',
  'housing-quality': '/data/civic/housing-quality.json',
  'waste-management': '/data/civic/waste-management.json',
  'market-traders': '/data/economy/market-traders.json',
  'umkm-by-type': '/data/economy/umkm-by-type.json',
  jamsostek: '/data/economy/jamsostek-workers.json',
  'industrial-companies': '/data/industrial/companies-by-classification.json',
  'cultural-facilities': '/data/tourism/cultural-facilities.json',
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
  'Content-Type': 'application/json; charset=utf-8',
};

const DISTRICT_KEYS = [
  'district',
  'kecamatan',
  'nama_kecamatan',
  'nama_kecamatan_',
  'bps_nama_kecamatan',
  'kemendagri_nama_kecamatan',
  'name',
];

const RATE_WINDOW_MS = 60_000;
const RATE_BUCKETS = new Map();

function checkRateLimit(bucketKey, limit) {
  const now = Date.now();
  let bucket = RATE_BUCKETS.get(bucketKey);
  if (!bucket || now - bucket.start >= RATE_WINDOW_MS) {
    bucket = { start: now, count: 0 };
    RATE_BUCKETS.set(bucketKey, bucket);
  }
  bucket.count += 1;
  // Batasi memori isolate jika trafik sangat ramai.
  if (RATE_BUCKETS.size > 10_000) RATE_BUCKETS.clear();
  return {
    allowed: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfter: Math.max(1, Math.ceil((bucket.start + RATE_WINDOW_MS - now) / 1000)),
  };
}

function districtMatches(item, needle) {
  if (!item || typeof item !== 'object') return itemMatches(item, needle);
  let hasKnownField = false;
  for (const key of DISTRICT_KEYS) {
    const value = item[key];
    if (value === undefined || value === null) continue;
    hasKnownField = true;
    if (typeof value === 'string' && value.toLowerCase().includes(needle)) return true;
  }
  // Jika dataset tidak punya field kecamatan, fallback ke pencarian umum.
  return hasKnownField ? false : itemMatches(item, needle);
}

function toCsv(items) {
  if (!Array.isArray(items) || items.length === 0) return '';
  const columns = Array.from(
    new Set(items.flatMap((item) => (item && typeof item === 'object' ? Object.keys(item) : ['value'])))
  );
  const escape = (value) => {
    if (value === null || value === undefined) return '';
    const str = typeof value === 'object' ? JSON.stringify(value) : String(value);
    return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const rows = items.map((item) =>
    columns
      .map((col) => escape(item && typeof item === 'object' ? item[col] : item))
      .join(',')
  );
  return [columns.join(','), ...rows].join('\n');
}

function jsonResponse(data, status = 200, isPrivate = false) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...CORS_HEADERS,
      ...(isPrivate
        ? { 'Cache-Control': 'private, no-store', Vary: 'Authorization, X-API-Key' }
        : { 'Cache-Control': status === 200 ? 'public, max-age=300' : 'no-store' }),
    },
  });
}

function itemMatches(item, needle) {
  if (item === null || item === undefined) return false;
  if (typeof item === 'string') return item.toLowerCase().includes(needle);
  if (typeof item === 'number' || typeof item === 'boolean') {
    return String(item).toLowerCase().includes(needle);
  }
  if (Array.isArray(item)) {
    return item.some((v) => itemMatches(v, needle));
  }
  if (typeof item === 'object') {
    for (const val of Object.values(item)) {
      if (itemMatches(val, needle)) return true;
    }
  }
  return false;
}

async function hashApiKey(rawKey) {
  const bytes = new TextEncoder().encode(rawKey);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function hasRequiredScope(scopesRaw, requiredScope) {
  try {
    const parsed = JSON.parse(scopesRaw || '["all"]');
    return Array.isArray(parsed) && (parsed.includes('all') || parsed.includes(requiredScope));
  } catch {
    return false;
  }
}

async function verifyApiKey(request, env, waitUntil) {
  if (env.REQUIRE_API_KEY !== 'true') return { valid: true };

  const authHeader = request.headers.get('Authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const apiKey = (request.headers.get('X-API-Key') || bearer).trim();

  if (!apiKey) {
    return {
      valid: false,
      status: 401,
      error: 'Missing API key. Buat API key di https://karawangdev.com/profile',
    };
  }

  if (env.DB) {
    const keyHash = await hashApiKey(apiKey);
    const record = await env.DB.prepare(
      'SELECT id, github_username, scopes, expires_at FROM api_keys WHERE key_hash = ? AND is_active = 1 AND revoked_at IS NULL LIMIT 1'
    )
      .bind(keyHash)
      .first();

    if (record) {
      if (record.expires_at) {
        const expMs = Date.parse(record.expires_at.includes('T') ? record.expires_at : `${record.expires_at.replace(' ', 'T')}Z`);
        if (Number.isFinite(expMs) && expMs <= Date.now()) {
          return { valid: false, status: 401, error: 'API key sudah kedaluwarsa.' };
        }
      }

      if (!hasRequiredScope(record.scopes, 'open-karawang:read')) {
        return {
          valid: false,
          status: 403,
          error: "API key ini tidak memiliki scope 'open-karawang:read'.",
        };
      }

      const updatePromise = env.DB.prepare("UPDATE api_keys SET last_used_at = datetime('now') WHERE id = ?")
        .bind(record.id)
        .run()
        .catch(() => {});
      if (typeof waitUntil === 'function') {
        waitUntil(updatePromise);
      }
      return { valid: true, owner: record.github_username };
    }
  }

  return { valid: false, status: 401, error: 'Invalid or revoked API key.' };
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const isAuthRequired = env.REQUIRE_API_KEY === 'true';
  const waitUntil = typeof context.waitUntil === 'function' ? context.waitUntil.bind(context) : undefined;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return jsonResponse({ error: 'Method not allowed' }, 405, isAuthRequired);
  }

  const rateLimit = Number.parseInt(env.RATE_LIMIT_PER_MINUTE || '120', 10);
  if (Number.isFinite(rateLimit) && rateLimit > 0) {
    const clientKey = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
    const gate = checkRateLimit(clientKey, rateLimit);
    if (!gate.allowed) {
      return new Response(
        JSON.stringify({ error: 'Terlalu banyak permintaan. Coba lagi nanti.' }),
        {
          status: 429,
          headers: {
            ...CORS_HEADERS,
            'Cache-Control': 'no-store',
            'Retry-After': String(gate.retryAfter),
            'X-RateLimit-Limit': String(rateLimit),
            'X-RateLimit-Remaining': '0',
          },
        }
      );
    }
  }

  const auth = await verifyApiKey(request, env, waitUntil);
  if (!auth.valid) {
    return jsonResponse({ error: auth.error }, auth.status || 401, isAuthRequired);
  }

  const routeParts = params.route || [];
  const resource = routeParts[0];
  const url = new URL(request.url);

  if (!resource) {
    return jsonResponse(
      {
        name: 'Open Karawang Civic API',
        version: 'v1',
        auth_required: isAuthRequired,
        endpoints: Object.keys(DATA_MAP).map((k) => `/api/v1/${k}`),
        docs: 'https://open.karawangdev.com/docs',
      },
      200,
      isAuthRequired
    );
  }

  if (resource === 'meta') {
    return jsonResponse(
      {
        status: 'ok',
        resource: 'meta',
        version: 'v1',
        auth_required: isAuthRequired,
        count: Object.keys(DATA_MAP).length,
        data: {
          base_url: `${url.origin}/api/v1`,
          endpoints: Object.fromEntries(
            Object.keys(DATA_MAP).map((key) => [key, `/api/v1/${key}`])
          ),
          parameters: {
            q: 'Pencarian teks bebas di seluruh field',
            district: 'Filter nama/kode kecamatan',
            limit: 'Batasi jumlah baris (maks 5000)',
            format: 'Set ke "csv" untuk unduhan CSV',
          },
        },
      },
      200,
      isAuthRequired
    );
  }

  const dataPath = DATA_MAP[resource];
  if (!dataPath) {
    return jsonResponse({ error: `Endpoint '/api/v1/${resource}' tidak ditemukan.` }, 404, isAuthRequired);
  }

  const assetUrl = new URL(dataPath, url.origin);
  const assetRes = await env.ASSETS.fetch(assetUrl);

  if (!assetRes.ok) {
    return jsonResponse({ error: 'Dataset tidak tersedia.' }, 502, isAuthRequired);
  }

  let payload;
  try {
    payload = await assetRes.json();
  } catch {
    return jsonResponse({ error: 'Dataset tidak dapat dibaca.' }, 502, isAuthRequired);
  }

  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const district = (url.searchParams.get('district') || '').trim().toLowerCase();
  const parsedLimit = Number.parseInt(url.searchParams.get('limit') || '0', 10);
  const limitParam = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 5000) : 0;

  // Sebagian dataset dibungkus objek ({ source, count, data/schools/indicators: [...] }).
  // Deteksi koleksi di dalamnya agar filter, limit, dan count tetap bekerja.
  let collectionKey = null;
  let collection = null;
  if (Array.isArray(payload)) {
    collection = payload;
  } else if (payload && typeof payload === 'object') {
    for (const key of ['data', 'schools', 'indicators']) {
      if (Array.isArray(payload[key])) {
        collectionKey = key;
        collection = payload[key];
        break;
      }
    }
  }

  if (collection) {
    if (district || q) {
      collection = collection.filter(
        (item) => (!district || districtMatches(item, district)) && (!q || itemMatches(item, q))
      );
    }
    if (limitParam > 0) {
      collection = collection.slice(0, limitParam);
    }
    payload = collectionKey ? { ...payload, count: collection.length, [collectionKey]: collection } : collection;
  }

  const wantsCsv = (url.searchParams.get('format') || '').toLowerCase() === 'csv';
  if (wantsCsv && collection) {
    return new Response(toCsv(collection), {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="open-karawang-${resource}.csv"`,
        'Cache-Control': 'public, max-age=300',
      },
    });
  }

  return jsonResponse(
    {
      status: 'ok',
      resource,
      count: collection ? collection.length : undefined,
      data: payload,
    },
    200,
    isAuthRequired
  );
}
