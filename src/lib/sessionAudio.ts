// Geluid voor de Mind Moment.
// Achtergrond wordt in de browser gemaakt (natuur of zachte akkoorden).
// De stem is voorlopig de computerstem van het apparaat, tot de eigen opnames er zijn.

const hasSpeech = () => typeof window !== 'undefined' && typeof window.speechSynthesis !== 'undefined';

export type Background = 'natuur' | 'muziek' | 'stilte';

type WinAudio = typeof window & { webkitAudioContext?: typeof AudioContext };

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let nodes: AudioScheduledSourceNode[] = [];
let timer: number | undefined;
let level = 0;

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const W = window as WinAudio;
      const C = window.AudioContext || W.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function startBackground(kind: Background) {
  stopBackground();
  if (kind === 'stilte') return;
  const ac = getCtx();
  if (!ac) return;
  const out = ac.createGain();
  level = kind === 'natuur' ? 0.22 : 0.12;
  out.gain.value = 0;
  out.gain.linearRampToValueAtTime(level, ac.currentTime + 3);
  out.connect(ac.destination);
  master = out;

  if (kind === 'natuur') {
    // Zachte golven: gefilterde ruis die langzaam aanzwelt
    const len = ac.sampleRate * 4;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.2;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    const lfo = ac.createOscillator();
    const lfoGain = ac.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain).connect(filter.frequency);
    src.connect(filter).connect(out);
    src.start();
    lfo.start();
    nodes.push(src, lfo);
    // Af en toe een vogeltje
    timer = window.setInterval(() => {
      if (Math.random() < 0.5) return;
      const o = ac.createOscillator();
      const g = ac.createGain();
      const t0 = ac.currentTime;
      const base = 2400 + Math.random() * 1500;
      o.type = 'sine';
      for (let k = 0; k < 3; k++) {
        o.frequency.setValueAtTime(base, t0 + k * 0.16);
        o.frequency.exponentialRampToValueAtTime(base * 1.35, t0 + k * 0.16 + 0.08);
      }
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.05, t0 + 0.03);
      g.gain.linearRampToValueAtTime(0, t0 + 0.5);
      o.connect(g).connect(out);
      o.start(t0);
      o.stop(t0 + 0.55);
    }, 2600);
  } else {
    // Zachte muziek: warme akkoorden die langzaam in elkaar overlopen
    const chords = [
      [261.6, 329.6, 392, 493.9],
      [220, 261.6, 329.6, 392],
      [174.6, 220, 261.6, 329.6],
      [196, 246.9, 293.7, 392],
    ];
    let i = 0;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    filter.connect(out);
    const play = () => {
      const t0 = ac.currentTime;
      chords[i++ % chords.length].forEach((f) => {
        [f, f / 2].forEach((x) => {
          const o = ac.createOscillator();
          const g = ac.createGain();
          o.type = 'triangle';
          o.frequency.value = x;
          o.detune.value = Math.random() * 8 - 4;
          g.gain.setValueAtTime(0, t0);
          g.gain.linearRampToValueAtTime(0.06, t0 + 2.5);
          g.gain.linearRampToValueAtTime(0, t0 + 8.5);
          o.connect(g).connect(filter);
          o.start(t0);
          o.stop(t0 + 9);
        });
      });
    };
    play();
    timer = window.setInterval(play, 7000);
  }
}

export function dimBackground(dim: boolean) {
  if (!ctx || !master) return;
  master.gain.linearRampToValueAtTime(dim ? 0.03 : level, ctx.currentTime + (dim ? 0.5 : 1));
}

export function stopBackground() {
  window.clearInterval(timer);
  if (ctx && master) {
    const m = master;
    m.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5);
    window.setTimeout(() => m.disconnect(), 1600);
  }
  nodes.forEach((n) => {
    try { n.stop((ctx?.currentTime ?? 0) + 1.6); } catch { /* al gestopt */ }
  });
  nodes = [];
  master = null;
}

const FEMALE = /female|vrouw|ellen|claire|fenna|colette|samantha|serena|zira|karen|moira/i;

function pickVoice(lang: string, female: boolean): SpeechSynthesisVoice | null {
  if (!hasSpeech()) return null;
  const all = window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith(lang));
  if (!all.length) return null;
  const match = all.filter((v) => (female ? FEMALE.test(v.name) : !FEMALE.test(v.name)));
  return match[0] || all[0];
}

export function speak(text: string, lang: 'nl' | 'en', opts: { female: boolean; slow: boolean }): Promise<void> {
  return new Promise((resolve) => {
    const estimate = (text.split(/\s+/).length / 2.4) * 1000 + 800;
    if (!hasSpeech()) {
      window.setTimeout(resolve, estimate);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'nl' ? 'nl-NL' : 'en-GB';
    const v = pickVoice(lang, opts.female);
    if (v) u.voice = v;
    u.rate = opts.slow ? 0.82 : 0.95;
    u.pitch = opts.female ? 1.05 : 0.9;
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    u.onend = finish;
    u.onerror = finish;
    window.setTimeout(finish, estimate * 2 + 3000);
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  try { window.speechSynthesis.cancel(); } catch { /* niet beschikbaar */ }
}
