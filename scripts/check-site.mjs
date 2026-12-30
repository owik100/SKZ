// Sprawdza zbudowaną stronę: odnośniki, kotwice, zasoby, liczby, podstawy dostępności.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { BASE, SITE } from './base.mjs'; import news from '../content/news.mjs';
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
  for (let r of refs) {
    if (r.startsWith(SITE + '/')) r = r.slice(SITE.length);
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
// Wyszukiwarki: niepowtarzalne tytuły i opisy, adres kanoniczny, obrazek podglądu, poprawne dane strukturalne i pełna mapa strony.
const un = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const titles = new Map(), descs = new Map(), index = new Set();
for (const [p, h] of html) {
  const get = (re) => un(h.match(re)?.[1] ?? ''); const pic = get(/<meta property="og:image" content="([^"]*)"/);
  if (!pic || (pic.startsWith(SITE + BASE + '/') ? !set.has(pic.slice((SITE + BASE).length)) : !pic.startsWith('https://'))) err.push(`${p}: obrazek podglądu ${pic}`);
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { if (/undefined|\[object|NaN/.test(m[1]) || !JSON.parse(m[1])['@graph'].length) throw 0; } catch { err.push(`${p}: dane strukturalne`); }
  if (h.includes('<meta name="robots" content="noindex"')) continue;
  const url = SITE + BASE + p.replace(/index\.html$/, ''); index.add(url);
  if (get(/<link rel="canonical" href="([^"]*)"/) !== url) err.push(`${p}: adres kanoniczny`);
  for (const [name, map, v, max] of [['tytuł', titles, get(/<title>([^<]*)<\/title>/), 140], ['opis', descs, get(/<meta name="description" content="([^"]*)"/), 170]]) {
    if (v.length < 20 || v.length > max) err.push(`${p}: ${name} ma ${v.length} znaków`);
    if (map.has(v)) err.push(`${p}: ${name} taki sam jak ${map.get(v)}`); map.set(v, p);
  }
}
const locs = new Set([...fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
for (const u of index) if (!locs.has(u)) err.push(`mapa strony: brak ${u}`);
for (const u of locs) if (!index.has(u)) err.push(`mapa strony: zbędny ${u}`);
// Fonty: każdy koreański znak na stronie musi być w wyciętym foncie.
const fonts = new Set([...fs.readFileSync(new URL('../src/styles/fonts.css', import.meta.url), 'utf8').matchAll(/U\+([0-9A-F]+)/g)].map((m) => String.fromCodePoint(parseInt(m[1], 16))));
const noFont = [...new Set([...html.values()].join('').match(/\p{Script=Hangul}/gu))].filter((c) => !fonts.has(c)); if (noFont.length) err.push(`font: brak znaków ${noFont.join('')}`);
const sw = fs.readFileSync(path.join(dist, 'sw.js'), 'utf8');
for (const u of [...JSON.parse(sw.match(/CORE=(\[.*?\])/)[1]), ...JSON.parse(sw.match(/REST=(\[.*?\])/)[1])]) { const t = u.startsWith(BASE + '/') ? u.slice(BASE.length) : ''; if (!set.has(t.endsWith('/') ? t + 'index.html' : t)) err.push(`sw: ${u}`); }
console.log(`${pages.length} stron, ${links} odnośników, ${err.length} błędów`); if (err.length) { console.log(err.slice(0, 30).join('\n')); process.exitCode = 1; }
