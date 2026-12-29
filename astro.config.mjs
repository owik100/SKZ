import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'http://localhost:4380',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
});
