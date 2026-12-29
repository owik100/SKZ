// Zostawia w itunes/tracks.json tylko pola, których używa scripts/build-data.mjs.
// Uruchamiaj po każdym pobraniu danych (fetch-tracks, refetch, jpfill): node research/trim.mjs
import fs from 'node:fs';
const file = new URL('itunes/tracks.json', import.meta.url);
const A = ['collectionId', 'collectionName', 'artistName', 'releaseDate', 'artworkUrl100', 'collectionViewUrl'];
const S = ['collectionId', 'discNumber', 'trackNumber', 'trackName', 'trackTimeMillis', 'previewUrl', 'trackViewUrl'];
const d = JSON.parse(fs.readFileSync(file, 'utf8'));
const lines = (l, keys) => l.map((x) => JSON.stringify(Object.fromEntries(keys.filter((k) => x[k] !== undefined).map((k) => [k, x[k]])))).join(',\n');
fs.writeFileSync(file, `{"albums":[\n${lines(d.albums, A)}\n],"songs":[\n${lines(d.songs, S)}\n]}\n`);
console.log(`${d.albums.length} płyt, ${d.songs.length} utworów, ${Math.round(fs.statSync(file).size / 1024)} KB`);
