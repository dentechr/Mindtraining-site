// Anonieme tellers voor Kompas: alleen getallen per dag, geen e-mailadressen en geen gesprekken.
import { store } from './store';

export interface DayStats {
  logins: number;      // geslaagde inlogs
  newUsers: number;    // bezoekers die voor het eerst inlogden
  askers: number;      // verschillende bezoekers die die dag een vraag stelden
  questions: number;   // aantal vragen
  crisis: number;      // keren dat de crisishulp werd getoond
  donations: number;   // donaties via Gumroad
}
export type StatKey = keyof DayStats;

const empty = (): DayStats => ({ logins: 0, newUsers: 0, askers: 0, questions: 0, crisis: 0, donations: 0 });
export const statsDay = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date());
const stats = () => store('chat-stats');

// Telt iets op voor vandaag. Een fout hier mag de chat nooit tegenhouden.
export async function count(key: StatKey, by = 1): Promise<void> {
  try {
    const day = statsDay();
    const s = stats();
    const cur = { ...empty(), ...((await s.get<DayStats>(`day-${day}`)) || {}) };
    cur[key] = Math.max(0, cur[key] + by);
    await s.set(`day-${day}`, cur);
    const index = (await s.get<string[]>('index')) || [];
    if (!index.includes(day)) {
      index.push(day);
      await s.set('index', index.slice(-730));
    }
  } catch {
    /* tellen is niet belangrijk genoeg om iets te laten mislukken */
  }
}

// Eerste keer inloggen? Bewaart alleen dat deze (onherkenbare) code al eens langs is geweest.
export async function countLogin(h: string): Promise<void> {
  try {
    const seen = store('chat-seen');
    if (!(await seen.get<{ first: string }>(h))) {
      await seen.set(h, { first: statsDay() });
      await count('newUsers');
    }
  } catch {
    /* zie hierboven */
  }
  await count('logins');
}

export async function readStats(): Promise<{ day: string; s: DayStats }[]> {
  const s = stats();
  const index = ((await s.get<string[]>('index')) || []).slice().sort().reverse();
  return Promise.all(index.map(async (day) => ({ day, s: { ...empty(), ...((await s.get<DayStats>(`day-${day}`)) || {}) } })));
}
