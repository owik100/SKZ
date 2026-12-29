import { to } from '../lib/url';
type El = HTMLElement;
const $ = <T extends Element = El>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = El>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const fold = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ł/gi, 'l').replace(/[’‘']/g, '').normalize('NFKC').toLowerCase().trim();

let toastTimer = 0;
const toast = (t: string) => { const el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = window.setTimeout(() => el.classList.remove('show'), 4000); };

// --- odtwarzacz fragmentów
let current = '';
const player = () => $('#player')!;
const audio = () => $<HTMLAudioElement>('#player audio')!;
const sync = () => {
  const on = !audio().paused && !!current;
  for (const b of $$('[data-play]')) { const me = on && b.dataset.play === current; b.classList.toggle('on-air', me); b.setAttribute('aria-label', `${me ? 'Zatrzymaj' : 'Odtwórz fragment'}: ${b.dataset.title}`); }
  const t = $('[data-toggle]')!; t.classList.toggle('on-air', on); t.setAttribute('aria-label', on ? 'Pauza' : 'Odtwórz');
};
const start = () => audio().play().catch((e: DOMException) => { if (e.name !== 'AbortError') { toast(navigator.onLine ? 'Nie udało się wczytać fragmentu.' : 'Fragmenty wymagają internetu.'); sync(); } });
const play = (b: El) => {
  const a = audio();
  if (b.dataset.play === current) { if (a.paused) void start(); else a.pause(); return; }
  current = b.dataset.play!; a.src = current;
  const p = player(); p.hidden = false;
  const t = $<HTMLAnchorElement>('[data-p-title]', p)!; t.textContent = b.dataset.title!; t.href = b.dataset.href!;
  $('[data-p-by]', p)!.textContent = b.dataset.by!;
  const s = $<HTMLAnchorElement>('[data-p-store]', p)!; s.href = b.dataset.store || '#'; s.hidden = !b.dataset.store;
  $('[data-p-bar]', p)!.style.width = '0';
  void start();
};

// --- ulubione i oceny, zapisane w tej przeglądarce
type Saved = Record<string, number>;
const load = (k: string): Saved => { try { const v: unknown = JSON.parse(localStorage.getItem(k) ?? '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? (v as Saved) : {}; } catch { return {}; } };
const FAV = 'skz:fav', RATE = 'skz:rate'; // ulubione: czas dodania, oceny: 1-5
const change = (k: string, id: string, v: number) => {
  const all = load(k); if (v) all[id] = v; else delete all[id];
  try { localStorage.setItem(k, JSON.stringify(all)); } catch { toast('Przeglądarka nie pozwala zapisać tej zmiany.'); }
  syncSaved();
};
const syncSaved = () => {
  const fav = load(FAV), rate = load(RATE);
  for (const b of $$('[data-fav]')) b.setAttribute('aria-pressed', String(!!fav[b.dataset.fav!]));
  for (const s of $$('[data-stars]')) { const v = rate[s.dataset.stars!] ?? 0; for (const b of $$('[data-star]', s)) { const n = Number(b.dataset.star); b.classList.toggle('lit', n <= v); b.setAttribute('aria-pressed', String(n === v)); } }
  for (const e of $$('[data-rate]')) { const v = rate[e.dataset.rate!]; e.textContent = v ? String(v) : ''; if (v) { e.setAttribute('role', 'img'); e.setAttribute('aria-label', `Twoja ocena: ${v} z 5`); } else { e.removeAttribute('role'); e.removeAttribute('aria-label'); } }
  for (const e of $$('[data-rate-text]')) { const v = rate[e.dataset.rateText!]; e.textContent = v ? `${v}/5` : 'Oceń'; }
};
window.addEventListener('storage', syncSaved);

const hasNote = (slug: string) => { try { return !!localStorage.getItem(`skz:note:${slug}`); } catch { return false; } };

// Strona „Moje”. Odznaczone rzeczy znikają dopiero po ponownym wejściu, żeby pomyłkę dało się cofnąć.
const setupMine = () => {
  const root = $('[data-mine]'); if (!root) return;
  $('[data-backup]', root)!.hidden = false;
  const fav = load(FAV), rate = load(RATE), idOf = (e: El) => $('[data-fav]', e)!.dataset.fav!;
  let any = false;
  for (const sec of $$('[data-mine-list]', root)) {
    const box = sec.lastElementChild!, on = ([...box.children] as El[]).filter((e) => fav[idOf(e)]).sort((a, b) => fav[idOf(b)] - fav[idOf(a)]);
    for (const e of [...box.children] as El[]) e.hidden = !on.includes(e);
    box.prepend(...on); sec.hidden = !on.length; any ||= on.length > 0;
  }
  const sec = $('[data-mine-songs]', root)!, box = $('.songs', sec)!, chips = $$('[data-show]', sec);
  const rows = ([...box.children] as El[]).map((e) => { const slug = idOf(e).slice(5); return { e, fav: !!fav[idOf(e)], rate: rate[slug] ?? 0, note: hasNote(slug) }; });
  const fits = (r: (typeof rows)[number], k: string) => (k === 'fav' ? r.fav : k === 'rate' ? r.rate > 0 : k === 'note' ? r.note : r.fav || r.rate > 0 || r.note);
  const show = (k: string) => { for (const r of rows) r.e.hidden = !fits(r, k); for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.show === k)); };
  box.append(...[...rows].sort((a, b) => b.rate - a.rate).map((r) => r.e));
  for (const c of chips) { const n = rows.filter((r) => fits(r, c.dataset.show!)).length; $('small', c)!.textContent = String(n); (c as HTMLButtonElement).disabled = !n; c.onclick = () => show(c.dataset.show!); }
  show('all'); sec.hidden = !rows.some((r) => fits(r, 'all')); any ||= !sec.hidden;
  $('[data-mine-empty]', root)!.hidden = any;
};

// Kopia: jeden plik JSON z ulubionymi, ocenami i notatkami.
const NOTE = 'skz:note:';
const say = (t: string) => { const e = $('[data-backup-status]'); if (e) e.textContent = t; };
const summary = (f: number, r: number, n: number) => `ulubione: ${f}, oceny: ${r}, notatki: ${n}`;
const saveBackup = () => {
  const fav = load(FAV), rate = load(RATE), notes: Record<string, string> = {};
  try { for (const k of Object.keys(localStorage)) if (k.startsWith(NOTE)) notes[k.slice(NOTE.length)] = localStorage.getItem(k)!; } catch { say('Przeglądarka blokuje dostęp do zapisanych danych.'); return; }
  const n = [fav, rate, notes].map((o) => Object.keys(o).length);
  if (!n.some(Boolean)) { say('Nie ma jeszcze czego pobrać.'); return; }
  const now = new Date(), day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
  const url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'skz-centrum', version: 1, saved: now.toISOString(), fav, rate, notes }, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = `skz-centrum-${day}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  say(`Plik gotowy (${summary(n[0], n[1], n[2])}).`);
};
const loadBackup = async (file: File) => {
  const obj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.entries(v) : []);
  let d: Record<string, unknown>;
  try { d = JSON.parse(await file.text()); } catch { say('Nie udało się odczytać tego pliku. Nic nie zmieniono.'); return; }
  if (d?.app !== 'skz-centrum') { say('To nie jest kopia z SKZ Centrum. Nic nie zmieniono.'); return; }
  if (d.version !== 1) { say('Ta kopia pochodzi z innej wersji strony. Nic nie zmieniono.'); return; }
  // Przyjmujemy tylko rzeczy, które są na stronie, i poprawne wartości.
  const known = new Set($$('[data-mine] [data-fav]').map((b) => b.dataset.fav!)), song = (s: string) => known.has(`song:${s}`);
  const fav = load(FAV), rate = load(RATE), put: Record<string, string> = {}; let f = 0, r = 0, n = 0;
  for (const [k, v] of obj(d.fav)) if (known.has(k) && typeof v === 'number' && v > 0) { f++; fav[k] ||= v; }
  for (const [k, v] of obj(d.rate)) if (song(k) && [1, 2, 3, 4, 5].includes(v as number)) { r++; rate[k] = v as number; }
  const old: Record<string, string | null> = {};
  try {
    for (const [k, v] of obj(d.notes)) if (song(k) && typeof v === 'string' && v) {
      n++; const mine = localStorage.getItem(NOTE + k) ?? '';
      // Dwie różne notatki zostają obie, jedna pod drugą.
      if (!mine.includes(v)) put[NOTE + k] = !mine || v.includes(mine) ? v : `${mine}\n\n${v}`;
    }
    if (f) put[FAV] = JSON.stringify(fav);
    if (r) put[RATE] = JSON.stringify(rate);
    for (const k of Object.keys(put)) old[k] = localStorage.getItem(k);
    for (const [k, v] of Object.entries(put)) localStorage.setItem(k, v);
  } catch {
    try { for (const [k, v] of Object.entries(old)) if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* pamięć zablokowana */ }
    say('Przeglądarka nie pozwala zapisać tych danych. Nic nie zmieniono.'); return;
  }
  setupMine(); syncSaved();
  say(f + r + n ? `Wczytano (${summary(f, r, n)}).` : 'W tym pliku nie ma nic do wczytania.');
};

// --- filtry list
const setupFilter = () => {
  const root = $('[data-filter]'); if (!root) return;
  const kind = root.dataset.filter!;
  const items = $$('[data-item]', root), input = $<HTMLInputElement>('[data-q]', root)!;
  const member = $<HTMLSelectElement>('[data-m]', root), sort = $<HTMLSelectElement>('[data-s]', root), list = $('[data-list]', root);
  const url = new URL(location.href);
  const chips = $$('[data-g]', root);
  let g = url.searchParams.get('typ') ?? chips[0].dataset.g!;
  if (!chips.some((c) => c.dataset.g === g)) g = chips[0].dataset.g!;
  input.value = url.searchParams.get('q') ?? '';
  if (member) member.value = url.searchParams.get('kto') ?? '';
  if (sort) sort.value = url.searchParams.get('sort') ?? 'az';
  if (member && member.selectedIndex < 0) member.value = '';
  if (sort && sort.selectedIndex < 0) sort.value = 'az';
  const apply = () => {
    const words = fold(input.value).split(/\s+/).filter(Boolean), fav = load(FAV); let n = 0;
    for (const it of items) {
      const d = it.dataset, group = d.group!;
      let ok = words.every((w) => d.text!.includes(w));
      if (g === 'fav') ok &&= !!fav[$('[data-fav]', it)!.dataset.fav!];
      else if (kind === 'releases') ok &&= g === 'main' ? group !== 'wersje' : g === 'jp' ? d.market === 'JP' && group !== 'wersje' : group === g;
      else ok &&= !g || group === g;
      if (member?.value) ok &&= d.members!.split(' ').includes(member.value);
      it.hidden = !ok; if (ok) n++;
    }
    for (const s of $$('[data-section]', root)) s.hidden = !$$('[data-item]', s).some((i) => !i.hidden);
    for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.g === g));
    $('[data-count]', root)!.textContent = String(n); $('[data-empty]', root)!.hidden = n > 0;
    const u = new URL(location.href); const set = (k: string, v: string, def: string) => (v && v !== def ? u.searchParams.set(k, v) : u.searchParams.delete(k));
    set('q', input.value.trim(), ''); set('typ', g, chips[0].dataset.g!); set('kto', member?.value ?? '', ''); set('sort', sort?.value ?? '', 'az');
    if (u.href !== location.href) history.replaceState(history.state, '', u);
  };
  const order = () => { if (!sort || !list) return; const dir = sort.value; const s = [...items], rate = load(RATE), of = (e: El) => rate[$('[data-rate]', e)!.dataset.rate!] ?? 0; if (dir === 'rate') s.sort((a, b) => of(b) - of(a)); else if (dir !== 'az') s.sort((a, b) => (dir === 'new' ? -1 : 1) * a.dataset.date!.localeCompare(b.dataset.date!)); list.append(...s); };
  input.addEventListener('input', apply); member?.addEventListener('change', apply);
  sort?.addEventListener('change', () => { order(); apply(); });
  for (const c of chips) c.addEventListener('click', () => { g = c.dataset.g!; apply(); });
  if (sort && sort.value !== 'az') order();
  apply();
};

// --- półka: przyciski podświetlają wybrane rodzaje, reszta szarzeje
const setupShelf = () => {
  const chips = $$('[data-kind]'); if (!chips.length) return;
  const spines = $$('.spines a'), on = new Set<string>();
  for (const c of chips) c.addEventListener('click', () => {
    const k = c.dataset.kind!;
    if (!k) on.clear(); else if (!on.delete(k)) on.add(k);
    if (on.size === chips.length - 1) on.clear();
    for (const b of chips) b.setAttribute('aria-pressed', String(b.dataset.kind ? on.has(b.dataset.kind) : !on.size));
    for (const s of spines) s.classList.toggle('off', on.size > 0 && !on.has(s.dataset.k!));
  });
};

const setupNote = () => {
  const n = $<HTMLTextAreaElement>('[data-note]'); if (!n) return; const k = `skz:note:${n.dataset.note}`;
  n.value = localStorage.getItem(k) ?? '';
  n.addEventListener('input', () => (n.value ? localStorage.setItem(k, n.value) : localStorage.removeItem(k)));
};

type P = { t: string; p: string; d: string; u: string; c: string; i: string; n: string };
// Losuje piosenkę na stronie głównej: raz przy każdym wejściu (first) i po naciśnięciu przycisku, wtedy zawsze inną.
const draw = (first = false) => {
  const box = $('#draw')!, pool = JSON.parse($('#pool')!.textContent!) as P[]; const now = $('[data-t]', box)!.textContent;
  let x = pool[0]; do x = pool[Math.floor(Math.random() * pool.length)]; while (!first && x.t === now);
  const t = $<HTMLAnchorElement>('[data-t]', box)!; t.textContent = x.t; t.href = x.u;
  $('[data-p]', box)!.textContent = x.p; $('[data-d]', box)!.textContent = x.d; $('[data-n]', box)!.textContent = x.n;
  box.style.setProperty('--tint', x.c); box.style.setProperty('--tint-ink', x.i);
};

document.addEventListener('click', (e) => {
  const t = e.target as Element; const b = t.closest<El>('[data-play]');
  if (b) { play(b); return; }
  if (t.closest('[data-toggle]')) { if (audio().paused) void start(); else audio().pause(); }
  if (t.closest('[data-close]')) { audio().pause(); current = ''; player().hidden = true; sync(); }
  if (t.closest('[data-draw]')) draw();
  const cp = t.closest<El>('[data-copy]')?.dataset.copy; if (cp) navigator.clipboard.writeText(cp).then(() => toast('Adres skopiowany.'), () => toast(`Skopiuj ręcznie: ${cp}`));
  if (t.closest('[data-save]')) saveBackup();
  if (t.closest('[data-load]')) $('[data-file]')!.click();
  const f = t.closest<El>('[data-fav]')?.dataset.fav; if (f) change(FAV, f, load(FAV)[f] ? 0 : Date.now());
  const st = t.closest<El>('[data-star]'); if (st) { const id = st.closest<El>('[data-stars]')!.dataset.stars!, n = Number(st.dataset.star); change(RATE, id, load(RATE)[id] === n ? 0 : n); }
});
document.addEventListener('change', (e) => { const i = e.target; if (i instanceof HTMLInputElement && i.matches('[data-file]') && i.files?.[0]) { void loadBackup(i.files[0]); i.value = ''; } });
document.addEventListener('error', (e) => { const t = e.target; if (t instanceof HTMLImageElement && t.closest('.cover')) t.remove();
  else if (t instanceof HTMLImageElement && !t.dataset.retry && !t.closest('.peek')) { t.dataset.retry = '1'; setTimeout(() => { t.src = t.src; }, 1500); }
}, true);

const peek = (e: Event) => {
  const box = $('#peek'); if (!box) return; const a = (e.target as Element).closest?.<El>('[data-peek]');
  if (!a) { box.classList.remove('show'); return; }
  const im = $<HTMLImageElement>('img', box)!; if (im.src !== a.dataset.peek) im.src = a.dataset.peek!;
  $('b', box)!.textContent = a.textContent!.trim(); $('span', box)!.textContent = a.dataset.info!;
  const r = a.getBoundingClientRect(); const right = r.right + 236 < innerWidth;
  box.style.left = `${right ? r.right + 12 : r.left - 232}px`; box.style.top = `${Math.max(74, Math.min(innerHeight - 310, r.top + 10))}px`; box.classList.add('show');
};
document.addEventListener('pointerover', peek); document.addEventListener('focusin', peek);
document.addEventListener('scroll', () => $('#peek')?.classList.remove('show'), { passive: true });

let bound = false;
document.addEventListener('astro:page-load', () => {
  if ($('#draw')) draw(true);
  if (!bound) {
    bound = true; const a = audio();
    for (const ev of ['play', 'pause', 'ended']) a.addEventListener(ev, sync);
    a.addEventListener('timeupdate', () => { $('[data-p-bar]')!.style.width = `${a.duration ? (a.currentTime / a.duration) * 100 : 0}%`; });
  }
  setupFilter(); setupMine(); setupShelf(); syncSaved(); setupNote(); sync();
});
if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load', () => void navigator.serviceWorker.register(to('/sw.js')).catch(() => {}));
