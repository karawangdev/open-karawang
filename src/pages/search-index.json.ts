import type { APIRoute } from 'astro';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DATASETS } from '../data/catalog';

export const prerender = true;

type Row = Record<string, unknown>;

interface Result {
  label: string;
  sub?: string;
}

interface Source {
  pick: (row: Row) => Result | null;
}

const SOURCES: Record<string, Source> = {
  districts: {
    pick: (r) => ({ label: String(r.name), sub: `Kecamatan · ibu kota ${r.capital}` }),
  },
  villages: {
    pick: (r) => ({ label: String(r.name), sub: `${r.type} · kode pos ${r.postal_code}` }),
  },
  estates: {
    pick: (r) => ({ label: String(r.name), sub: `${r.developer || 'Kawasan industri'} · ${r.district}` }),
  },
  'schools-directory': {
    pick: (r) => ({ label: String(r.name), sub: `${r.level} · ${r.district}` }),
  },
  hospitals: {
    pick: (r) => ({ label: String(r.nama_rumah_sakit), sub: String(r.alamat) }),
  },
  tourism: {
    pick: (r) => ({ label: String(r.name), sub: `Wisata ${r.category}` }),
  },
  'market-traders': {
    pick: (r) => ({
      label: `${r.nama_pasar} — ${r.jenis_padagang}`,
      sub: `${r.jumlah} ${r.satuan} · ${r.tahun}`,
    }),
  },
  'rsud-outpatient': {
    pick: (r) => ({ label: String(r.jenis_poliklinik), sub: `${r.jumlah} ${r.satuan} · ${r.tahun}` }),
  },
  'industrial-companies': {
    pick: (r) => ({ label: String(r.klasifikasi_industri), sub: `${r.jumlah} ${r.satuan} · ${r.tahun}` }),
  },
  'investment-jobs': {
    pick: (r) => ({ label: String(r.jenis_penanaman_modal), sub: `${r.jumlah} ${r.satuan} · ${r.tahun}` }),
  },
};

function collectionOf(parsed: unknown): Row[] {
  if (Array.isArray(parsed)) return parsed as Row[];
  if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    for (const value of Object.values(obj)) {
      if (Array.isArray(value)) return value as Row[];
    }
  }
  return [];
}

export const GET: APIRoute = () => {
  const entries: Array<{
    slug: string;
    cat: string;
    dataset: string;
    label: string;
    sub: string;
    url: string;
  }> = [];

  for (const dataset of DATASETS) {
    const source = SOURCES[dataset.slug];
    if (!source) continue;

    let rows: Row[] = [];
    try {
      const abs = resolve(process.cwd(), dataset.raw.replace(/^\//, ''));
      rows = collectionOf(JSON.parse(readFileSync(abs, 'utf8')));
    } catch {
      continue;
    }

    for (const row of rows) {
      const result = source.pick(row);
      if (!result || !result.label) continue;
      entries.push({
        slug: dataset.slug,
        cat: dataset.cat,
        dataset: dataset.title,
        label: result.label,
        sub: result.sub || '',
        url: `/datasets/${dataset.slug}`,
      });
    }
  }

  return new Response(JSON.stringify({ generated: new Date().toISOString(), count: entries.length, entries }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
