// Szuka nowości: porównuje Apple Music i Wikipedię z danymi w research/.
//   npm run news             tylko pokazuje różnice, niczego nie zapisuje
//   npm run news -- --save   dopisuje nowe wydania, utwory i artykuły do research/
//   npm run news -- --skip ID [ID…]  zapamiętuje wydania, których nie chcemy na stronie
// Kod wyjścia 1 oznacza, że któregoś źródła nie udało się sprawdzić.
import fs from 'node:fs';
import { parse } from '../research/wikisongs.mjs';

const root = new URL('../', import.meta.url);
const path = (p) => new URL(p, root);
const json = (p) => JSON.parse(fs.readFileSync(path(p), 'utf8'));
const args = process.argv.slice(2), save = args.includes('--save');
const SKIP = 'research/itunes/skip.json', TRACKS = 'research/itunes/tracks.json', STATE = 'src/data/state.json';
const skip = json(SKIP);
if (args[0] === '--skip') {
  const ids = args.slice(1).map(Number).filter(Boolean);
  fs.writeFileSync(path(SKIP), JSON.stringify([...new Set([...skip, ...ids])].sort((a, b) => a - b)) + '\n');
  console.log(`Pomijane: ${ids.join(', ')}`); process.exit(0);
}

const ARTIST = 1304823362; // Stray Kids w Apple Music
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => {
  for (let i = 0; ; i++) {
    let why;
    try { const r = await fetch(url, { headers: { 'User-Agent': 'OfflineFanSiteBuilder/1.0' }, signal: AbortSignal.timeout(20000) }); if (r.ok) return await r.json(); why = `HTTP ${r.status}`; } catch (e) { why = e.message; }
    if (i === 3) throw new Error(`${why}: ${url.slice(0, 90)}`);
    await wait(4000 * (i + 1));
  }
};
const apple = async (id, country, entity) => (await get(`https://itunes.apple.com/lookup?id=${id}&entity=${entity}&limit=200&country=${country}`)).results;
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const ALBUM = ['collectionId', 'collectionName', 'artistName', 'releaseDate', 'artworkUrl100', 'collectionViewUrl'];
const TRACK = ['collectionId', 'discNumber', 'trackNumber', 'trackName', 'trackTimeMillis', 'previewUrl', 'trackViewUrl'];
const plain = (s) => s.toLowerCase().normalize('NFKC').replace(/ - (single|ep)$/, '').replace(/[^\p{L}\p{N}]/gu, '');
// Artykuł jako zbiór zdań i wierszy tabel, bez przypisów, żeby pokazać tylko to, co doszło.
const bits = (s) => s.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g, '').split(/(?<=[.!?])\s+|\n/).map((x) => x.trim()).filter((x) => x.length > 12);
let failed = false, news = 0, wrote = false;

// --- Apple Music
try {
  const [us, jp] = (await Promise.all(['us', 'jp'].map((c) => apple(ARTIST, c, 'album')))).map((l) => l.filter((x) => x.wrapperType === 'collection'));
  if (us.length < 50) throw new Error(`podejrzanie krótka lista płyt (${us.length})`);
  const data = json(TRACKS), have = new Set([...data.albums.map((a) => a.collectionId), ...skip]);
  const names = new Set([...data.albums, ...us].map((a) => plain(a.collectionName)));
  // Sklep japoński ma te same płyty pod innymi numerami, więc bierzemy z niego tylko nieznane tytuły.
  const fresh = [...us.map((a) => [a, 'us']), ...jp.filter((a) => !names.has(plain(a.collectionName))).map((a) => [a, 'jp'])].filter(([a]) => !have.has(a.collectionId));
  console.log(`\nAPPLE MUSIC: nowych wydań ${fresh.length}`);
  for (const [a, country] of fresh) {
    news++;
    const line = `${a.collectionId} | ${a.collectionName} | ${a.artistName} | ${a.releaseDate.slice(0, 10)} | ${a.collectionViewUrl}`;
    if (new Date(a.releaseDate) > new Date()) { console.log(`ZAPOWIEDŹ (nie zapisuję): ${line}`); continue; }
    let list = [];
    for (const c of new Set([country, 'gb', 'jp'])) { const l = (await apple(a.collectionId, c, 'song')).filter((x) => x.wrapperType === 'track'); if (l.length > list.length) list = l; if (list.length >= a.trackCount) break; }
    console.log(`NOWE: ${line}`);
    for (const t of list) console.log(`   ${t.discNumber}.${t.trackNumber} ${t.trackName}`);
    if (list.length < a.trackCount) { console.log(`   NIEPEŁNE: ${list.length} z ${a.trackCount} utworów, nie zapisuję`); continue; }
    data.albums.push(a); data.songs.push(...list); wrote = true;
  }
  if (save && wrote) {
    const lines = (l, keys) => l.map((x) => JSON.stringify(pick(x, keys))).join(',\n');
    fs.writeFileSync(path(TRACKS), `{"albums":[\n${lines(data.albums, ALBUM)}\n],"songs":[\n${lines(data.songs, TRACK)}\n]}\n`);
  }
} catch (e) { failed = true; console.log(`\nAPPLE MUSIC: BŁĄD, nie sprawdzono (${e.message})`); }

// --- Wikipedia
const LIST = 'List of songs recorded by Stray Kids';
const PAGES = [LIST, 'Stray Kids discography', 'Stray Kids', 'Bang Chan', 'Lee Know', 'Changbin', 'Hyunjin (Stray Kids singer)', 'Han (musician)', 'Felix (rapper)', 'Seungmin', 'I.N'];
try {
  const pages = new Map(), moved = new Map(); // przeniesiony artykuł: stary tytuł -> nowy
  for (let next = ''; next !== null;) { // długie artykuły przychodzą w kilku częściach
    const q = await get(`https://en.wikipedia.org/w/api.php?format=json&formatversion=2&action=query&redirects=1&prop=revisions&rvprop=content|timestamp&rvslots=main&titles=${encodeURIComponent(PAGES.join('|'))}${next}`);
    for (const m of q.query.redirects ?? []) moved.set(m.from, m.to);
    for (const p of q.query.pages) if (p.revisions) pages.set(p.title, p.revisions[0]);
    next = q.continue ? '&' + new URLSearchParams(q.continue) : null;
  }
  console.log('\nWIKIPEDIA');
  for (const t of PAGES) {
    const rev = pages.get(moved.get(t) ?? t), text = rev?.slots.main.content, file = path(`research/wiki/${t.replace(' (Stray Kids singer)', '').replace(/ /g, '_')}.txt`);
    if (!text || text.length < 2000 || /^#redirect/i.test(text)) { failed = true; console.log(`BŁĄD: brak treści artykułu „${t}”`); continue; }
    const old = fs.readFileSync(file, 'utf8');
    if (old.trim() === text.trim()) continue;
    if (t === LIST) {
      const before = json('research/wikisongs.json'), now = parse(text), byTitle = new Map(now.map((s) => [s.title, s])), known = new Set(before.map((s) => s.title));
      if (now.length < before.length * 0.9) { failed = true; console.log(`BŁĄD: lista piosenek ma tylko ${now.length} pozycji, pomijam`); continue; }
      const added = now.filter((s) => !known.has(s.title));
      for (const s of added) { news++; console.log(`NOWA PIOSENKA: ${s.title} | ${s.artist.join(', ')} | ${s.album} | ${s.year}`); }
      for (const s of before) if (!byTitle.has(s.title)) console.log(`ZNIKŁA LUB ZMIENIŁA TYTUŁ (zostawiam starą): ${s.title}`);
      if (save) fs.writeFileSync(path('research/wikisongs.json'), JSON.stringify([...before.map((s) => byTitle.get(s.title) ?? s), ...added], null, 1));
    }
    console.log(`ZMIENIONY: ${t} (${rev.timestamp.slice(0, 10)}, ${text.length - old.length >= 0 ? '+' : ''}${text.length - old.length} znaków)`);
    const seen = new Set(bits(old)), added = bits(text).filter((x) => !seen.has(x));
    for (const x of added.slice(0, 40)) console.log(`   + ${x.slice(0, 300)}`);
    if (added.length > 40) console.log(`   … i jeszcze ${added.length - 40} zmian`);
    if (save) { fs.writeFileSync(file, text); wrote = true; }
  }
} catch (e) { failed = true; console.log(`\nWIKIPEDIA: BŁĄD, nie sprawdzono (${e.message})`); }

if (save && wrote) { const d = new Date(); fs.writeFileSync(path(STATE), JSON.stringify({ updated: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }) + '\n'); }
console.log(`\nRazem nowości w katalogach: ${news}.${save ? ' Zapisano w research/.' : ' Niczego nie zapisano.'}`);
process.exitCode = failed ? 1 : 0;
