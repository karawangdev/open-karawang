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
  health: '/data/civic/health-summary-2025.json',
  disasters: '/data/civic/disasters-2025.json',
  ikk: '/data/civic/lppd-ikk-2023.json',
  tourism: '/data/tourism/attractions.json',
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
  'Content-Type': 'application/json; charset=utf-8',
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Cache-Control': status === 200 ? 'public, max-age=300' : 'no-store',
    },
  });
}

async function verifyApiKey(request, env) {
  if (env.REQUIRE_API_KEY !== 'true') return { valid: true };

  const authHeader = request.headers.get('Authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const apiKey = request.headers.get('X-API-Key') || bearer;

  if (!apiKey) {
    return { valid: false, error: 'Missing API key. Dapatkan API key di https://karawangdev.com/profile' };
  }

  if (env.DB) {
    const record = await env.DB.prepare(
      'SELECT id, github_username FROM api_keys WHERE api_key = ? AND is_active = 1 LIMIT 1'
    )
      .bind(apiKey)
      .first();
    if (record) {
      env.DB.prepare("UPDATE api_keys SET last_used_at = datetime('now') WHERE id = ?")
        .bind(record.id)
        .run()
        .catch(() => {});
      return { valid: true, owner: record.github_username };
    }
  }

  return { valid: false, error: 'Invalid or inactive API key.' };
}

export async function onRequest(context) {
  const { request, env, params } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const auth = await verifyApiKey(request, env);
  if (!auth.valid) {
    return jsonResponse({ error: auth.error }, 401);
  }

  const routeParts = params.route || [];
  const resource = routeParts[0];

  if (!resource) {
    return jsonResponse({
      name: 'Open Karawang Civic API',
      version: 'v1',
      auth_required: env.REQUIRE_API_KEY === 'true',
      endpoints: Object.keys(DATA_MAP).map((k) => `/api/v1/${k}`),
      docs: 'https://open.karawangdev.com/docs.html',
    });
  }

  const dataPath = DATA_MAP[resource];
  if (!dataPath) {
    return jsonResponse({ error: `Endpoint '/api/v1/${resource}' tidak ditemukan.` }, 404);
  }

  const url = new URL(request.url);
  const assetUrl = new URL(dataPath, url.origin);
  const assetRes = await env.ASSETS.fetch(assetUrl);

  if (!assetRes.ok) {
    return jsonResponse({ error: 'Dataset tidak tersedia.' }, 502);
  }

  let payload = await assetRes.json();
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const district = (url.searchParams.get('district') || '').trim().toLowerCase();
  const limitParam = parseInt(url.searchParams.get('limit') || '0', 10);

  if (Array.isArray(payload)) {
    if (district) {
      payload = payload.filter((item) =>
        JSON.stringify(item).toLowerCase().includes(district)
      );
    }
    if (q) {
      payload = payload.filter((item) =>
        JSON.stringify(item).toLowerCase().includes(q)
      );
    }
    if (limitParam > 0) {
      payload = payload.slice(0, limitParam);
    }
  }

  return jsonResponse({
    status: 'ok',
    resource,
    count: Array.isArray(payload) ? payload.length : undefined,
    data: payload,
  });
}
