// Przed budowaniem: wycina z fontów tylko znaki użyte na stronie i zapisuje src/assets/fonts/ oraz src/styles/fonts.css.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import subset from 'subset-font';
const root = fileURLToPath(new URL('../', import.meta.url)), out = path.join(root, 'src/assets/fonts');
const read = (dir) => fs.readdirSync(path.join(root, dir), { recursive: true, withFileTypes: true }).filter((d) => d.isFile() && /\.(mjs|json|astro|ts)$/.test(d.name)).map((d) => fs.readFileSync(path.join(d.parentPath, d.name), 'utf8')).join('');
// Polskie litery są zawsze, bo można je wpisać w notatce i w wyszukiwarce.
const used = [...new Set(read('content') + read('src') + 'ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„”–—…')].sort();
const inRange = (range) => { const rs = range.split(',').map((x) => x.trim().slice(2).split('-').map((v) => parseInt(v, 16))); return (c) => rs.some(([a, b = a]) => c.codePointAt(0) >= a && c.codePointAt(0) <= b); };
const hex = (chars) => chars.map((c) => 'U+' + c.codePointAt(0).toString(16).toUpperCase()).join(', ');
const face = (family, weight, stretch, url, range) => `@font-face { font-family: '${family}'; font-style: normal; font-display: swap; font-weight: ${weight};${stretch ? ` font-stretch: ${stretch};` : ''} src: url('${url}') format('woff2'); unicode-range: ${range}; }\n`;
const pkg = (p) => path.join(root, 'node_modules', p);
fs.mkdirSync(out, { recursive: true });
const cut = async (file, name, chars) => { const b = await subset(fs.readFileSync(file), chars.join(''), { targetFormat: 'woff2' }); fs.writeFileSync(path.join(out, name), b); console.log(`${name}: ${chars.length} znaków, ${(b.length / 1024).toFixed(1)} KB`); return `../assets/fonts/${name}`; };

let css = '/* Plik tworzy scripts/fonts.mjs. Nie edytuj ręcznie. */\n';
// Archivo: część łacińska w całości, z pozostałych tylko użyte znaki.
const A = '@fontsource-variable/archivo', parts = [...fs.readFileSync(pkg(`${A}/wdth.css`), 'utf8').matchAll(/files\/archivo-([\w-]+?)-wdth-normal\.woff2[\s\S]*?unicode-range:\s*([^;]+);/g)].map((m) => ({ id: m[1], range: m[2] }));
const latin = parts.find((p) => p.id === 'latin'); if (!latin) throw new Error('Archivo: brak części łacińskiej');
const add = (url, range) => { css += face('Archivo Variable', '100 900', '62% 125%', url, range); };
add(`${A}/files/archivo-latin-wdth-normal.woff2`, latin.range);
let left = used.filter((c) => !inRange(latin.range)(c));
for (const p of parts) { if (p === latin) continue; const has = inRange(p.range), chars = left.filter(has); left = left.filter((c) => !has(c)); if (chars.length) add(await cut(pkg(`${A}/files/archivo-${p.id}-wdth-normal.woff2`), `archivo-${p.id}.woff2`, chars), hex(chars)); }
// Black Han Sans: koreańskie nazwy i tytuły.
const B = '@fontsource/black-han-sans', ko = used.filter((c) => /\p{Script=Hangul}/u.test(c));
css += face('Black Han Sans', 400, '', `${B}/files/black-han-sans-latin-400-normal.woff2`, fs.readFileSync(pkg(`${B}/latin-400.css`), 'utf8').match(/unicode-range:\s*([^;]+);/)[1]);
css += face('Black Han Sans', 400, '', await cut(pkg(`${B}/files/black-han-sans-korean-400-normal.woff2`), 'black-han-sans-ko.woff2', ko), hex(ko));
fs.writeFileSync(path.join(root, 'src/styles/fonts.css'), css);
