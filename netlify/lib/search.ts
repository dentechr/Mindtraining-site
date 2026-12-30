// Eenvoudige trefwoordenzoeker (BM25) over de kennisbank. Geen externe dienst nodig.
import kb from './kennisbank.json';

export interface Chunk { id: string; title: string; source: string; heading: string; text: string }

const STOP = new Set(('de het een en van ik je jij u te dat die dit is in op aan met voor niet zijn er maar om als ook bij dan nog wat wel '
  + 'naar of uit hoe hij zij we wij mijn jouw zo heb hebt heeft kan kun kunt wil wilt word wordt was waren door over tot meer veel '
  + 'the a an and of to in is it that for on with as are be this you your my me i how what do does can at or by from').split(' '));

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const stem = (w: string) => (w.length > 5 ? w.replace(/(heden|heid|ingen|ing|en|e|s)$/, '') : w);
export const tokens = (s: string) => norm(s).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);

const chunks = kb as Chunk[];
const docs = chunks.map((c) => tokens(`${c.title} ${c.heading} ${c.heading} ${c.text}`));
const avg = docs.reduce((a, d) => a + d.length, 0) / Math.max(1, docs.length);
const df = new Map<string, number>();
docs.forEach((d) => new Set(d).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));

export function search(query: string, n: number): Chunk[] {
  const q = [...new Set(tokens(query))];
  if (!q.length) return [];
  const N = docs.length;
  const scored = docs.map((d, i) => {
    let score = 0;
    for (const t of q) {
      const f = d.filter((x) => x === t).length;
      if (!f) continue;
      const idf = Math.log(1 + (N - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5));
      score += (idf * (f * 2.2)) / (f + 1.2 * (0.25 + 0.75 * (d.length / avg)));
    }
    return { i, score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, n).map((s) => chunks[s.i]);
}

export const kennisbankSize = () => chunks.length;
