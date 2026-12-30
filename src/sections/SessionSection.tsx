import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Flame, Scale, Sunrise, Smile, Moon, Star, Sparkles, Heart, Play, Pause, SkipForward, Square, Smartphone, X, SlidersHorizontal, ChevronDown, Download, Hammer } from 'lucide-react';
import { SCRIPTS, type GoalId, type TypeId, type SessionLang } from '../data/sessionScripts';
import { startBackground, stopBackground, dimBackground, speak, stopSpeaking, type Background } from '../lib/sessionAudio';
import { canInstall, onInstallChange, install, detectPlatform, isInstalled, type Platform } from '../lib/pwa';
import { mixSession, recordingsAvailable, type MixPart, type MixResult } from '../lib/sessionMixer';

// ─── INSTELLINGEN ───────────────────────────────────────────────
const FREE_SESSIONS = 2; // aantal gratis sessies voordat het lid-worden-scherm verschijnt
// ────────────────────────────────────────────────────────────────

type AnyGoal = GoalId | 'goed' | 'rust' | 'zelf' | 'overvloed' | 'liefde';
type AnyType = TypeId | 'rampage';
type BlockId = 'opening' | 'doel' | 'kern' | 'instructies' | 'mantra' | 'afsluiting';
type View = 'pick' | 'play' | 'wall';

const GOALS: { id: AnyGoal; icon: ReactNode; ready: boolean }[] = [
  { id: 'werk', icon: <Flame />, ready: true },
  { id: 'balans', icon: <Scale />, ready: true },
  { id: 'toekomst', icon: <Sunrise />, ready: true },
  { id: 'goed', icon: <Smile />, ready: false },
  { id: 'rust', icon: <Moon />, ready: false },
  { id: 'zelf', icon: <Star />, ready: false },
  { id: 'overvloed', icon: <Sparkles />, ready: false },
  { id: 'liefde', icon: <Heart />, ready: false },
];

const TYPES: { id: AnyType; durations: number[]; bg: Background; ready: boolean }[] = [
  { id: 'ochtend', durations: [5, 8], bg: 'muziek', ready: true },
  { id: 'meditatie', durations: [10, 15, 20], bg: 'natuur', ready: true },
  { id: 'rampage', durations: [3, 5], bg: 'muziek', ready: false },
];

interface Item { block: BlockId; text: string; gap: number }

interface Settings { goal: GoalId; type: TypeId; dur: number; bg: Background; voice: 0 | 1; lang: SessionLang }

const load = <T,>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem('mt_ds_' + key);
    return v == null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
};
const save = (key: string, value: unknown) => {
  try { localStorage.setItem('mt_ds_' + key, JSON.stringify(value)); } catch { /* geen opslag */ }
};

const words = (s: string) => s.split(/\s+/).length;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

// Bouwt de sessie op uit blokken. De duur wordt geregeld met stiltes en herhalingen.
function buildSession(s: Settings): { items: Item[]; blocks: BlockId[]; parts: MixPart[] } {
  const sc = SCRIPTS[s.lang];
  const med = s.type === 'meditatie';
  const reps = med ? (s.dur >= 20 ? 5 : s.dur >= 15 ? 4 : 3) : s.dur >= 8 ? 4 : 3;
  const blocks: BlockId[] = ['opening', 'doel', 'kern', ...(med ? [] : ['instructies' as BlockId]), 'mantra', 'afsluiting'];
  const mantra: string[] = [];
  sc.mantra[s.goal].forEach((l) => { for (let r = 0; r < reps; r++) mantra.push(l); });
  const src: Record<BlockId, string[]> = {
    opening: sc.opening[s.type],
    doel: sc.doel[s.goal],
    kern: sc.kern[s.type][s.goal],
    instructies: sc.instructies,
    mantra,
    afsluiting: sc.afsluiting[s.type],
  };
  const items: (Item & { silence: boolean })[] = [];
  blocks.forEach((b) =>
    src[b].forEach((raw) => {
      const silence = /~$/.test(raw);
      items.push({ block: b, text: raw.replace(/\s*~$/, ''), silence, gap: b === 'mantra' ? 2.2 : med ? 2.6 : 1.4 });
    }),
  );
  const rate = med ? 2.1 : 2.5;
  const speech = items.reduce((a, x) => a + words(x.text) / rate, 0);
  const gaps = items.reduce((a, x) => a + x.gap, 0);
  const extra = Math.max(0, s.dur * 60 - speech - gaps);
  // De extra tijd verdelen: stiltes krijgen het meest, gewone zinnen een beetje (bij een meditatie bijna niets)
  const weight = (x: Item & { silence: boolean }) => (x.silence ? 3 : x.block === 'mantra' ? 1.5 : med ? 0.3 : 1);
  const totalWeight = items.reduce((a, x) => a + weight(x), 0);
  items.forEach((x) => { x.gap += Math.min(45, (extra * weight(x)) / totalWeight); });
  // Dezelfde sessie, maar per opnamebestand (voor het mixen van echte opnames)
  const file: Record<BlockId, string> = {
    opening: `opening_${s.type}`, doel: `doel_${s.goal}`, kern: `kern_${s.type}_${s.goal}`,
    instructies: 'instructies_ochtend', mantra: `mantra_${s.goal}`, afsluiting: `afsluiting_${s.type}`,
  };
  const parts: MixPart[] = blocks.map((b) => {
    const lines: MixPart['lines'] = [];
    items.filter((x) => x.block === b).forEach((x) => {
      const prev = lines[lines.length - 1];
      if (b === 'mantra' && prev && prev.text === x.text) prev.repeat = (prev.repeat || 1) + 1;
      else lines.push({ text: x.text, gap: x.gap, repeat: 1 });
    });
    return { block: b, file: file[b], lines };
  });
  return { items, blocks, parts };
}

// Op true zetten zodra de opnames klaar zijn, dan is Mind Moment weer te gebruiken.
const MIND_MOMENT_KLAAR = false;

export default function SessionSection({ appMode = false }: { appMode?: boolean }) {
  const { t, i18n } = useTranslation();
  const uiLang: SessionLang = i18n.language === 'en' ? 'en' : 'nl';

  const [set, setSet] = useState<Settings>(() =>
    load<Settings>('settings', { goal: 'toekomst', type: 'ochtend', dur: 5, bg: 'muziek', voice: 0, lang: uiLang }),
  );
  const [free, setFree] = useState<number>(() => load('free', FREE_SESSIONS));
  const [view, setView] = useState<View>('pick');
  const [showAdjust, setShowAdjust] = useState(false);
  const [showInstall, setShowInstall] = useState(false);
  const [installReady, setInstallReady] = useState(canInstall());
  const [installed, setInstalled] = useState(false);
  const [platform, setPlatform] = useState<Platform>('desktop');
  useEffect(() => {
    setPlatform(detectPlatform());
    setInstalled(isInstalled());
    return onInstallChange(() => setInstallReady(canInstall()));
  }, []);
  const doInstall = async () => {
    const ok = await install();
    if (ok) { setInstalled(true); setShowInstall(false); }
  };
  const [paidNote, setPaidNote] = useState(false);

  // Speler
  const [line, setLine] = useState('');
  const [lineVisible, setLineVisible] = useState(true);
  const [speaking, setSpeaking] = useState(true);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [pos, setPos] = useState(0);
  const [preparing, setPreparing] = useState(false);
  const [mode, setMode] = useState<'tts' | 'audio'>('tts');
  const session = useRef<{ items: Item[]; blocks: BlockId[]; parts: MixPart[] }>({ items: [], blocks: [], parts: [] });
  const qi = useRef(0);
  const token = useRef(0);
  const pausedRef = useRef(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const mix = useRef<MixResult | null>(null);
  const wakeLock = useRef<{ release: () => Promise<void> } | null>(null);

  // Taal van de site volgen als die wordt omgezet
  useEffect(() => {
    setSet((s) => ({ ...s, lang: uiLang }));
  }, [uiLang]);

  useEffect(() => { save('settings', set); }, [set]);

  // Klok (alleen voor de computerstem; bij opnames volgt de tijd het audiobestand)
  useEffect(() => {
    if (view !== 'play' || mode !== 'tts') return;
    const id = window.setInterval(() => { if (!pausedRef.current) setElapsed((e) => e + 1); }, 1000);
    return () => window.clearInterval(id);
  }, [view, mode]);

  // Opruimen bij verlaten van de pagina
  useEffect(() => () => { token.current++; stopSpeaking(); stopBackground(); audio.current?.pause(); }, []);

  const update = (patch: Partial<Settings>) => setSet((s) => ({ ...s, ...patch }));

  // Bediening op het vergrendelscherm en in de meldingen
  const mediaSession = (on: boolean) => {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    if (!on) {
      ms.metadata = null;
      (['play', 'pause', 'stop', 'nexttrack'] as MediaSessionAction[]).forEach((a) => { try { ms.setActionHandler(a, null); } catch { /* niet ondersteund */ } });
      return;
    }
    ms.metadata = new MediaMetadata({
      title: `${t(`sessie.types.${set.type}`)} · ${t(`sessie.goals.${set.goal}`)}`,
      artist: 'Dennis Regtien',
      album: 'Mind Training',
      artwork: [{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }],
    });
    const handlers: [MediaSessionAction, () => void][] = [
      ['play', () => pausedRef.current && togglePause()],
      ['pause', () => !pausedRef.current && togglePause()],
      ['stop', () => stop()],
      ['nexttrack', () => skipBlock()],
    ];
    handlers.forEach(([a, h]) => { try { ms.setActionHandler(a, h); } catch { /* niet ondersteund */ } });
  };

  const run = async (my: number) => {
    const { items } = session.current;
    while (qi.current < items.length && my === token.current) {
      if (pausedRef.current) { await wait(200); continue; }
      const it = items[qi.current];
      setPos(qi.current);
      setLineVisible(false);
      await wait(250);
      setLine(it.text);
      setLineVisible(true);
      setSpeaking(true);
      await speak(it.text, set.lang, { female: set.voice === 1, slow: set.type === 'meditatie' });
      if (my !== token.current) return;
      setSpeaking(false);
      let g = it.gap * 1000;
      while (g > 0 && my === token.current) {
        if (!pausedRef.current) g -= 200;
        await wait(200);
      }
      if (!pausedRef.current) qi.current++;
    }
    if (my === token.current) stop();
  };

  // Tekst en voortgang volgen het audiobestand
  const onTime = () => {
    const a = audio.current;
    const m = mix.current;
    if (!a || !m) return;
    const now = a.currentTime;
    setElapsed(now);
    let k = 0;
    while (k + 1 < m.cues.length && m.cues[k + 1].t <= now) k++;
    const cue = m.cues[k];
    const idx = session.current.items.findIndex((x, i) => i >= 0 && x.block === cue.block && x.text === cue.text);
    if (idx >= 0) setPos(idx);
    setLine((prev) => (prev === cue.text ? prev : cue.text));
    setSpeaking(now - cue.t < words(cue.text) / 2.3 + 0.3);
    try { navigator.mediaSession?.setPositionState?.({ duration: m.duration, position: Math.min(now, m.duration), playbackRate: 1 }); } catch { /* niet ondersteund */ }
  };

  const start = async () => {
    if (free <= 0) { setView('wall'); return; }
    // Audio ontgrendelen binnen de klik, zodat hij later mag afspelen (nodig op iPhone)
    const a = audio.current || new Audio();
    audio.current = a;
    a.setAttribute('playsinline', '');
    a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAABErAAABAAgAZGF0YQAAAAA=';
    a.play().catch(() => { /* geen probleem */ });

    const left = free - 1;
    setFree(left);
    save('free', left);
    session.current = buildSession(set);
    qi.current = 0;
    pausedRef.current = false;
    setPaused(false);
    setElapsed(0);
    setPos(0);
    setLine('');
    setView('play');
    token.current++;
    const my = token.current;

    // Zijn jouw opnames er? Dan wordt het één bestand dat ook met je scherm uit doorspeelt.
    const useRec = set.voice === 0 && (await recordingsAvailable(session.current.parts, set.lang));
    if (my !== token.current) return;
    if (useRec) {
      setPreparing(true);
      const m = await mixSession(session.current.parts, set.lang, set.bg);
      setPreparing(false);
      if (my !== token.current) { if (m) URL.revokeObjectURL(m.url); return; }
      if (m) {
        mix.current = m;
        setMode('audio');
        a.src = m.url;
        a.ontimeupdate = onTime;
        a.onended = () => stop();
        mediaSession(true);
        a.play().catch(() => { pausedRef.current = true; setPaused(true); });
        return;
      }
    }
    // Anders: de computerstem, met het scherm aan
    setMode('tts');
    mediaSession(true);
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
      wakeLock.current = (await nav.wakeLock?.request('screen')) || null;
    } catch { /* niet ondersteund */ }
    startBackground(set.bg);
    void run(my);
  };

  const stop = () => {
    token.current++;
    stopSpeaking();
    stopBackground();
    const a = audio.current;
    if (a) { a.pause(); a.ontimeupdate = null; a.onended = null; }
    if (mix.current) { URL.revokeObjectURL(mix.current.url); mix.current = null; }
    void wakeLock.current?.release().catch(() => undefined);
    wakeLock.current = null;
    mediaSession(false);
    setPreparing(false);
    setView('pick');
  };

  const togglePause = () => {
    const p = !pausedRef.current;
    pausedRef.current = p;
    setPaused(p);
    if (mix.current && audio.current) {
      if (p) audio.current.pause(); else void audio.current.play().catch(() => undefined);
      return;
    }
    if (p) stopSpeaking();
    dimBackground(p);
  };

  const skipBlock = () => {
    if (mix.current && audio.current) {
      const now = audio.current.currentTime;
      const next = mix.current.blockStarts.find((b) => b > now + 0.5);
      if (next == null) { stop(); return; }
      audio.current.currentTime = next;
      return;
    }
    const { items } = session.current;
    const b = items[qi.current]?.block;
    token.current++;
    stopSpeaking();
    while (qi.current < items.length && items[qi.current].block === b) qi.current++;
    pausedRef.current = false;
    setPaused(false);
    dimBackground(false);
    if (qi.current >= items.length) { stop(); return; }
    void run(token.current);
  };

  const resetPreview = () => { setFree(FREE_SESSIONS); save('free', FREE_SESSIONS); setPaidNote(false); setView('pick'); };

  const type = TYPES.find((x) => x.id === set.type)!;
  const { items, blocks } = session.current;
  const curBlock = items[pos]?.block;
  const total = mode === 'audio' && mix.current ? mix.current.duration : Math.max(set.dur * 60, items.reduce((a, x) => a + x.gap + words(x.text) / 2.3, 0));
  const hour = new Date().getHours();
  const hello = t(hour < 12 ? 'sessie.hello_morning' : hour < 18 ? 'sessie.hello_afternoon' : 'sessie.hello_evening');

  const chip = (active: boolean) =>
    `px-3 py-1.5 min-h-[36px] rounded-full text-[13px] border transition-colors ${
      active ? 'border-golden bg-golden/15 text-white' : 'border-white/15 text-white/65 hover:text-white'
    }`;

  // ── Keuzescherm ──
  const pick = (
    <div className="glass-card shadow-float p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3 mb-5">
        <h3 className="font-serif text-white text-[28px] leading-none">{hello}</h3>
        <span className="text-[12px] font-semibold text-golden bg-golden/10 border border-golden/30 rounded-full px-3 py-1 whitespace-nowrap">
          {t('sessie.free', { count: free, total: FREE_SESSIONS })}
        </span>
      </div>

      {/* Op de site breed in twee kolommen, in de app smal onder elkaar */}
      <div className={appMode ? '' : 'md:grid md:grid-cols-2 md:gap-10 md:items-start'}>
      <div>
      <p className="text-[13px] font-semibold text-white/65 mb-3">{t('sessie.step_goal')}</p>
      <div className="grid grid-cols-4 gap-x-2 gap-y-4">
        {GOALS.map((g) => {
          const on = g.id === set.goal;
          return (
            <button
              key={g.id}
              disabled={!g.ready}
              onClick={() => g.ready && update({ goal: g.id as GoalId })}
              className={`flex flex-col items-center gap-1.5 text-[12px] leading-tight text-center disabled:opacity-40 disabled:cursor-not-allowed ${on ? 'text-white' : 'text-white/65'}`}
            >
              <span
                className={`w-14 h-14 rounded-full grid place-items-center border transition-all duration-300 [&>svg]:w-6 [&>svg]:h-6 [&>svg]:stroke-[1.6] ${
                  on ? 'bg-gradient-to-br from-golden to-gold-deep border-transparent text-deep-blue shadow-glow' : 'bg-white/5 border-white/15 text-golden'
                }`}
              >
                {g.icon}
              </span>
              {t(`sessie.goals.${g.id}`)}
              {!g.ready && <span className="text-[10px] text-golden">{t('sessie.soon')}</span>}
            </button>
          );
        })}
      </div>

      </div>

      <div>
      <p className={`text-[13px] font-semibold text-white/65 mt-6 mb-3${appMode ? '' : ' md:mt-0'}`}>{t('sessie.step_type')}</p>
      <div className="grid gap-2.5">
        {TYPES.map((ty) => {
          const on = ty.id === set.type;
          return (
            <button
              key={ty.id}
              disabled={!ty.ready}
              onClick={() => ty.ready && update({ type: ty.id as TypeId, dur: ty.durations[0], bg: ty.bg })}
              className={`grid grid-cols-[auto_1fr_auto] items-center gap-3 text-left rounded-2xl border px-4 py-3 min-h-[64px] transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                on ? 'border-golden bg-golden/10' : 'border-white/10 bg-white/5 hover:bg-white/10'
              }`}
            >
              <span className={`w-5 h-5 rounded-full border-2 ${on ? 'border-golden bg-[radial-gradient(circle,#FFD37A_45%,transparent_50%)]' : 'border-white/30'}`} />
              <span>
                <b className="block text-white text-[15px] font-semibold">{t(`sessie.types.${ty.id}`)}</b>
                <small className="text-white/65 text-[13px]">{ty.ready ? t(`sessie.types.${ty.id}_moment`) : t('sessie.soon')}</small>
              </span>
              <span className="text-[12px] text-white/65 whitespace-nowrap">{ty.durations.join(' / ')} min</span>
            </button>
          );
        })}
      </div>

      <button
        onClick={() => setShowAdjust(!showAdjust)}
        aria-expanded={showAdjust}
        className={`mt-6 w-full flex items-center gap-3 rounded-2xl border px-4 py-3 min-h-[60px] text-left transition-colors ${
          showAdjust ? 'border-golden bg-golden/10' : 'border-golden/40 bg-white/5 hover:bg-white/10'
        }`}
      >
        <span className="flex-none w-10 h-10 rounded-full grid place-items-center bg-golden/15 text-golden">
          <SlidersHorizontal className="w-5 h-5" />
        </span>
        <span className="flex-1">
          <b className="block text-white text-[15px] font-semibold">{t('sessie.adjust')}</b>
          <small className="text-white/65 text-[13px]">
            {set.lang === 'nl' ? 'Nederlands' : 'English'} · {set.voice === 1 ? t('sessie.voice_female') : t('sessie.voice_male')} · {t(`sessie.bg_${set.bg}`)} · {set.dur} min
          </small>
        </span>
        <ChevronDown className={`flex-none w-5 h-5 text-golden transition-transform duration-300 ${showAdjust ? 'rotate-180' : ''}`} />
      </button>
      {showAdjust && (
      <div className="mt-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <div className="space-y-3">
            {[
              { label: t('sessie.r_lang'), opts: [['nl', 'Nederlands'], ['en', 'English']], cur: set.lang, fn: (v: string) => update({ lang: v as SessionLang }) },
              { label: t('sessie.r_voice'), opts: [['0', t('sessie.voice_male')], ['1', t('sessie.voice_female')]], cur: String(set.voice), fn: (v: string) => update({ voice: v === '1' ? 1 : 0 }) },
              { label: t('sessie.r_bg'), opts: [['natuur', t('sessie.bg_natuur')], ['muziek', t('sessie.bg_muziek')], ['stilte', t('sessie.bg_stilte')]], cur: set.bg, fn: (v: string) => update({ bg: v as Background }) },
              { label: t('sessie.r_dur'), opts: type.durations.map((d) => [String(d), `${d} min`]), cur: String(set.dur), fn: (v: string) => update({ dur: Number(v) }) },
            ].map((row) => (
              <div key={row.label} className="grid gap-1.5">
                <span className="text-[13px] text-white/65">{row.label}</span>
                <div className="flex flex-wrap gap-1.5">
                  {row.opts.map(([v, l]) => (
                    <button key={v} onClick={() => row.fn(v)} className={chip(row.cur === v)}>{l}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
      </div>
      )}

      <div className="flex items-center gap-4 mt-6">
        <button
          onClick={() => void start()}
          aria-label={t('sessie.start')}
          className="flex-none w-[76px] h-[76px] rounded-full grid place-items-center bg-gradient-to-br from-golden to-gold-deep shadow-glow ring-8 ring-golden/15 hover:scale-105 transition-transform"
        >
          <Play className="w-8 h-8 fill-deep-blue text-deep-blue ml-1" />
        </button>
        <div>
          <b className="block font-serif text-white text-[22px] leading-tight">{t(`sessie.types.${set.type}`)}</b>
          <small className="text-white/65 text-[13px]">
            {t(`sessie.goals.${set.goal}`)} · {set.dur} min · {t(`sessie.bg_${set.bg}`)}
          </small>
        </div>
      </div>
      </div>
      </div>
      <p className="text-[12px] text-white/55 text-center mt-5">{t('sessie.note')}</p>
    </div>
  );

  // ── Speler ──
  const player = (
    <div className="glass-card shadow-float p-5 sm:p-6 text-center">
      <div className="flex gap-1.5">
        {blocks.map((b, i) => {
          const bi = blocks.indexOf(curBlock as BlockId);
          let w = i < bi ? 100 : 0;
          if (i === bi) {
            const all = items.filter((x) => x.block === b).length;
            const done = items.slice(0, pos).filter((x) => x.block === b).length;
            w = (done / all) * 100;
          }
          return (
            <div key={b} className="flex-1 h-1 rounded bg-white/15 overflow-hidden">
              <i className="block h-full bg-golden transition-all duration-500" style={{ width: `${w}%` }} />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1.5 mt-1.5">
        {blocks.map((b) => (
          <span key={b} className={`flex-1 truncate text-[10.5px] ${b === curBlock ? 'text-golden' : 'text-white/55'}`}>{t(`sessie.blocks.${b}`)}</span>
        ))}
      </div>

      <div className="relative mx-auto my-8 w-[min(230px,62vw)] aspect-square grid place-items-center">
        <div className={`absolute -inset-4 rounded-full border border-golden/25 opacity-60 ds-breathe-rev ${paused ? '[animation-play-state:paused]' : ''}`} />
        <div className={`absolute inset-0 rounded-full border border-golden/30 bg-[radial-gradient(circle,rgba(255,211,122,0.35),rgba(255,211,122,0.06)_60%,transparent_70%)] ds-breathe ${paused ? '[animation-play-state:paused]' : ''}`} />
        <span className="relative font-serif text-golden text-[15px]">{preparing ? t('sessie.preparing') : speaking ? t('sessie.listen') : t('sessie.breathe')}</span>
      </div>

      <div className="min-h-[118px] grid place-items-center px-1">
        <p className={`font-serif text-white text-[clamp(23px,5.4vw,28px)] leading-snug transition-opacity duration-500 ${lineVisible ? 'opacity-100' : 'opacity-0'}`}>{line}</p>
      </div>
      <div className="mt-4">
        <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-golden to-gold-deep transition-[width] duration-1000 ease-linear" style={{ width: `${Math.min(100, (elapsed / total) * 100)}%` }} />
        </div>
        <div className="flex justify-between text-white/60 text-[12px] mt-1.5 mb-4 tabular-nums">
          <span>{fmt(elapsed)}</span>
          <span>-{fmt(Math.max(0, total - elapsed))}</span>
        </div>
      </div>
      <div className="flex justify-center flex-wrap gap-2.5">
        <button onClick={togglePause} className="btn-outline-glow !px-5 !py-2.5 text-sm inline-flex items-center gap-2">
          {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          {paused ? t('sessie.resume') : t('sessie.pause')}
        </button>
        <button onClick={skipBlock} className="btn-outline-glow !px-5 !py-2.5 text-sm inline-flex items-center gap-2">
          <SkipForward className="w-4 h-4" />{t('sessie.skip')}
        </button>
        <button onClick={stop} className="btn-outline-glow !px-5 !py-2.5 text-sm inline-flex items-center gap-2">
          <Square className="w-4 h-4" />{t('sessie.stop')}
        </button>
      </div>
      <p className="text-[12px] text-white/50 mt-4">{mode === 'audio' ? t('sessie.mode_audio') : t('sessie.mode_tts')}</p>
    </div>
  );

  // ── Lid worden ──
  const wall = (
    <div className="glass-card shadow-float p-7 text-center">
      <h3 className="font-serif text-white text-[32px] leading-tight mb-3">{t('sessie.wall_title')}</h3>
      <p className="text-white/70 mb-6">{paidNote ? t('sessie.wall_paid') : t('sessie.wall_text')}</p>
      <button onClick={() => setPaidNote(true)} className="btn-glow">{t('sessie.wall_button')}</button>
      <br />
      <button onClick={resetPreview} className="mt-4 min-h-[40px] text-white/60 text-[13px] underline">{t('sessie.wall_reset')}</button>
    </div>
  );

  const app = <div className={`w-full mx-auto ${!appMode && view !== 'play' && view !== 'wall' ? 'max-w-[900px]' : 'max-w-[460px]'}`}>{view === 'play' ? player : view === 'wall' ? wall : pick}</div>;

  if (appMode) {
    return (
      <div className="min-h-screen flex items-center px-4 py-8">
        {MIND_MOMENT_KLAAR ? app : (
          <div className="glass-card bg-deep-blue/85 shadow-float px-8 py-7 max-w-[440px] mx-auto text-center">
            <Hammer className="w-8 h-8 text-golden mx-auto mb-3" />
            <b className="block font-serif text-white text-[26px] leading-tight mb-2">{t('sessie.soon_title')}</b>
            <p className="text-white/75 text-[15px]">{t('sessie.soon_text')}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <section id="sessie" className="section-full relative py-24 lg:py-32">
      <div className="absolute inset-0">
        <img src="/images/quote_golden_sky.jpg" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-deep-blue via-deep-blue/85 to-deep-blue" />
      </div>

      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-12 xl:px-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 mb-4 rounded-full border border-golden/50 bg-golden/10 px-4 py-1.5 label-micro">
              <Hammer className="w-3.5 h-3.5 text-golden" />{t('sessie.label')}
            </span>
            <h2 className="font-serif text-h2 text-white mb-4">
              {t('sessie.title')} <span className="text-golden">{t('sessie.title_highlight')}</span>
            </h2>
            <p className="text-body text-white/80 max-w-2xl mx-auto mb-6">{t('sessie.intro')}</p>
          </div>

          {/* Mind Moment is nog in aanbouw: zichtbaar als voorproefje, maar nog niet te gebruiken.
              Weer aanzetten: zet MIND_MOMENT_KLAAR bovenin op true. */}
          {MIND_MOMENT_KLAAR ? (
            <>
              {app}
              <div className="text-center mt-8">
                <button onClick={() => setShowInstall(true)} className="btn-outline-glow !py-3 text-sm inline-flex items-center gap-2">
                  <Smartphone className="w-4 h-4" />{t('sessie.install')}
                </button>
              </div>
            </>
          ) : (
            <div className="relative">
              <div aria-hidden="true" inert className="pointer-events-none select-none opacity-40 blur-[2px]">{app}</div>
              <div className="absolute inset-0 grid place-items-center px-4">
                <div className="glass-card bg-deep-blue/85 shadow-float px-8 py-7 max-w-[440px] text-center">
                  <Hammer className="w-8 h-8 text-golden mx-auto mb-3" />
                  <b className="block font-serif text-white text-[26px] leading-tight mb-2">{t('sessie.soon_title')}</b>
                  <p className="text-white/75 text-[15px]">{t('sessie.soon_text')}</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-20">
            <h3 className="font-serif text-h3 text-white text-center mb-8">{t('sessie.how_title')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {(['opening', 'doel', 'kern', 'mantra', 'afsluiting'] as const).map((b, i) => (
                <div key={b} className="glass-card !rounded-2xl p-4">
                  <b className="block font-serif text-golden text-[21px] mb-1">{i + 1}. {t(`sessie.blocks.${b}`)}</b>
                  <p className="text-white/70 text-sm">{t(`sessie.how_${b}`)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showInstall && (
        <div className="fixed inset-0 z-[120] bg-black/60 grid place-items-center p-4" onClick={() => setShowInstall(false)}>
          <div className="glass-card shadow-float p-6 max-w-[420px] bg-deep-blue/90" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 mb-3">
              <h3 className="font-serif text-white text-[28px] leading-tight">{t('sessie.install')}</h3>
              <button onClick={() => setShowInstall(false)} aria-label="Sluiten" className="p-1 text-white/60 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            {installed ? (
              <p className="text-white/75 text-[15px] mb-5">{t('sessie.install_done')}</p>
            ) : (
              <>
                {installReady && (
                  <div className="mb-5">
                    <button onClick={() => void doInstall()} className="btn-glow !py-3 inline-flex items-center gap-2">
                      <Download className="w-4 h-4" />{t('sessie.install_button')}
                    </button>
                    <p className="text-white/60 text-[13px] mt-2">{t('sessie.install_button_hint')}</p>
                  </div>
                )}
                {!installReady && (
                  <p className="text-white/75 text-[15px] mb-3">{t(`sessie.install_how_${platform}`)}</p>
                )}
                <details className="text-white/70 text-[14px] mb-5">
                  <summary className="cursor-pointer text-golden min-h-[36px] flex items-center">{t('sessie.install_other')}</summary>
                  <ul className="list-disc pl-5 space-y-1.5 mt-1">
                    <li>{t('sessie.install_how_ios')}</li>
                    <li>{t('sessie.install_how_android')}</li>
                    <li>{t('sessie.install_how_desktop')}</li>
                    <li>{t('sessie.install_how_mac-safari')}</li>
                  </ul>
                </details>
                <p className="text-white/60 text-[13px] mb-5">{t('sessie.install_open')}</p>
              </>
            )}
            <button onClick={() => setShowInstall(false)} className="btn-glow !py-3">{installReady && !installed ? t('sessie.install_later') : t('sessie.install_ok')}</button>
          </div>
        </div>
      )}
    </section>
  );
}
