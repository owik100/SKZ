import songsJson from '../data/songs.json';
import releasesJson from '../data/releases.json';
import photosJson from '../data/photos.json';
import membersRaw, { solo as soloRaw } from '../../content/members.mjs';
import bandRaw from '../../content/band.mjs';
import type { ImageMetadata } from 'astro';

export type On = { r: string; ver: string; prev: string; apple: string; ms: number };
export type Song = {
  slug: string; title: string; native: string; pl: string; desc: string; src: '' | 'w' | 'k'; note: string;
  artists: string[]; guests: string[]; members: string[]; kind: 'group' | 'solo' | 'sub'; single: boolean; skz: boolean;
  lyr: string[]; comp: string[]; arr: string[]; year: string; albumWiki: string; on: On[];
  home: string; prev: string; apple: string; ms: number; art: string; color: string; ink: string; date: string;
};
export type Track = { n: number; d: number; name: string; song: string; ver: string; ms: number; prev: string; apple: string };
export type ReleaseType = 'studio' | 'reedycja' | 'kompilacja' | 'ep' | 'mixtape' | 'singleAlbum' | 'singiel' | 'ost' | 'wersja';
export type Release = {
  id: string; slug: string; title: string; name: string; type: ReleaseType; market: string; date: string; blurb: string; artist: string; art: string; apple: string;
  peaks: Record<'KR' | 'JP' | 'US' | 'UK' | 'DE', string> | null; tracks: Track[]; color: string; ink: string;
};
export type Member = {
  slug: string; name: string; hangul: string; full: string; born: string; place: string; roles: string[]; unit: string; alias?: string;
  hero: number; photos: string[]; lead: string; bio: string[]; facts: [string, string][];
};
export type Photo = { id: string; title: string; page: string; lic: string; licUrl: string; artist: string; date: string };

// Kolory z okładek bywają jaskrawe (czysta zieleń, magenta), więc ograniczamy nasycenie w OKLCH i dobieramy czytelny kolor pisma. Gdy żaden nie daje kontrastu 4,5:1, tło jest odrobinę ciemniejsze.
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v: number) => { const x = Math.min(1, Math.max(0, v)); return Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055)); };
export const tame = (hex: string, max = 0.135): { color: string; ink: string } => {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  let L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  const c = Math.hypot(A, B); if (c > max) { A *= max / c; B *= max / c; if (L > 0.8) L = 0.8; }
  for (;; L -= 0.005) {
    const l2 = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m2 = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s2 = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const rgb = [4.0767416621 * l2 - 3.3077115913 * m2 + 0.2309699292 * s2, -1.2684380046 * l2 + 2.6097574011 * m2 - 0.3413193965 * s2, -0.0041960863 * l2 - 0.7034186147 * m2 + 1.707614701 * s2].map(gam);
    const Y = 0.2126 * lin(rgb[0] / 255) + 0.7152 * lin(rgb[1] / 255) + 0.0722 * lin(rgb[2] / 255);
    const white = 1.05 / (Y + 0.05), dark = (Y + 0.05) / 0.0585;
    if (Math.max(white, dark) >= 4.5) return { color: '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join(''), ink: white >= dark ? '#ffffff' : '#17161f' };
  }
};
export const songs = (songsJson as unknown as Song[]).map((s) => ({ ...s, ...tame(s.color), native: s.native.replace(/\s*;\s*/g, ' / ') }));
export const releases = (releasesJson as unknown as Release[]).map((r) => ({ ...r, ...tame(r.color) }));
export const photos = photosJson as Photo[];
export const members = membersRaw as unknown as Member[];
export const solo = soloRaw as unknown as Record<string, [string, string, string][]>;
export const band = bandRaw as {
  intro: string[]; facts: [string, string][]; units: [string, string[], string][]; numbers: [string, string][];
  timeline: [string, string, string][]; tours: [string, string][]; poland: string[]; links: [string, string][];
};

export const songBy = new Map(songs.map((s) => [s.slug, s]));
export const releaseBy = new Map(releases.map((r) => [r.slug, r]));
export const memberBy = new Map(members.map((m) => [m.slug, m]));
export const mainReleases = releases.filter((r) => r.type !== 'wersja');

export const typeName: Record<ReleaseType, string> = {
  studio: 'Album studyjny', reedycja: 'Reedycja', kompilacja: 'Kompilacja', ep: 'EP', mixtape: 'Mixtape',
  singleAlbum: 'Single album', singiel: 'Singiel', ost: 'Ścieżka dźwiękowa', wersja: 'Wersja lub remiks',
};
export const typeGroup = (r: Release) =>
  r.type === 'wersja' ? 'wersje' : ['singiel', 'ost', 'singleAlbum'].includes(r.type) ? 'single' : r.type === 'kompilacja' ? 'kompilacje' : 'albumy';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.jpg', { eager: true });
export const photoSrc = (id: string) => files[`../assets/photos/${id}.jpg`].default;
export const photoBy = new Map(photos.map((p) => [p.id, p]));

const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const MONTHS_N = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
export const datePl = (d: string) => {
  const [y, m, day] = d.split('-');
  if (!m) return y;
  return day ? `${+day} ${MONTHS[+m - 1]} ${y}` : `${MONTHS_N[+m - 1]} ${y}`;
};
export const time = (ms: number) => (ms ? `${Math.floor(ms / 60000)}:${String(Math.round((ms % 60000) / 1000) % 60).padStart(2, '0')}` : '');
export const plural = (n: number, one: string, few: string, many: string) =>
  `${n} ${n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many}`;
export const cover = (art: string, size: number) => art.replace(/\/100x100bb\.jpg$/, `/${size}x${size}bb.webp`);
export const artistLine = (s: Song) => s.artists.join(', ') + (s.guests.length ? `, gościnnie ${s.guests.join(', ')}` : '');
export const performers = (s: Song) => (s.kind === 'group' ? artistLine(s) : s.members.length && s.artists[0] === 'Stray Kids' ? s.members.map((m) => memberBy.get(m)!.name).join(', ') : artistLine(s));
export const fold = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ł/gi, 'l').replace(/[’‘']/g, '').normalize('NFKC').toLowerCase();
export const q = (s: Song) => encodeURIComponent(`${s.artists[0]} ${s.title}`);
// Spotify: wyszukiwanie, więc nowe piosenki i płyty dostają odnośnik same. Wydania szukamy pod oryginalną nazwą (name).
// Dwóch tytułów Spotify nie znajduje pod nazwą z naszej listy.
// Bez końcówki /tracks lub /albums: aplikacja na Androida szuka wtedy słowa „tracks” zamiast tytułu.
const spotifyName: Record<string, string> = { 'You.': 'You. 2018', 'Neverending Story': '끝나지 않을 이야기' };
export const spotify = (name: string) => `https://open.spotify.com/search/${encodeURIComponent(`Stray Kids ${spotifyName[name] ?? name}`)}`;
