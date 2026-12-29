import type { APIRoute } from 'astro';
import { news } from '../lib/news';
import { to } from '../lib/url';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const day = (d: string) => new Date(`${d}T06:00:00Z`).toUTCString();

export const GET: APIRoute = ({ site }) => {
  const abs = (path: string) => new URL(to(path), site).href;
  const items = news.map((n) => {
    const link = abs(`/aktualnosci/#${n.id}`);
    const html = [
      `<p>${esc(n.text)}</p>`,
      n.list ? `<ul>${n.list.map(([a, b]) => `<li>${esc(a)}: ${esc(b)}</li>`).join('')}</ul>` : '',
      `<p>Źródło: ${n.sources.map(([name, u]) => `<a href="${esc(u)}">${esc(name)}</a>`).join(', ')}</p>`,
    ].join('');
    return `<item><title>${esc(n.title)}</title><link>${esc(link)}</link><guid isPermaLink="true">${esc(link)}</guid><pubDate>${day(n.date)}</pubDate><description>${esc(html)}</description></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>SKZ Centrum: aktualności</title>
<link>${abs('/aktualnosci/')}</link>
<description>Najważniejsze wiadomości o Stray Kids po polsku. Nieoficjalna strona fanowska.</description>
<language>pl</language>
<atom:link href="${abs('/rss.xml')}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
</channel></rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
