// Opisy strony dla wyszukiwarek i podglądów linków.
import { to } from './url';
import { band, datePl, members, performers, photoSrc, songBy, typeName, type Member, type Release, type Song } from './data';
import { getImage } from 'astro:assets';

export type Crumb = [name: string, path: string];
export type Json = Record<string, unknown>;
const site = import.meta.env.SITE;
export const abs = (path: string) => new URL(to(path), site).href;
// Skraca opis do długości, którą Google zwykle pokazuje w całości; tnie na granicy słowa.
export const clip = (s: string, max = 165) => (s.length <= max ? s : s.slice(0, max - 1).replace(/[\s,.;:„(]+\S*$/, '') + '…');
const iso = (ms: number) => `PT${Math.floor(ms / 60000)}M${Math.round((ms % 60000) / 1000)}S`;
const low = (s: string) => (/^[A-ZŚ]{2}/.test(s) ? s : s[0].toLowerCase() + s.slice(1));

// Obrazek podglądu ze zdjęcia: szeroki 1200×630, a dla portretu kwadrat, żeby nie uciąć twarzy. Tylko te pliki są w formacie JPG, tryb offline je pomija.
export const share = async (photo = 'group-1', square = false) => {
  const im = await getImage({ src: photoSrc(photo), width: square ? 900 : 1200, height: square ? 900 : 630, fit: 'cover', position: 'top', format: 'jpg', quality: 80 });
  return new URL(im.src, site).href;
};
// Bez okładki zostaje domyślne zdjęcie zespołu.
export const shareCover = (art: string) => art.replace(/\/100x100bb\.jpg$/, '/600x600bb.jpg') || undefined;

const group: Json = { '@type': 'MusicGroup', '@id': `${abs('/zespol/')}#zespol`, name: 'Stray Kids' };
export const homeLd = (): Json[] => [
  { '@type': 'WebSite', name: 'SKZ Centrum', url: abs('/'), inLanguage: 'pl' },
];
export const groupLd = (): Json[] => [{
  ...group, alternateName: ['SKZ', '스트레이 키즈'], url: abs('/zespol/'), genre: 'K-pop',
  member: members.map((m) => ({ '@type': 'Person', name: m.name, url: abs(`/czlonkowie/${m.slug}/`) })),
  sameAs: ['https://en.wikipedia.org/wiki/Stray_Kids', ...band.links.map(([, u]) => u)],
}];

export const memberSeo = (m: Member) => ({
  title: `${m.name} ze Stray Kids: biografia i solowe piosenki`,
  description: clip(`${m.name} (${m.hangul}) ze Stray Kids, ur. ${datePl(m.born)}. ${m.lead} Biografia, role w zespole i solowe piosenki.`),
  ld: [{ '@type': 'Person', name: m.name, alternateName: m.hangul, birthDate: m.born, url: abs(`/czlonkowie/${m.slug}/`), memberOf: group }] as Json[],
});

export const songSeo = (s: Song) => {
  const by = s.kind === 'group' ? s.artists.join(', ') : performers(s), who = by.includes('Stray Kids') ? by : `${by}, Stray Kids`;
  const same = s.pl === s.title;
  return {
    title: `${s.title} (${s.kind === 'group' ? 'Stray Kids' : who}): ${same ? 'opis, autorzy i wydania' : s.desc ? 'opis i tłumaczenie tytułu' : 'tłumaczenie tytułu, autorzy i wydania'}`,
    description: clip(`„${s.title}” (${who}, ${s.year})${same ? '' : ` po polsku: „${s.pl}”`}. ${s.desc || 'Polski tytuł, autorzy słów i muzyki oraz płyty, na których jest ta piosenka.'}`),
    ld: [{
      '@type': 'MusicRecording', name: s.title, url: abs(`/piosenki/${s.slug}/`), ...(s.native && { alternateName: s.native }), ...(s.ms > 0 && { duration: iso(s.ms) }),
      byArtist: s.kind === 'group' ? s.artists.map((a) => (a === 'Stray Kids' ? group : { '@type': 'MusicGroup', name: a })) : s.members.map((slug) => ({ '@type': 'Person', name: members.find((m) => m.slug === slug)!.name })),
    }] as Json[],
  };
};

export const releaseSeo = (r: Release) => {
  const type = low(typeName[r.type]), year = r.date.slice(0, 4), names = [...new Set(r.tracks.map((t) => t.name))];
  return {
    title: `${r.title}, ${type} Stray Kids (${year}): lista utworów`,
    description: clip(`${r.title}: ${type}, ${datePl(r.date)}. ${r.blurb ? r.blurb + ' ' : ''}Utwory: ${names.slice(0, 6).join(', ')}.`),
    ld: [{
      '@type': 'MusicAlbum', name: r.title, url: abs(`/wydania/${r.slug}/`), datePublished: r.date, image: shareCover(r.art), numTracks: r.tracks.length,
      byArtist: r.artist === 'Różni wykonawcy' ? { '@type': 'MusicGroup', name: r.artist } : r.artist === 'Stray Kids' ? group : { '@type': 'MusicGroup', name: r.artist },
      track: r.tracks.filter((t) => songBy.has(t.song)).map((t) => ({ '@type': 'MusicRecording', name: t.name, url: abs(`/piosenki/${t.song}/`) })),
    }] as Json[],
  };
};
