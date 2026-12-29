import { defineConfig } from 'astro/config';
import { BASE } from './scripts/base.mjs';
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4380',
  base: BASE || '/',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
});
