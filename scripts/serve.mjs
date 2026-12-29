// Lokalny serwer gotowej strony. Dostępny tylko z tego komputera.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawn } from 'node:child_process'; import { BASE } from './base.mjs';
const dist = fileURLToPath(new URL('../dist/', import.meta.url)), port = Number(process.env.PORT) || 4380, url = `http://localhost:${port}${BASE}/`;
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json; charset=utf-8', '.json': 'application/json', '.xml': 'application/xml; charset=utf-8' };
const open = () => { if (process.argv.includes('--open')) spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref(); };
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.error('Brak folderu dist. Uruchom najpierw: npm run build'); process.exit(1); }
const server = http.createServer((q, s) => {
  let p; try { p = decodeURIComponent(new URL(q.url, url).pathname); } catch { s.writeHead(400).end(); return; }
  if (BASE && (p === '/' || p === BASE)) { s.writeHead(302, { Location: BASE + '/' }).end(); return; }
  const inBase = p.startsWith(BASE + '/'), r = p.slice(BASE.length); let f = path.join(dist, inBase ? r : '404.html'); if (f !== dist && !f.startsWith(dist.endsWith(path.sep) ? dist : dist + path.sep)) { s.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { if (!p.endsWith('/')) { s.writeHead(301, { Location: p + '/' }).end(); return; } f = path.join(f, 'index.html'); }
  const ok = inBase && fs.existsSync(f); if (!ok) f = path.join(dist, '404.html');
  s.writeHead(ok ? 200 : 404, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': r.startsWith('/_astro/') ? 'public, max-age=31536000, immutable' : 'no-cache', 'X-Content-Type-Options': 'nosniff' });
  if (q.method === 'HEAD') s.end(); else fs.createReadStream(f).pipe(s);
});
server.on('error', async (e) => { if (e.code !== 'EADDRINUSE') throw e; const t = await fetch(url + 'manifest.webmanifest').then((r) => r.text()).catch(() => ''); if (t.includes('SKZ Centrum')) { console.log('Strona już działa: ' + url); open(); } else { console.error(`Port ${port} zajmuje inny program.`); process.exitCode = 1; } });
server.listen(port, '127.0.0.1', () => { console.log(`SKZ Centrum działa: ${url}\nZamknij to okno, aby zatrzymać stronę.`); open(); });
