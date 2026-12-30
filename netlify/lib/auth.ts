import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { CONFIG } from './config';
import { env } from './http';

const secret = () => env('MT_SESSION_SECRET');
const hmac = (value: string) => createHmac('sha256', secret()).update(value).digest('base64url');

// Het e-mailadres wordt nooit opgeslagen, alleen deze code ervan
export const emailHash = (email: string) => hmac('email:' + email.trim().toLowerCase()).slice(0, 32);

export const isEmail = (v: unknown): v is string =>
  typeof v === 'string' && v.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export const newCode = () => String(randomInt(0, 1_000_000)).padStart(6, '0');
export const codeHash = (h: string, code: string) => hmac(`code:${h}:${code}`);

export function makeToken(h: string): string {
  const exp = Date.now() + CONFIG.sessieDagen * 86_400_000;
  const payload = Buffer.from(JSON.stringify({ h, exp })).toString('base64url');
  return `${payload}.${hmac('token:' + payload)}`;
}

export function readToken(req: Request): string | null {
  const auth = req.headers.get('authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '');
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const good = hmac('token:' + payload);
  if (good.length !== sig.length || !timingSafeEqual(Buffer.from(good), Buffer.from(sig))) return null;
  try {
    const { h, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { h: string; exp: number };
    return exp > Date.now() ? h : null;
  } catch {
    return null;
  }
}

export const safeEqual = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
