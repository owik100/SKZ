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
    const words = fold(input.value).split(/\s+/).filter(Boolean); let n = 0;
    for (const it of items) {
      const d = it.dataset, group = d.group!;
      let ok = words.every((w) => d.text!.includes(w));
      if (kind === 'releases') ok &&= g === 'main' ? group !== 'wersje' : g === 'jp' ? d.market === 'JP' && group !== 'wersje' : group === g;
      else { ok &&= !g || group === g; if (member?.value) ok &&= d.members!.split(' ').includes(member.value); }
      it.hidden = !ok; if (ok) n++;
    }
    for (const s of $$('[data-section]', root)) s.hidden = !$$('[data-item]', s).some((i) => !i.hidden);
    for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.g === g));
    $('[data-count]', root)!.textContent = String(n); $('[data-empty]', root)!.hidden = n > 0;
    const u = new URL(location.href); const set = (k: string, v: string, def: string) => (v && v !== def ? u.searchParams.set(k, v) : u.searchParams.delete(k));
    set('q', input.value.trim(), ''); set('typ', g, chips[0].dataset.g!); set('kto', member?.value ?? '', ''); set('sort', sort?.value ?? '', 'az');
    if (u.href !== location.href) history.replaceState(history.state, '', u);
  };
  const order = () => { if (!sort || !list) return; const dir = sort.value; const s = [...items]; if (dir !== 'az') s.sort((a, b) => (dir === 'new' ? -1 : 1) * a.dataset.date!.localeCompare(b.dataset.date!)); list.append(...s); };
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
const draw = () => {
  const box = $('#draw')!, pool = JSON.parse($('#pool')!.textContent!) as P[]; const now = $('[data-t]', box)!.textContent;
  let x = pool[0]; do x = pool[Math.floor(Math.random() * pool.length)]; while (x.t === now);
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
});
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
  if (!bound) {
    bound = true; const a = audio();
    for (const ev of ['play', 'pause', 'ended']) a.addEventListener(ev, sync);
    a.addEventListener('timeupdate', () => { $('[data-p-bar]')!.style.width = `${a.duration ? (a.currentTime / a.duration) * 100 : 0}%`; });
  }
  setupFilter(); setupShelf(); setupNote(); sync();
});
if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load', () => void navigator.serviceWorker.register(to('/sw.js')).catch(() => {}));
