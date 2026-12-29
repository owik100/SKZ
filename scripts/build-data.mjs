// Składa src/data/*.json z pobranych danych (research/) i polskich treści (content/).
import fs from 'node:fs';
import sharp from 'sharp';
import PL from '../content/songs-pl.mjs';
import REL, { extra } from '../content/releases-pl.mjs';
import MEMBERS from '../content/members.mjs';
import { strip } from '../research/strip.mjs';

const root = new URL('../', import.meta.url);
const read = (p) => JSON.parse(fs.readFileSync(new URL(p, root), 'utf8'));
const { albums, songs: tracks } = read('research/itunes/tracks.json');
const wiki = read('research/wikisongs.json');
const slugify = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const unique = (used, s) => { let x = s || 'utwor', n = 2; while (used.has(x)) x = `${s}-${n++}`; used.add(x); return x; };
const base = (s) => s.toLowerCase().replace(/[’‘`]/g, "'").replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').replace(/-[^-]*(ver\.|version)[^-]*-/g, ' ');
const norm = (s) => base(s).normalize('NFKC').replace(/[^\p{L}\p{N}]/gu, '');

// --- piosenki
const members = new Map(MEMBERS.map((m) => [m.name, m.slug]));
const SUB = { 'Not!': ['Bang Chan', 'Lee Know', 'Seungmin'], 'Who?': ['Lee Know', 'Han', 'Felix'], 'You.': ['Changbin', 'Hyunjin', 'I.N'] };
const used = new Set();
const songs = wiki.map((w) => {
  const mix = w.title.match(/Mixtape#\d" \/ "([^"]+)"\s*(?:\((.*)\))?/);
  let title, native = '';
  if (mix) { title = mix[1]; native = mix[2] || ''; }
  else {
    const m = w.title.match(/^"?(.*?)"#?\s*(.*)$/);
    title = m[1]; const rest = m[2].replace(/\)\}\}.*/, '').trim();
    const n = rest.match(/^\((.*)\)$/); if (n && !/with Stray|Stray Kids remix/.test(n[1])) native = n[1];
  }
  if (title === "God's Menu") native = '神메뉴';
  if (title === 'Levanter') native = '바람';
  if (title === 'Want So Bad') native = '';
  if (title === 'Stay' && !native) native = '별, 빛';
  const main = [], guests = []; let g = false;
  for (let a of w.artist) { if (/^featuring /.test(a)) { g = true; a = a.replace(/^featuring /, ''); } (g ? guests : main).push(a.replace(/,$/, '').trim()); }
  const pl = PL[title]; if (!pl) console.log('BRAK POLSKIEGO WPISU:', title);
  const clean = (l) => l.map((x) => x.replace(/^\((.*)\)$/, '$1').replace(/"/g, '”').replace(/ ”(\w)/, ' „$1'));
  const performers = SUB[title] || main;
  const slugs = [...performers, ...guests].map((a) => members.get(a)).filter(Boolean);
  const group = main.includes('Stray Kids') || guests.includes('Stray Kids');
  return { slug: unique(used, slugify(title)), title, native, pl: pl?.[0] || '', desc: pl?.[1] || '', src: pl?.[2] || '', note: pl?.[3] || '',
    artists: main, guests, members: slugs, kind: SUB[title] ? 'sub' : group ? 'group' : slugs.length > 1 ? 'sub' : 'solo', single: w.type === 'single', skz: w.type === 'skz',
    lyr: clean(w.lyr), comp: clean(w.comp), arr: clean(w.arr), year: w.year, albumWiki: w.album, on: [] };
});
for (const k of Object.keys(PL)) if (!songs.some((s) => s.title === k)) console.log('WPIS BEZ PIOSENKI:', k);
const byNorm = new Map(songs.map((s) => [norm(s.title), s]));
for (const s of songs) { const n = norm(s.native); if (n && !byNorm.has(n)) byNorm.set(n, s); byNorm.set(norm(s.title.replace(/[()]/g, ' ')), s); }
const alias = { aiwokuretanoninaze: 'Ai o Kureta no ni, Naze', 끝나지않을이야기: 'Neverending Story', 'mixtape1': 'Placebo', 'mixtape2': 'Behind the Light', 'mixtape3': 'For You', 'mixtape4': 'Broken Compass', 'mixtape5': 'Hoodie Season' };
const byTitle = new Map(songs.map((s) => [s.title, s]));
const find = (name) => {
  const tries = [name.replace(/[()]/g, ' '), name, name.replace(/\s-\s.*$/, ''), name.replace(/^SKZ[^:]*:/, '')];
  for (const t of tries) { const n = norm(t); if (alias[n]) return byTitle.get(alias[n]); if (byNorm.has(n)) return byNorm.get(n); }
};
const VER = [['korean ver', 'wersja koreańska'], ['japanese ver', 'wersja japońska'], ['english ver', 'wersja angielska'], ['sped up', 'przyspieszona'], ['slowed', 'zwolniona'], ['inst', 'instrumentalna'], ['live', 'na żywo'], ['acoustic', 'akustyczna']];
const version = (n) => {
  const parts = [...n.matchAll(/[([]([^)\]]*)[)\]]|\s-([^-]*(?:ver\.?|version)[^-]*)-/gi)].map((m) => m[1] || m[2]).filter((x) => x && !/^(feat|with|prod|you & me|ost)/i.test(x) && !x.split(/,|&/).every((y) => MEMBERS.some((m) => m.name.toLowerCase() === y.trim().toLowerCase())));
  const out = [...new Set(parts.map((p) => { const l = p.toLowerCase(); const v = VER.find(([k]) => l.startsWith(k)); return v ? v[1] : p; }))];
  return out.join(', ');
};

// --- miejsca na listach
const disc = strip(fs.readFileSync(new URL('research/wiki/Stray_Kids_discography.txt', root), 'utf8'));
const peaks = {};
for (const b of disc.split(/\n! scope="row" ?\|/).slice(1)) {
  const t = b.split('\n')[0].replace(/<.*$/, '').trim();
  const row = b.split('\n').find((l) => /^\|\s*(\d+|—)\s*\|\|/.test(l)); if (!row || peaks[t]) continue;
  const c = row.replace(/^\|/, '').split('||').map((x) => x.replace(/\{\{.*$/, '').trim());
  if (c.length === 10) peaks[t] = { KR: c[0], DE: c[4], JP: c[5], UK: c[7], US: c[8] };
}

// --- wydania
const usedR = new Set(), unmatched = [];
const versionName = (n) => n.replace(/ - (Single|EP)$/, '').replace(/ : /g, ': ');
const releases = albums.map((a) => {
  const r = REL[a.collectionId] || {}; if (!r.type) console.log('BRAK TYPU:', a.collectionId, a.collectionName);
  const title = r.title || versionName(a.collectionName);
  const list = tracks.filter((t) => t.collectionId === a.collectionId).sort((x, y) => x.discNumber - y.discNumber || x.trackNumber - y.trackNumber);
  return { id: String(a.collectionId), title, name: a.collectionName.replace(/ - (Single|EP)$/, ''), type: r.type, market: r.market || '', date: r.date || a.releaseDate.slice(0, 10), blurb: r.blurb || '', artist: a.artistName, art: a.artworkUrl100, apple: a.collectionViewUrl.replace(/[?&]uo=4/, ''), peaks: peaks[r.wiki] || null, wikiKey: r.wiki || '',
    tracks: list.map((t) => { const s = find(t.trackName); if (!s) unmatched.push(`${a.collectionName} → ${t.trackName}`);
      return { n: t.trackNumber, d: t.discNumber, name: t.trackName, song: s?.slug || '', ver: s && s.title.toLowerCase() === t.trackName.toLowerCase() ? '' : version(t.trackName), ms: t.trackTimeMillis, prev: t.previewUrl || '', apple: (t.trackViewUrl || '').replace(/[?&]uo=4/, '') }; }) };
}).concat(extra.map((e) => ({ id: e.id, title: e.title, name: '', type: e.type, market: e.market, date: e.date, blurb: e.blurb, artist: 'Różni wykonawcy', art: '', apple: '', peaks: null, wikiKey: '', tracks: e.songs.map((n, i) => ({ n: i + 1, d: 1, name: n, song: byTitle.get(n).slug, ver: '', ms: 0, prev: '', apple: '' })) })));
releases.sort((a, b) => a.date.localeCompare(b.date) || (a.type === 'wersja') - (b.type === 'wersja'));
for (const r of [...releases].sort((a, b) => (a.type === 'wersja') - (b.type === 'wersja'))) r.slug = unique(usedR, slugify(r.title));
if (unmatched.length) console.log('NIEDOPASOWANE:\n ' + unmatched.join('\n '));
for (const r of releases) if (r.wikiKey && !r.peaks) console.log('bez notowań:', r.wikiKey);

const col = async (r) => {
  if (!r.art) { r.color = '#5b5a66'; r.ink = '#fff'; return; }
  const cache = new URL(`research/art/${r.id}.jpg`, root);
  if (!fs.existsSync(cache)) { const x = await fetch(r.art); if (!x.ok) throw new Error(x.status + ' ' + r.art); fs.writeFileSync(cache, Buffer.from(await x.arrayBuffer())); }
  const { data, info } = await sharp(fs.readFileSync(cache)).resize(40, 40).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const bins = new Map();
  for (let i = 0; i < data.length; i += info.channels) { const [R, G, B] = [data[i], data[i + 1], data[i + 2]]; const sat = Math.max(R, G, B) - Math.min(R, G, B); const k = `${R >> 5},${G >> 5},${B >> 5}`; const b = bins.get(k) || [0, 0, 0, 0, 0]; b[0] += R; b[1] += G; b[2] += B; b[3]++; b[4] += 1 + sat / 40; bins.set(k, b); }
  const [R, G, B, n] = [...bins.values()].sort((a, b) => b[4] - a[4])[0]; const c = [R, G, B].map((v) => Math.round(v / n));
  r.color = '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  const lin = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); const L = .2126 * lin[0] + .7152 * lin[1] + .0722 * lin[2];
  r.ink = L > .18 ? '#15141c' : '#ffffff';
};
fs.mkdirSync(new URL('research/art/', root), { recursive: true });
for (let i = 0; i < releases.length; i += 8) await Promise.all(releases.slice(i, i + 8).map(col));

// --- powiązania piosenka ↔ wydania
const order = { studio: 0, ep: 0, mixtape: 0, singleAlbum: 0, reedycja: 1, singiel: 2, ost: 2, kompilacja: 3, wersja: 4 };
for (const r of releases) for (const t of r.tracks) { const s = songs.find((x) => x.slug === t.song); if (s) s.on.push({ r: r.slug, ver: t.ver, prev: t.prev, apple: t.apple, ms: t.ms }); }
const bySlug = new Map(releases.map((r) => [r.slug, r]));
const jp = /wersja japońska/;
for (const s of songs) {
  const best = [...s.on].sort((a, b) => (a.ver ? 1 : 0) - (b.ver ? 1 : 0) || order[bySlug.get(a.r).type] - order[bySlug.get(b.r).type] || bySlug.get(a.r).date.localeCompare(bySlug.get(b.r).date))[0];
  if (best) { const r = bySlug.get(best.r); Object.assign(s, { home: r.slug, prev: best.prev, apple: best.apple, ms: best.ms, art: r.art, color: r.color, ink: r.ink }); }
  else { console.log('PIOSENKA BEZ WYDANIA:', s.title, '|', s.albumWiki); Object.assign(s, { home: '', prev: '', apple: '', ms: 0, art: '', color: '#5b5a66', ink: '#fff' }); }
  const dates = s.on.map((o) => bySlug.get(o.r).date).sort(); s.date = dates[0] || s.year;
}
songs.sort((a, b) => a.title.localeCompare(b.title, 'pl', { numeric: true }));
fs.mkdirSync(new URL('src/data/', root), { recursive: true });
fs.writeFileSync(new URL('src/data/songs.json', root), JSON.stringify(songs));
fs.writeFileSync(new URL('src/data/releases.json', root), JSON.stringify(releases));
console.log(`piosenki ${songs.length}, wydania ${releases.length}, opisy: wiki ${songs.filter((s) => s.src === 'w').length}, redakcyjne ${songs.filter((s) => s.src === 'k').length}, brak ${songs.filter((s) => !s.src).length}`);
