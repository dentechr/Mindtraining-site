// Gumroad meldt hier elke betaling (instelling "Ping" in Gumroad). Bij een donatie van minstens
// 1 euro krijgt het e-mailadres van de koper extra Kompas-vragen.
// Adres in Gumroad: https://www.mindtraining.info/api/steun-ping?key=JOUW_MT_PING_KEY
import { emailHash, isEmail, safeEqual } from '../lib/auth';
import { CONFIG } from '../lib/config';
import { optionalEnv } from '../lib/http';
import { count } from '../lib/stats';
import { addBonus } from '../lib/usage';

const ok = (msg = 'ok') => new Response(msg, { status: 200, headers: { 'content-type': 'text/plain' } });

export default async (req: Request) => {
  const key = optionalEnv('MT_PING_KEY');
  const given = new URL(req.url).searchParams.get('key') || '';
  if (!key || key.length < 12 || !safeEqual(given, key)) return new Response('Niet gevonden', { status: 404 });
  if (req.method !== 'POST') return ok('alleen POST');

  let form: URLSearchParams;
  try {
    const type = req.headers.get('content-type') || '';
    if (type.includes('application/json')) {
      const j = (await req.json()) as Record<string, unknown>;
      form = new URLSearchParams(Object.entries(j).map(([k, v]) => [k, String(v)]));
    } else {
      form = new URLSearchParams(await req.text());
    }
  } catch {
    return ok('onleesbaar');
  }

  const email = form.get('email') || form.get('purchaser_email') || '';
  const saleId = form.get('sale_id') || form.get('order_number') || '';
  const price = Number(form.get('price') || '0'); // in centen
  const refunded = form.get('refunded') === 'true' || form.get('disputed') === 'true';
  const permalink = form.get('permalink') || form.get('product_permalink') || '';

  // Alleen het steunproduct telt, als je dat in Netlify hebt ingesteld (MT_STEUN_PERMALINK)
  const wanted = optionalEnv('MT_STEUN_PERMALINK');
  if (wanted && !permalink.toLowerCase().includes(wanted.toLowerCase())) return ok('ander product');
  if (refunded || !isEmail(email) || !saleId || !(price >= 100)) return ok('geen extra vragen');

  const added = await addBonus(emailHash(email), saleId, CONFIG.extraVragenPerDonatie);
  if (added) await count('donations');
  return ok(added ? 'extra vragen toegevoegd' : 'al verwerkt');
};

export const config = { path: '/api/steun-ping' };
