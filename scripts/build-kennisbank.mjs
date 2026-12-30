// Knipt alle teksten in de map kennisbank/ op in stukken van ongeveer 350 woorden
// en schrijft ze naar netlify/lib/kennisbank.json. Draait automatisch bij elke build.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'kennisbank';
const OUT = 'netlify/lib/kennisbank.json';
const MAX_WORDS = 350;

const words = (s) => s.split(/\s+/).filter(Boolean).length;
const chunks = [];

for (const file of readdirSync(DIR).sort()) {
  if (!file.endsWith('.md') || file.startsWith('_') || file.toUpperCase().startsWith('LEESMIJ')) continue;
  let text = readFileSync(join(DIR, file), 'utf8').replace(/\r\n/g, '\n');
  let title = file.replace(/\.md$/, '');
  let source = '';
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (fm) {
    for (const line of fm[1].split('\n')) {
      const [k, ...v] = line.split(':');
      if (k.trim() === 'titel') title = v.join(':').trim();
      if (k.trim() === 'bron') source = v.join(':').trim();
    }
    text = text.slice(fm[0].length);
  }
  // Opdelen per kopje, daarna per alinea tot ongeveer MAX_WORDS
  const sections = text.split(/\n(?=#{1,3} )/);
  for (const sec of sections) {
    const m = sec.match(/^#{1,3} (.+)\n/);
    const heading = m ? m[1].trim() : '';
    const body = (m ? sec.slice(m[0].length) : sec).trim();
    if (!body) continue;
    let buf = [];
    const flush = () => {
      if (!buf.length) return;
      chunks.push({ id: `${file.replace(/\.md$/, '')}#${chunks.length}`, title, source, heading, text: buf.join('\n\n') });
      buf = [];
    };
    for (const para of body.split(/\n\s*\n/)) {
      if (buf.length && words(buf.join(' ')) + words(para) > MAX_WORDS) flush();
      buf.push(para.trim());
    }
    flush();
  }
}

writeFileSync(OUT, JSON.stringify(chunks));
console.log(`Kennisbank: ${chunks.length} stukken uit ${new Set(chunks.map((c) => c.title)).size} bestanden`);
