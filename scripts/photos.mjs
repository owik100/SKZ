// Przygotowuje zdjęcia z research/photos do src/assets/photos (zmniejszone JPG).
import fs from 'node:fs';
import sharp from 'sharp';
const root = new URL('../', import.meta.url);
const list = JSON.parse(fs.readFileSync(new URL('research/photos.json', root), 'utf8'));
await Promise.all(list.map(async (p) => {
  const name = p.file.replace(/^photos\//, '').replace(/\.\w+$/, '');
  const hero = name === 'group-1';
  await sharp(new URL('research/' + p.file, root).pathname.replace(/^\/(\w:)/, '$1')).resize({ width: hero ? 3000 : 1800, height: hero ? undefined : 2000, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 88, mozjpeg: true }).toFile(new URL(`src/assets/photos/${name}.jpg`, root).pathname.replace(/^\/(\w:)/, '$1'));
}));
const credits = list.map((p) => ({ id: p.file.replace(/^photos\//, '').replace(/\.\w+$/, ''), title: p.title.replace(/\.\w+$/, ''), page: p.page, lic: p.lic, licUrl: p.licUrl, artist: p.artist, date: p.date }));
fs.writeFileSync(new URL('src/data/photos.json', root), JSON.stringify(credits, null, 1));
