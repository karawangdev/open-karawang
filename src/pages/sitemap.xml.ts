import type { APIRoute } from 'astro';
import { statSync } from 'node:fs';
import { resolve } from 'node:path';
import { DATASETS, SITE_ORIGIN } from '../data/catalog';

export const prerender = true;

function lastmodFor(rawPath: string, fallback: string): string {
  try {
    const abs = resolve(process.cwd(), rawPath.replace(/^\//, ''));
    return new Date(statSync(abs).mtime).toISOString().slice(0, 10);
  } catch {
    return fallback;
  }
}

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);

  const staticPages = [
    { path: '/', priority: '1.0', freq: 'weekly', withImage: true },
    { path: '/datasets', priority: '0.9', freq: 'weekly', withImage: false },
    { path: '/peta', priority: '0.8', freq: 'monthly', withImage: false },
    { path: '/cari', priority: '0.8', freq: 'monthly', withImage: false },
    { path: '/docs', priority: '0.8', freq: 'monthly', withImage: false },
    { path: '/progress', priority: '0.7', freq: 'weekly', withImage: false },
    { path: '/openapi.json', priority: '0.3', freq: 'monthly', withImage: false },
  ];

  const staticEntries = staticPages
    .map(
      (p) => `  <url>
    <loc>${SITE_ORIGIN}${p.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.freq}</changefreq>
    <priority>${p.priority}</priority>${
        p.withImage
          ? `
    <image:image>
      <image:loc>https://karawangdev.com/og-cover.png</image:loc>
      <image:title>Open Karawang — Portal Data Terbuka &amp; Civic API Karawang</image:title>
    </image:image>`
          : ''
      }
  </url>`
    )
    .join('\n');

  const datasetEntries = DATASETS.map(
    (d) => `  <url>
    <loc>${SITE_ORIGIN}/datasets/${d.slug}</loc>
    <lastmod>${lastmodFor(d.raw, today)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
  ).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${staticEntries}
${datasetEntries}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
