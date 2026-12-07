import type { APIRoute } from 'astro';
import { DATASETS, SITE_ORIGIN } from '../data/catalog';

export const prerender = true;

export const GET: APIRoute = () => {
  const datasetLines = DATASETS.map(
    (d) => `- **${d.title}** (${d.cat}, ${d.format}): ${SITE_ORIGIN}/datasets/${d.slug} · API: ${SITE_ORIGIN}${d.api}`
  ).join('\n');

  const body = `# Open Karawang

> Portal data terbuka dan Civic REST API resmi dari komunitas IT KarawangDev untuk Kabupaten Karawang, Jawa Barat, Indonesia.

- Website: ${SITE_ORIGIN}/
- Katalog Dataset: ${SITE_ORIGIN}/datasets
- Dokumentasi API: ${SITE_ORIGIN}/docs
- Progress Cakupan: ${SITE_ORIGIN}/progress
- Sitemap: ${SITE_ORIGIN}/sitemap.xml
- GitHub Repository: https://github.com/karawangdev/open-karawang (MIT License)
- Parent Ecosystem: https://karawangdev.com/

## Daftar ${DATASETS.length} Dataset & Endpoint Publik
${datasetLines}

## Autentikasi API
- Gunakan header \`X-API-Key: <karawangdev_api_key>\` untuk endpoint \`/api/v1/*\`.
- API key gratis dapat dibuat oleh member di https://karawangdev.com/profile.
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
