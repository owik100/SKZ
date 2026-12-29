// Podstawa adresu strony, bez ukośnika na końcu: '' lokalnie, '/SKZ' na GitHub Pages (zmienna BASE_PATH).
const p = (process.env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '');
export const BASE = p ? `/${p}` : '';
// Sam adres serwera, bez podfolderu.
export const SITE = (process.env.SITE_URL ?? 'http://localhost:4380').replace(/\/+$/, '');
