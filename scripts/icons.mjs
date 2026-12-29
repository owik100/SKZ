import fs from 'node:fs'; import sharp from 'sharp';
const H = [250, 205, 290, 230, 180, 310, 240, 200], C = ['#e9ebef', '#8d90a3', '#7c1f31', '#e9ebef', '#c9b27a', '#d9541e', '#5d607a', '#e9ebef'];
const svg = (pad) => { const w = (512 - pad * 2 - 7 * 6) / 8, base = 512 - pad - 20, k = (512 - pad * 2 - 30) / 330; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#17161f"/>${H.map((h, i) => `<rect x="${(pad + i * (w + 6)).toFixed(1)}" y="${(base - h * k).toFixed(1)}" width="${w.toFixed(1)}" height="${(h * k).toFixed(1)}" fill="${C[i]}"/>`).join('')}<rect x="${pad}" y="${base + 6}" width="${512 - pad * 2}" height="12" fill="#e9ebef"/></svg>`; };
const p = (f) => new URL('../public/' + f, import.meta.url);
fs.writeFileSync(p('icon.svg'), svg(64));
for (const [f, s, pad] of [['icon-192.png', 192, 64], ['icon-512.png', 512, 64], ['icon-maskable.png', 512, 110]]) fs.writeFileSync(p(f), await sharp(Buffer.from(svg(pad))).resize(s).png().toBuffer());
