import raw from '../../content/news.mjs';
import { photoBy, releaseBy } from './data';
export type News = {
  id: string; date: string; title: string; text: string; sources: [string, string][];
  list?: [string, string][]; links?: [string, string][]; release?: string; photo?: string;
};
// Od najnowszych; przy tej samej dacie decyduje kolejność w pliku.
export const news = [...(raw as unknown as News[])].sort((a, b) => b.date.localeCompare(a.date));

// Błąd we wpisie zatrzymuje budowanie, zamiast trafić na stronę i do czytników.
const seen = new Set<string>();
for (const n of news) {
  const bad = (why: string) => { throw new Error(`content/news.mjs, wpis „${n.id}”: ${why}`); };
  if (!/^[a-z0-9-]+$/.test(n.id) || seen.has(n.id)) bad('id jest błędne albo się powtarza');
  seen.add(n.id);
  const d = new Date(`${n.date}T00:00:00Z`);
  if (Number.isNaN(+d) || d.toISOString().slice(0, 10) !== n.date) bad(`błędna data ${n.date}`);
  if (!n.title || !n.text) bad('brak tytułu albo treści');
  if (!n.sources?.length || n.sources.some(([, u]) => !u?.startsWith('https://'))) bad('brak źródła z adresem https');
  if (n.release && !releaseBy.has(n.release)) bad(`nie ma wydania ${n.release}`);
  if (n.photo && !photoBy.has(n.photo)) bad(`nie ma zdjęcia ${n.photo}`);
}
