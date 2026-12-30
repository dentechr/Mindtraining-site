// Mixt een hele sessie tot één audiobestand: jouw opnames, de stiltes en de achtergrond.
// Eén doorlopend bestand blijft spelen als het scherm uit gaat, met bediening op het vergrendelscherm.
//
// Opnames zet je in public/audio/<taal>/ met de namen uit het scriptdocument, bijvoorbeeld:
//   public/audio/nl/opening_ochtend.mp3
//   public/audio/nl/kern_ochtend_werk.mp3
// Laat tussen de zinnen een korte stilte (minstens een seconde). De app vindt die stiltes zelf
// en maakt ze langer of korter, passend bij de gekozen duur.

import type { Background } from './sessionAudio';

export interface MixPart { block: string; file: string; lines: { text: string; gap: number; repeat?: number }[] }
export interface Cue { t: number; text: string; block: string }
export interface MixResult { url: string; duration: number; cues: Cue[]; blockStarts: number[] }

const RATE = 22050;

type WinAudio = typeof window & { webkitAudioContext?: typeof AudioContext };

async function loadClip(url: string, ac: BaseAudioContext): Promise<AudioBuffer | null> {
  try {
    const res = await fetch(url);
    const type = res.headers.get('content-type') || '';
    // Netlify geeft voor een ontbrekend bestand soms de website terug: dat is geen opname
    if (!res.ok || type.includes('text/html')) return null;
    return await ac.decodeAudioData(await res.arrayBuffer());
  } catch {
    return null;
  }
}

// Zoekt de stukken met spraak, gescheiden door stiltes van minstens minGap seconden
function speechSegments(buf: AudioBuffer, minGap = 0.8, threshold = 0.015): [number, number][] {
  const d = buf.getChannelData(0);
  const win = Math.floor(buf.sampleRate * 0.02);
  const loud: boolean[] = [];
  for (let i = 0; i < d.length; i += win) {
    let sum = 0;
    for (let j = i; j < Math.min(i + win, d.length); j++) sum += d[j] * d[j];
    loud.push(Math.sqrt(sum / win) > threshold);
  }
  const segs: [number, number][] = [];
  let start = -1;
  let quiet = 0;
  const gapWins = Math.ceil(minGap / 0.02);
  loud.forEach((on, k) => {
    if (on) {
      if (start < 0) start = k;
      quiet = 0;
    } else if (start >= 0 && ++quiet >= gapWins) {
      segs.push([start * 0.02, (k - quiet + 1) * 0.02]);
      start = -1;
      quiet = 0;
    }
  });
  if (start >= 0) segs.push([start * 0.02, loud.length * 0.02]);
  // kleine marge zodat geen klank wordt afgeknipt
  return segs.map(([a, b]) => [Math.max(0, a - 0.08), Math.min(buf.duration, b + 0.15)]);
}

// Kijkt of alle opnames voor deze sessie er zijn
export async function recordingsAvailable(parts: MixPart[], lang: string): Promise<boolean> {
  const checks = await Promise.all(
    parts.map(async (p) => {
      try {
        const r = await fetch(`/audio/${lang}/${p.file}.mp3`, { method: 'HEAD' });
        return r.ok && !(r.headers.get('content-type') || '').includes('text/html');
      } catch {
        return false;
      }
    }),
  );
  return checks.every(Boolean);
}

function addBackground(ac: OfflineAudioContext, kind: Background, duration: number) {
  if (kind === 'stilte') return;
  const out = ac.createGain();
  const level = kind === 'natuur' ? 0.22 : 0.12;
  out.gain.setValueAtTime(0, 0);
  out.gain.linearRampToValueAtTime(level, 3);
  out.gain.setValueAtTime(level, Math.max(3, duration - 4));
  out.gain.linearRampToValueAtTime(0, duration);
  out.connect(ac.destination);
  if (kind === 'natuur') {
    const len = ac.sampleRate * 4;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 500;
    const lfo = ac.createOscillator();
    const lg = ac.createGain();
    lfo.frequency.value = 0.08;
    lg.gain.value = 260;
    lfo.connect(lg).connect(f.frequency);
    src.connect(f).connect(out);
    src.start(0);
    lfo.start(0);
    for (let t = 2; t < duration - 2; t += 2.6) {
      if (Math.random() < 0.5) continue;
      const o = ac.createOscillator();
      const g = ac.createGain();
      const b = 2400 + Math.random() * 1500;
      for (let k = 0; k < 3; k++) {
        o.frequency.setValueAtTime(b, t + k * 0.16);
        o.frequency.exponentialRampToValueAtTime(b * 1.35, t + k * 0.16 + 0.08);
      }
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.05, t + 0.03);
      g.gain.linearRampToValueAtTime(0, t + 0.5);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.55);
    }
  } else {
    const chords = [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 392]];
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    f.connect(out);
    for (let t = 0, i = 0; t < duration; t += 7, i++) {
      chords[i % 4].forEach((fr) => [fr, fr / 2].forEach((x) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'triangle';
        o.frequency.value = x;
        o.detune.value = Math.random() * 8 - 4;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.06, t + 2.5);
        g.gain.linearRampToValueAtTime(0, t + 8.5);
        o.connect(g).connect(f);
        o.start(t);
        o.stop(t + 9);
      }));
    }
  }
}

function toWav(buf: AudioBuffer): Blob {
  const d = buf.getChannelData(0);
  const view = new DataView(new ArrayBuffer(44 + d.length * 2));
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); view.setUint32(4, 36 + d.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, buf.sampleRate, true); view.setUint32(28, buf.sampleRate * 2, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true); w(36, 'data'); view.setUint32(40, d.length * 2, true);
  for (let i = 0; i < d.length; i++) view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 0x7fff, true);
  return new Blob([view], { type: 'audio/wav' });
}

export async function mixSession(parts: MixPart[], lang: string, bg: Background): Promise<MixResult | null> {
  const W = window as WinAudio;
  const C = window.AudioContext || W.webkitAudioContext;
  if (!C) return null;
  const decoder = new C();
  const clips = await Promise.all(parts.map((p) => loadClip(`/audio/${lang}/${p.file}.mp3`, decoder)));
  void decoder.close();
  if (clips.some((c) => !c)) return null;

  // Tijdlijn opbouwen: elk spraakstuk op zijn plek, met de stilte erna
  const placed: { buf: AudioBuffer; from: number; to: number; at: number }[] = [];
  const cues: Cue[] = [];
  const blockStarts: number[] = [];
  let t = 1.5;
  parts.forEach((p, pi) => {
    const buf = clips[pi]!;
    let segs = speechSegments(buf);
    // Komt het aantal stukken niet overeen met het aantal zinnen, dan speelt het blok als geheel
    if (segs.length !== p.lines.length) segs = [[0, buf.duration]];
    blockStarts.push(t);
    const totalGap = p.lines.reduce((a, l) => a + l.gap * (l.repeat || 1), 0);
    segs.forEach(([a, b], si) => {
      const line = segs.length === p.lines.length ? p.lines[si] : { text: p.lines.map((l) => l.text).join(' '), gap: totalGap, repeat: 1 };
      const reps = line.repeat || 1;
      for (let r = 0; r < reps; r++) {
        cues.push({ t, text: line.text, block: p.block });
        placed.push({ buf, from: a, to: b, at: t });
        t += b - a + line.gap;
      }
    });
  });
  const duration = t + 2;

  const ac = new OfflineAudioContext(1, Math.ceil(duration * RATE), RATE);
  addBackground(ac, bg, duration);
  placed.forEach((p) => {
    const s = ac.createBufferSource();
    s.buffer = p.buf;
    s.connect(ac.destination);
    s.start(p.at, p.from, p.to - p.from);
  });
  const rendered = await ac.startRendering();
  return { url: URL.createObjectURL(toWav(rendered)), duration, cues, blockStarts };
}
