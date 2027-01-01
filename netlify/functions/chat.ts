// De chat zelf: controleert inlog en limiet, zoekt in de kennisbank en laat Claude antwoorden.
import Anthropic from '@anthropic-ai/sdk';
import { CONFIG } from '../lib/config';
import { readToken } from '../lib/auth';
import { isCrisis } from '../lib/crisis';
import { env, json, langOf, readJson } from '../lib/http';
import { queryPrompt, systemPrompt } from '../lib/prompt';
import { search } from '../lib/search';
import { refundQuestion, useQuestion } from '../lib/usage';
import { count } from '../lib/stats';

interface Msg { role: 'user' | 'assistant'; content: string }

function cleanMessages(raw: unknown): Msg[] | null {
  if (!Array.isArray(raw) || !raw.length) return null;
  const msgs = raw
    .filter((m): m is Msg => !!m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim() !== '')
    .map((m) => ({ role: m.role, content: m.content.slice(0, m.role === 'user' ? CONFIG.maxBerichtTekens : 4000) }))
    .slice(-CONFIG.geschiedenisBerichten);
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  return msgs.length && msgs[msgs.length - 1].role === 'user' ? msgs : null;
}

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const h = readToken(req);
  if (!h) return json({ error: 'login' }, 401);
  const body = await readJson<{ messages?: unknown; lang?: string }>(req);
  const lang = langOf(body?.lang);
  const rawLast = Array.isArray(body?.messages) ? (body!.messages as Msg[]).at(-1)?.content : '';
  if (typeof rawLast === 'string' && rawLast.length > CONFIG.maxBerichtTekens) return json({ error: 'too_long', max: CONFIG.maxBerichtTekens }, 400);
  const messages = cleanMessages(body?.messages);
  if (!messages) return json({ error: 'messages' }, 400);
  const question = messages[messages.length - 1].content;

  // Veiligheid eerst: bij een duidelijk crisissignaal geen coaching en geen kosten
  if (isCrisis(question)) {
    await count('crisis');
    return json({ crisis: true });
  }

  const use = await useQuestion(h);
  if (!use.ok) return json({ error: 'limit', status: use.status }, 402);

  const client = new Anthropic({ apiKey: env('ANTHROPIC_API_KEY') });

  // Zoekwoorden maken (Haiku, goedkoop). Lukt dat niet, dan zoeken we op de vraag zelf.
  let terms = question;
  try {
    const ctx = messages.slice(-4).map((m) => `${m.role === 'user' ? 'Bezoeker' : 'Assistent'}: ${m.content}`).join('\n');
    const r = await client.messages.create({
      model: CONFIG.zoekModel,
      max_tokens: 60,
      system: queryPrompt,
      messages: [{ role: 'user', content: ctx }],
    });
    const t = r.content.map((b) => (b.type === 'text' ? b.text : '')).join(' ').trim();
    if (t) terms = `${t} ${question}`;
  } catch (e) {
    console.warn('Zoekwoorden maken mislukt, zoek op de vraag zelf', e);
  }
  const chunks = search(terms, CONFIG.aantalStukken);

  const enc = new TextEncoder();
  let sentAny = false;
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const s = client.messages.stream({
          model: CONFIG.model,
          max_tokens: CONFIG.maxAntwoordTokens,
          system: systemPrompt(chunks, lang, messages.filter((m) => m.role === 'user').length),
          messages,
        });
        for await (const ev of s) {
          if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') {
            sentAny = true;
            controller.enqueue(enc.encode(ev.delta.text));
          }
        }
      } catch (e) {
        console.error('Claude-fout', e);
        if (!sentAny) await refundQuestion(h, use.source);
        controller.enqueue(enc.encode('\n[[FOUT]]'));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'x-mt-status': JSON.stringify(use.status),
    },
  });
};

export const config = { path: '/api/chat' };
