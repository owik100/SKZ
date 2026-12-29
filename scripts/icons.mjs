// Rysuje ikony aplikacji: node scripts/icons.mjs. Litery pochodzą z kroju Black Han Sans (licencja OFL).
import fs from 'node:fs'; import sharp from 'sharp';
// Znak ma pole 400 x 290.
const SK = 'M0 278.6L6.5 205.5Q27.6 215.5 44.6 215.5Q53.2 215.5 59.8 214.9Q66.4 214.4 71.6 212.9L71.6 190.8L50.9 187.4Q37 184.8 27.6 178.6Q18.2 172.3 12.5 161.4Q6.9 150.5 4.5 135.2Q2.1 119.9 2.1 99.2Q2.1 70.8 5.2 51.8Q8.2 32.8 14.9 21.2Q21.6 9.6 32.3 4.8Q42.9 0 58.2 0Q88.6 0 113.3 11.1L107.6 81.9Q86.2 75.3 73.3 75.3Q60.5 75.3 51.5 77.5L51.5 99.2L68 102.2Q83.1 105.2 93.2 112Q103.4 118.8 109.6 129.9Q115.8 140.9 118.4 156.1Q121 171.2 121 190.8Q121 218.8 117.2 238Q113.3 257.2 108 267.1Q103.6 275.2 97.1 279.9Q90.6 284.5 83.3 286.7Q76 288.9 68.6 289.4Q61.3 290 55.3 290Q40.4 290 26.6 287Q12.8 284.1 0 278.6ZM185.8 163.9L184.8 163.9L184.8 290L133 290L133 0L184.8 0L184.8 118.3L185.8 118.3Q186 111.4 186.7 105.8Q187.3 100.1 188.4 95.9L213.6 0L269.7 0L230.9 142.3L271 290L214.9 290L188.4 186Q187.3 181.7 186.7 176.3Q186 170.9 185.8 163.9Z';
const Z = 'M400 215.8L344.8 215.8L344.1 213.1L399.1 58L399.1 0L288.4 0L292.4 74.2L338 74.2L338.5 76.9L283 232L283 290L400 290Z';
const svg = (w) => { const k = w / 400, x = (512 - w) / 2, y = (512 - 290 * k) / 2; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#17161f"/><g transform="translate(${x} ${+y.toFixed(1)}) scale(${k})"><path fill="#e9ebef" d="${SK}"/><path fill="#d9541e" d="${Z}"/></g></svg>`; };
const p = (f) => new URL('../public/' + f, import.meta.url);
fs.writeFileSync(p('icon.svg'), svg(440));
// Ikona „maskable” mieści się w kole, do którego Android może ją przyciąć.
for (const [f, s, w] of [['icon-192.png', 192, 400], ['icon-512.png', 512, 400], ['icon-maskable.png', 512, 328]]) fs.writeFileSync(p(f), await sharp(Buffer.from(svg(w)), { density: 144 }).resize(s).png().toBuffer());
