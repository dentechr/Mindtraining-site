// Overzicht voor Dennis: hoeveel mensen Kompas gebruiken. Alleen te openen met de geheime sleutel
// uit MT_STATS_KEY, bijvoorbeeld https://www.mindtraining.info/api/stats?key=JOUWSLEUTEL
import { safeEqual } from '../lib/auth';
import { optionalEnv } from '../lib/http';
import { readStats, type DayStats } from '../lib/stats';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

function sum(rows: { day: string; s: DayStats }[], from?: string) {
  const t = { logins: 0, newUsers: 0, askers: 0, questions: 0, crisis: 0, donations: 0 };
  for (const r of rows) {
    if (from && r.day < from) continue;
    for (const k of Object.keys(t) as (keyof typeof t)[]) t[k] += r.s[k];
  }
  return t;
}

const daysAgo = (n: number) => {
  const d = new Date(Date.now() - n * 86400000);
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(d);
};

export default async (req: Request) => {
  const key = optionalEnv('MT_STATS_KEY');
  const given = new URL(req.url).searchParams.get('key') || '';
  if (!key || key.length < 12 || !safeEqual(given, key)) {
    return new Response('Niet gevonden', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }

  const rows = await readStats();
  const blocks = [
    ['Laatste 7 dagen', sum(rows, daysAgo(6))],
    ['Laatste 30 dagen', sum(rows, daysAgo(29))],
    ['Sinds de start', sum(rows)],
  ] as const;

  const card = (title: string, t: ReturnType<typeof sum>) => `
    <section class="card"><h2>${title}</h2>
      <div class="big">${t.newUsers}</div><div class="lbl">nieuwe bezoekers</div>
      <ul><li><b>${t.logins}</b> keer ingelogd</li><li><b>${t.questions}</b> vragen gesteld</li>
      <li><b>${t.crisis}</b> keer crisishulp getoond</li><li><b>${t.donations}</b> donaties</li></ul></section>`;

  const table = rows.slice(0, 90).map((r) => `<tr><td>${esc(r.day)}</td><td>${r.s.newUsers}</td><td>${r.s.logins}</td><td>${r.s.askers}</td><td>${r.s.questions}</td><td>${r.s.crisis}</td><td>${r.s.donations}</td></tr>`).join('');

  const html = `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Kompas, gebruik</title>
<style>
body{margin:0;background:#152B55;color:#F3EFE6;font:16px/1.5 Inter,system-ui,sans-serif;padding:32px 20px}
main{max-width:960px;margin:0 auto}h1{font-family:'Cormorant Garamond',Georgia,serif;font-size:40px;margin:0 0 4px}
p.sub{color:rgba(243,239,230,.7);margin:0 0 28px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
.card{background:#1E3C72;border:1px solid rgba(255,211,122,.35);border-radius:20px;padding:20px}.card h2{margin:0 0 8px;font-size:15px;color:#FFD37A;font-weight:600}
.big{font-size:44px;font-weight:700;line-height:1}.lbl{color:rgba(243,239,230,.7);margin-bottom:10px}ul{margin:0;padding-left:18px}
table{width:100%;border-collapse:collapse;margin-top:32px;background:#1E3C72;border-radius:16px;overflow:hidden}
th,td{padding:10px 12px;text-align:right;border-bottom:1px solid rgba(255,255,255,.08)}th:first-child,td:first-child{text-align:left}
th{color:#FFD37A;font-weight:600;font-size:14px}.note{color:rgba(243,239,230,.6);font-size:14px;margin-top:16px}
</style></head><body><main>
<h1>Kompas, gebruik</h1><p class="sub">Alleen getallen, geen e-mailadressen of gesprekken. Bijgewerkt ${esc(new Date().toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam' }))}.</p>
<div class="grid">${blocks.map(([t, v]) => card(t, v)).join('')}</div>
<table><thead><tr><th>Dag</th><th>Nieuw</th><th>Ingelogd</th><th>Vragenstellers</th><th>Vragen</th><th>Crisis</th><th>Donaties</th></tr></thead>
<tbody>${table || '<tr><td colspan="7">Nog geen gebruik geteld.</td></tr>'}</tbody></table>
<p class="note">Nieuw = voor het eerst ingelogd. Vragenstellers = verschillende bezoekers die die dag minstens één vraag stelden. De telling begint vanaf het moment dat deze teller online staat.</p>
</main></body></html>`;

  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
};

export const config = { path: '/api/stats' };
