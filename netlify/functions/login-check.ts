// Stap 2 van inloggen: controleert de code en geeft een inlogsleutel terug.
import { CONFIG } from '../lib/config';
import { codeHash, emailHash, isEmail, makeToken, safeEqual } from '../lib/auth';
import { json, readJson } from '../lib/http';
import { store } from '../lib/store';
import { getStatus } from '../lib/usage';
import { countLogin } from '../lib/stats';

interface CodeRecord { hash: string; exp: number; tries: number; sent: number[] }

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = await readJson<{ email?: string; code?: string }>(req);
  if (!isEmail(body?.email) || typeof body?.code !== 'string' || !/^\d{6}$/.test(body.code.trim())) return json({ error: 'code' }, 400);
  const h = emailHash(body.email);
  const codes = store('chat-codes');
  const rec = await codes.get<CodeRecord>(h);
  if (!rec || rec.exp < Date.now() || !rec.hash) return json({ error: 'expired' }, 400);
  if (rec.tries >= CONFIG.maxCodePogingen) return json({ error: 'too_many' }, 429);
  if (!safeEqual(rec.hash, codeHash(h, body.code.trim()))) {
    await codes.set(h, { ...rec, tries: rec.tries + 1 });
    return json({ error: 'code' }, 400);
  }
  await codes.set(h, { ...rec, hash: '', exp: 0 }); // code is maar één keer bruikbaar
  await countLogin(h);
  return json({ token: makeToken(h), status: await getStatus(h) });
};

export const config = { path: '/api/login-check' };
