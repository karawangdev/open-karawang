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
  'cultural-facilities': '/data/tourism/cultural-facilities.json',
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
  'Content-Type': 'application/json; charset=utf-8',
};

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

  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405, isAuthRequired);
  }

  const auth = await verifyApiKey(request, env, waitUntil);
  if (!auth.valid) {
    return jsonResponse({ error: auth.error }, auth.status || 401, isAuthRequired);
  }

  const routeParts = params.route || [];
  const resource = routeParts[0];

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

  const dataPath = DATA_MAP[resource];
  if (!dataPath) {
    return jsonResponse({ error: `Endpoint '/api/v1/${resource}' tidak ditemukan.` }, 404, isAuthRequired);
  }

  const url = new URL(request.url);
  const assetUrl = new URL(dataPath, url.origin);
  const assetRes = await env.ASSETS.fetch(assetUrl);

  if (!assetRes.ok) {
    return jsonResponse({ error: 'Dataset tidak tersedia.' }, 502, isAuthRequired);
  }

  let payload = await assetRes.json();
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const district = (url.searchParams.get('district') || '').trim().toLowerCase();
  const parsedLimit = Number.parseInt(url.searchParams.get('limit') || '0', 10);
  const limitParam = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 5000) : 0;

  if (Array.isArray(payload)) {
    if (district || q) {
      payload = payload.filter(
        (item) => (!district || itemMatches(item, district)) && (!q || itemMatches(item, q))
      );
    }
    if (limitParam > 0) {
      payload = payload.slice(0, limitParam);
    }
  }

  return jsonResponse(
    {
      status: 'ok',
      resource,
      count: Array.isArray(payload) ? payload.length : undefined,
      data: payload,
    },
    200,
    isAuthRequired
  );
}
