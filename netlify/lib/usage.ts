import { CONFIG } from './config';
import { store } from './store';
import { count } from './stats';

// Per gebruiker alleen: de datum en hoeveel vragen er die dag zijn gesteld
export interface UserRecord { day: string; used: number }
export interface Status { freeLeft: number; canAsk: boolean }

const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date());
const users = () => store('chat-users');

async function load(h: string): Promise<UserRecord> {
  const r = (await users().get<UserRecord>(h)) || { day: today(), used: 0 };
  if (r.day !== today()) return { day: today(), used: 0 };
  return { day: r.day, used: r.used };
}

const statusOf = (r: UserRecord): Status => {
  const freeLeft = Math.max(0, CONFIG.gratisVragenPerDag - r.used);
  return { freeLeft, canAsk: freeLeft > 0 };
};

export async function getStatus(h: string): Promise<Status> {
  return statusOf(await load(h));
}

// Telt één vraag
export async function useQuestion(h: string): Promise<{ ok: boolean; status: Status }> {
  const r = await load(h);
  if (!statusOf(r).canAsk) return { ok: false, status: statusOf(r) };
  r.used++;
  await users().set(h, r);
  if (r.used === 1) await count('askers');
  await count('questions');
  return { ok: true, status: statusOf(r) };
}

// Bij een fout tellen we de vraag niet mee
export async function refundQuestion(h: string) {
  const r = await load(h);
  r.used = Math.max(0, r.used - 1);
  await users().set(h, r);
  await count('questions', -1);
}
