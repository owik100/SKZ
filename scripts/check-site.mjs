// Sprawdza zbudowaną stronę: odnośniki, kotwice, zasoby, liczby, podstawy dostępności.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { BASE } from './base.mjs'; import news from '../content/news.mjs';
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const songs = JSON.parse(fs.readFileSync(new URL('../src/data/songs.json', import.meta.url))), rels = JSON.parse(fs.readFileSync(new URL('../src/data/releases.json', import.meta.url)));
const all = fs.readdirSync(dist, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).map((d) => path.join(d.parentPath, d.name));
const set = new Set(all.map((f) => '/' + path.relative(dist, f).replaceAll('\\', '/')));
const pages = all.filter((f) => f.endsWith('.html')); const err = []; let links = 0; const ids = new Map();
const html = new Map(pages.map((f) => ['/' + path.relative(dist, f).replaceAll('\\', '/'), fs.readFileSync(f, 'utf8')]));
const svg = all.filter((f) => f.endsWith('.svg')).map((f) => ['/' + path.relative(dist, f).replaceAll('\\', '/'), fs.readFileSync(f, 'utf8')]);
for (const [p, h] of [...html, ...svg]) ids.set(p, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
for (const [p, h] of html) {
  const refs = [...h.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]).concat([...h.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(', ').map((x) => x.split(' ')[0])));
  for (const r of refs) {
    if (/^(https?:|mailto:|data:)/.test(r)) { if (r.startsWith('http:')) err.push(`${p}: http ${r}`); continue; }
    links++; const [u, a] = r.split('#'); if (u && !u.startsWith(BASE + '/')) { err.push(`${p}: odnośnik poza ${BASE}/ ${r}`); continue; } let t = u ? decodeURIComponent(u).slice(BASE.length) : p; if (t.endsWith('/')) t += 'index.html';
    if (!set.has(t)) err.push(`${p}: brak ${r}`); else if (a && !ids.get(t)?.has(a)) err.push(`${p}: brak kotwicy ${r}`);
  }
  if ((h.match(/<h1[\s>]/g) ?? []).length !== 1) err.push(`${p}: h1`);
  if (/<img(?![^>]*\salt[=\s>])/.test(h)) err.push(`${p}: obraz bez alt`);
  if (/undefined|\[object Object\]|NaN/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) err.push(`${p}: undefined/NaN w treści`);
}
for (const s of songs) if (!set.has(`/piosenki/${s.slug}/index.html`)) err.push(`piosenka ${s.slug}`);
for (const r of rels) if (!set.has(`/wydania/${r.slug}/index.html`)) err.push(`wydanie ${r.slug}`);
const rows = html.get('/piosenki/index.html').match(/<li class="song"/g).length; if (rows !== songs.length) err.push(`lista piosenek: ${rows}`);
// Kanał RSS: tyle wpisów, ile w content/news.mjs, każdy z adresem istniejącej kotwicy i niepowtarzalnym id.
const rss = set.has('/rss.xml') ? fs.readFileSync(path.join(dist, 'rss.xml'), 'utf8') : ''; const guids = [...rss.matchAll(/<guid[^>]*>([^<]+)<\/guid>/g)].map((m) => new URL(m[1]));
if (guids.length !== news.length || new Set(guids.map(String)).size !== news.length) err.push(`rss: ${guids.length} wpisów, powinno być ${news.length}`);
for (const g of guids) if (g.pathname !== `${BASE}/aktualnosci/` || !ids.get('/aktualnosci/index.html')?.has(g.hash.slice(1))) err.push(`rss: ${g}`);
if (/undefined|\[object Object\]|NaN|Invalid Date/.test(rss)) err.push('rss: undefined/NaN w treści');
const sw = fs.readFileSync(path.join(dist, 'sw.js'), 'utf8');
for (const u of [...JSON.parse(sw.match(/CORE=(\[.*?\])/)[1]), ...JSON.parse(sw.match(/REST=(\[.*?\])/)[1])]) { const t = u.startsWith(BASE + '/') ? u.slice(BASE.length) : ''; if (!set.has(t.endsWith('/') ? t + 'index.html' : t)) err.push(`sw: ${u}`); }
console.log(`${pages.length} stron, ${links} odnośników, ${err.length} błędów`); if (err.length) { console.log(err.slice(0, 30).join('\n')); process.exitCode = 1; }
