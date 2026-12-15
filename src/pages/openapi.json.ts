import type { APIRoute } from 'astro';
import { DATASETS, SITE_ORIGIN } from '../data/catalog';

export const prerender = true;

export const GET: APIRoute = () => {
  const paths: Record<string, unknown> = {};

  for (const dataset of DATASETS) {
    paths[dataset.api] = {
      get: {
        tags: [dataset.cat],
        summary: dataset.title,
        description: dataset.desc,
        operationId: dataset.slug.replace(/[^a-zA-Z0-9]/g, ' ').replace(/\s+(\w)/g, (_, c) => c.toUpperCase()),
        parameters: [
          {
            name: 'q',
            in: 'query',
            description: 'Pencarian teks bebas di seluruh field.',
            schema: { type: 'string' },
          },
          {
            name: 'district',
            in: 'query',
            description: 'Filter berdasarkan nama atau kode kecamatan.',
            schema: { type: 'string' },
          },
          {
            name: 'limit',
            in: 'query',
            description: 'Batasi jumlah baris (maksimum 5000).',
            schema: { type: 'integer', minimum: 1, maximum: 5000 },
          },
          {
            name: 'format',
            in: 'query',
            description: 'Isi dengan "csv" untuk mengunduh data sebagai CSV.',
            schema: { type: 'string', enum: ['json', 'csv'], default: 'json' },
          },
        ],
        responses: {
          '200': { description: `Data ${dataset.title}.` },
          '401': { description: 'API key tidak ada atau tidak valid.' },
          '403': { description: 'API key tidak memiliki scope open-karawang:read.' },
          '404': { description: 'Endpoint tidak ditemukan.' },
          '429': { description: 'Terlalu banyak permintaan (rate limit).' },
        },
      },
    };
  }

  const spec = {
    openapi: '3.1.0',
    info: {
      title: 'Open Karawang Civic API',
      version: '1.1.0',
      description:
        'REST API publik untuk dataset terbuka Kabupaten Karawang. Autentikasi opsional via header X-API-Key.',
      contact: { name: 'KarawangDev', url: 'https://karawangdev.com/' },
      license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
    },
    servers: [{ url: `${SITE_ORIGIN}/api/v1` }],
    tags: Array.from(new Set(DATASETS.map((d) => d.cat))).map((name) => ({ name })),
    components: {
      securitySchemes: {
        ApiKeyAuth: { type: 'apiKey', in: 'header', name: 'X-API-Key' },
        BearerAuth: { type: 'http', scheme: 'bearer' },
      },
    },
    security: [{ ApiKeyAuth: [] }, { BearerAuth: [] }],
    paths,
  };

  return new Response(JSON.stringify(spec, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
