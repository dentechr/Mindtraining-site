import { CONFIG } from './config';
import { store } from './store';
import { count } from './stats';

// Per gebruiker alleen: de datum en hoeveel vragen er die dag zijn gesteld
export interface UserRecord { day: string; used: number; bonusUsed?: number }
// Extra vragen na een donatie (blijven staan tot ze op zijn)
export interface BonusRecord { left: number; sales: string[] }
// used en total zijn voor het tellertje: gratis plus extra vragen van vandaag samen
export interface Status { used: number; total: number; limit: number; freeLeft: number; bonusLeft: number; canAsk: boolean }
export type Source = 'free' | 'bonus';

const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date());
const users = () => store('chat-users');
const bonus = () => store('chat-bonus');

async function load(h: string): Promise<UserRecord> {
  const r = (await users().get<UserRecord>(h)) || { day: today(), used: 0 };
  if (r.day !== today()) return { day: today(), used: 0, bonusUsed: 0 };
  return { day: r.day, used: r.used, bonusUsed: r.bonusUsed || 0 };
}

async function loadBonus(h: string): Promise<BonusRecord> {
  return (await bonus().get<BonusRecord>(h)) || { left: 0, sales: [] };
}

const statusOf = (r: UserRecord, b: BonusRecord): Status => {
  const limit = CONFIG.gratisVragenPerDag;
  const freeLeft = Math.max(0, limit - r.used);
  const bonusUsed = r.bonusUsed || 0;
  return {
    used: Math.min(r.used, limit) + bonusUsed,
    total: limit + bonusUsed + b.left,
    limit, freeLeft, bonusLeft: b.left, canAsk: freeLeft > 0 || b.left > 0,
  };
};

export async function getStatus(h: string): Promise<Status> {
  return statusOf(await load(h), await loadBonus(h));
}

// Telt één vraag: eerst de gratis vragen van vandaag, daarna de extra vragen
export async function useQuestion(h: string): Promise<{ ok: boolean; status: Status; source?: Source }> {
  const r = await load(h);
  const b = await loadBonus(h);
  let source: Source;
  if (r.used < CONFIG.gratisVragenPerDag) {
    r.used++;
    await users().set(h, r);
    if (r.used === 1) await count('askers');
    source = 'free';
  } else if (b.left > 0) {
    b.left--;
    await bonus().set(h, b);
    r.bonusUsed = (r.bonusUsed || 0) + 1;
    await users().set(h, r);
    source = 'bonus';
  } else {
    return { ok: false, status: statusOf(r, b) };
  }
  await count('questions');
  return { ok: true, status: statusOf(r, b), source };
}

// Bij een fout tellen we de vraag niet mee
export async function refundQuestion(h: string, source: Source = 'free') {
  if (source === 'bonus') {
    const b = await loadBonus(h);
    b.left++;
    await bonus().set(h, b);
    const r = await load(h);
    r.bonusUsed = Math.max(0, (r.bonusUsed || 0) - 1);
    await users().set(h, r);
  } else {
    const r = await load(h);
    r.used = Math.max(0, r.used - 1);
    await users().set(h, r);
  }
  await count('questions', -1);
}

// Extra vragen na een donatie. Elke betaling telt maar één keer.
export async function addBonus(h: string, saleId: string, amount: number): Promise<boolean> {
  const b = await loadBonus(h);
  if (b.sales.includes(saleId)) return false;
  b.left += amount;
  b.sales = [...b.sales, saleId].slice(-50);
  await bonus().set(h, b);
  return true;
}
