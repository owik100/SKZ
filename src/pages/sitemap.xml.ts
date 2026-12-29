// Mapa strony dla Google: wszystkie strony oprócz „Moje” i 404.
import type { APIRoute } from 'astro';
import { members, releases, songs } from '../lib/data';
import { news } from '../lib/news';
import { abs } from '../lib/seo';

export const GET: APIRoute = () => {
  const paths = ['/', '/aktualnosci/', '/zespol/', '/czlonkowie/', '/solo/', '/wydania/', '/piosenki/', '/zrodla/',
    ...members.map((m) => `/czlonkowie/${m.slug}/`), ...releases.map((r) => `/wydania/${r.slug}/`), ...songs.map((s) => `/piosenki/${s.slug}/`)];
  // Datę zmiany znamy na pewno tylko dla aktualności; błędnych dat Google i tak nie bierze pod uwagę.
  const mod = (p: string) => (p === '/aktualnosci/' ? `<lastmod>${news[0].date}</lastmod>` : '');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `<url><loc>${abs(p)}</loc>${mod(p)}</url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
