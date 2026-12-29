import { defineConfig } from 'astro/config';
import { BASE, SITE } from './scripts/base.mjs';
export default defineConfig({
  site: SITE,
  base: BASE || '/',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
});
