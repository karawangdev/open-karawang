import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://open.karawangdev.com',
  output: 'static',
  build: {
    format: 'file',
    inlineStylesheets: 'always',
  },
});
