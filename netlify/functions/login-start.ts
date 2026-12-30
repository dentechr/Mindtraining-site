// Stap 1 van inloggen: stuurt een code van 6 cijfers naar het e-mailadres.
import { CONFIG } from '../lib/config';
import { codeHash, emailHash, isEmail, newCode } from '../lib/auth';
import { sendCode } from '../lib/email';
import { json, langOf, readJson } from '../lib/http';
import { store } from '../lib/store';

interface CodeRecord { hash: string; exp: number; tries: number; sent: number[] }

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = await readJson<{ email?: string; lang?: string; consent?: boolean }>(req);
  if (!body?.consent) return json({ error: 'consent' }, 400);
  if (!isEmail(body.email)) return json({ error: 'email' }, 400);
  const email = body.email.trim();
  const lang = langOf(body.lang);
  const h = emailHash(email);
  const codes = store('chat-codes');
  const prev = await codes.get<CodeRecord>(h);
  const sent = (prev?.sent || []).filter((t) => t > Date.now() - 3_600_000);
  if (sent.length >= CONFIG.maxCodesPerUur) return json({ error: 'too_many' }, 429);

  const code = newCode();
  await codes.set(h, { hash: codeHash(h, code), exp: Date.now() + CONFIG.codeGeldigMinuten * 60_000, tries: 0, sent: [...sent, Date.now()] });
  try {
    await sendCode(email, code, lang);
  } catch (e) {
    console.error('Code versturen mislukt', e);
    return json({ error: 'send_failed' }, 502);
  }
  return json({ ok: true });
};

export const config = { path: '/api/login-start' };
