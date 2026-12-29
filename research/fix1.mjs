import fs from 'node:fs';
const ed=(p,...r)=>{let s=fs.readFileSync(p,'utf8');for(const [a,b] of r){if(!s.includes(a)){console.log('BRAK',p,a.slice(0,60));continue}s=s.replace(a,()=>b)}fs.writeFileSync(p,s)};
ed('src/styles/global.css',
["font-size: 16.6vw; font-weight: 900;","font-size: calc((100cqw - 2 * var(--pad)) / 5.98); font-weight: 900;"],
[".hero-b {",".hero { container-type: inline-size; }\n.hero-b {"],
[".yr { flex: 1 1 0; min-width: 0; }",".yr { flex: 1 1 0; min-width: 40px; }"],
[".spines a { flex: 1 1 0; min-width: 0;",".spines a { flex: 1 1 0; min-width: 0; max-width: 60px;"],
["display: flex; align-items: center; padding: 12px 0; overflow","display: flex; padding: 14px 0; overflow"],
["margin: auto auto auto; max-height","margin: 0 auto; max-height"],
["flex-grow: 2.2; transform: translateY(-10px);","flex-grow: 1.8; transform: translateY(-10px);"],
[".grid { display: grid;",".peek { position: fixed; z-index: 15; width: 220px; pointer-events: none; background: var(--ink); color: #fff; padding: 10px; opacity: 0; transition: opacity .15s; }\n.peek.show { opacity: 1; } .peek img { width: 200px; height: 200px; object-fit: cover; background: #33323e; } .peek b { display: block; margin-top: 10px; font-weight: 750; font-stretch: 85%; font-size: 1.1rem; line-height: 1.15; } .peek span { font-size: .88rem; color: #c3c2cd; }\n@media (hover: none) { .peek { display: none; } }\n\n.grid { display: grid;"]);
ed('src/pages/index.astro',
["title={`${r.title}, ${typeName[r.type]}`}>","aria-label={`${r.title}, ${typeName[r.type]}, ${r.date.slice(0, 4)}`} data-peek={cover(r.art, 400)} data-info={`${typeName[r.type]}, ${datePl(r.date)}`}>"],
["typeName, plural }","typeName, plural, cover, datePl }"],
["  <section class=\"wrap\">\n    <div class=\"head\"><h2>Najnowsze","  <div class=\"peek\" id=\"peek\" aria-hidden=\"true\"><img alt=\"\" width=\"200\" height=\"200\" crossorigin=\"anonymous\" /><b></b><span></span></div>\n\n  <section class=\"wrap\">\n    <div class=\"head\"><h2>Najnowsze"]);
ed('src/lib/data.ts',
["export const songs = songsJson as unknown as Song[];",`// Kolory z okładek bywają jaskrawe (czysta zieleń, magenta), więc ograniczamy nasycenie w OKLCH i dobieramy czytelny kolor pisma.
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v: number) => { const x = Math.min(1, Math.max(0, v)); return Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055)); };
export const tame = (hex: string, max = 0.135): { color: string; ink: string } => {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  let L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  const c = Math.hypot(A, B); if (c > max) { A *= max / c; B *= max / c; if (L > 0.8) L = 0.8; }
  const l2 = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m2 = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s2 = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const rgb = [4.0767416621 * l2 - 3.3077115913 * m2 + 0.2309699292 * s2, -1.2684380046 * l2 + 2.6097574011 * m2 - 0.3413193965 * s2, -0.0041960863 * l2 - 0.7034186147 * m2 + 1.707614701 * s2].map(gam);
  const Y = 0.2126 * lin(rgb[0] / 255) + 0.7152 * lin(rgb[1] / 255) + 0.0722 * lin(rgb[2] / 255);
  return { color: '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join(''), ink: 1.05 / (Y + 0.05) >= (Y + 0.05) / 0.0585 ? '#ffffff' : '#17161f' };
};
export const songs = (songsJson as unknown as Song[]).map((s) => ({ ...s, ...tame(s.color) }));`],
["export const releases = releasesJson as unknown as Release[];","export const releases = (releasesJson as unknown as Release[]).map((r) => ({ ...r, ...tame(r.color) }));"]);
ed('src/scripts/app.ts',["let bound = false;",`const peek = (e: Event) => {
  const box = $('#peek'); if (!box) return; const a = (e.target as Element).closest?.<El>('[data-peek]');
  if (!a) { box.classList.remove('show'); return; }
  const im = $<HTMLImageElement>('img', box)!; if (im.src !== a.dataset.peek) im.src = a.dataset.peek!;
  $('b', box)!.textContent = a.textContent!.trim(); $('span', box)!.textContent = a.dataset.info!;
  const r = a.getBoundingClientRect(); const right = r.right + 236 < innerWidth;
  box.style.left = \`\${right ? r.right + 12 : r.left - 232}px\`; box.style.top = \`\${Math.max(74, Math.min(innerHeight - 310, r.top + 10))}px\`; box.classList.add('show');
};
document.addEventListener('pointerover', peek); document.addEventListener('focusin', peek);
document.addEventListener('scroll', () => $('#peek')?.classList.remove('show'), { passive: true });

let bound = false;`]);
