import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Send, ShieldCheck, Phone, ChevronLeft, Heart, Mail, MessageCircle, CheckCircle2 } from 'lucide-react';
import KompasAvatar from '../components/KompasAvatar';

// ─── INSTELLINGEN ──────────────────────────────────────────────────
const MAX_TEKENS = 600; // moet gelijk zijn aan maxBerichtTekens in netlify/lib/config.ts
// Link naar je Gumroad-product voor een vrijwillige bijdrage. Die zet je in Netlify als VITE_STEUN_URL.
// Staat hij er niet, dan verschijnt er geen steunknop.
const STEUN_URL: string = import.meta.env.VITE_STEUN_URL || '';
// "Stuur Dennis een bericht" gebruikt dezelfde EmailJS-gegevens als je contactformulier
const EMAILJS_SERVICE_ID = 'service_nnla63n';
const EMAILJS_TEMPLATE_ID = 'template_fiq7954';
const EMAILJS_PUBLIC_KEY = 'mPb12NYgt-bexO2Xa';
// ───────────────────────────────────────────────────────────────────

type View = 'start' | 'welcome' | 'code' | 'chat' | 'limit' | 'message' | 'sent';
interface Msg { role: 'user' | 'assistant'; content: string; kind?: 'crisis' | 'error' | 'info' }
interface Status { used?: number; total?: number; limit?: number; freeLeft: number; bonusLeft?: number; canAsk: boolean }

const TOKEN_KEY = 'mt_chat_token';
const getToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
const setToken = (t: string | null) => { try { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); } catch { /* geen opslag */ } };

// **vet** omzetten, verder gewone tekst met witregels
// Alleen links naar Dennis' eigen kanalen worden klikbaar, zo kan Kompas naar zijn video's verwijzen.
const LINK_HOSTS = ['youtube.com', 'youtu.be', 'tiktok.com', 'mindtraining.info', 'gumroad.com'];
function safeUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.replace(/^www\./, '');
    return LINK_HOSTS.some((h) => host === h || host.endsWith('.' + h)) ? u.toString() : null;
  } catch {
    return null;
  }
}
function bold(text: string, key: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith('**') && p.endsWith('**') ? <strong key={key + i}>{p.slice(2, -2)}</strong> : <span key={key + i}>{p}</span>));
}
function rich(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]{1,120})\]\((https:\/\/[^\s)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    out.push(...bold(text.slice(last, m.index), 't' + m.index));
    const url = safeUrl(m[2]);
    const internal = url && /^https:\/\/(www\.)?mindtraining\.info\/?#([\w-]+)$/.exec(url);
    out.push(internal
      ? <a key={'a' + m.index} href={url} onClick={(e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent('mt:goto', { detail: internal[2] })); }} className="underline text-golden hover:text-white">{m[1]}</a>
      : url
      ? <a key={'a' + m.index} href={url} target="_blank" rel="noopener noreferrer" className="underline text-golden hover:text-white">{m[1]}</a>
      : <span key={'a' + m.index}>{m[1]}</span>);
    last = m.index + m[0].length;
  }
  out.push(...bold(text.slice(last), 'e'));
  return out;
}

export default function ChatWidget() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'en' ? 'en' : 'nl';
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>('start');
  const [back, setBack] = useState<View>('start');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<Status | null>(null);
  const [streaming, setStreaming] = useState(false);
  // Bericht aan Dennis
  const [mName, setMName] = useState('');
  const [mEmail, setMEmail] = useState('');
  const [mText, setMText] = useState('');
  const [mAttach, setMAttach] = useState(true);
  const listRef = useRef<HTMLDivElement>(null);

  // De gouden menuknop opent de chat; de Kompas-knop op de homepage gaat direct naar Kompas
  // Een link naar een deel van de site: venster dicht en daarheen scrollen
  useEffect(() => {
    const onGoto = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const el = document.getElementById(id);
      if (!el) { window.location.href = '/#' + id; return; }
      setOpen(false);
      setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 150);
    };
    window.addEventListener('mt:goto', onGoto);
    return () => window.removeEventListener('mt:goto', onGoto);
  }, []);

  const goChatRef = useRef<() => void>(() => {});
  useEffect(() => {
    const onOpen = (e: Event) => {
      setOpen(true);
      if ((e as CustomEvent<{ to?: string }>).detail?.to === 'kompas') goChatRef.current();
    };
    window.addEventListener('mt:open-chat', onOpen);
    return () => window.removeEventListener('mt:open-chat', onOpen);
  }, []);

  useEffect(() => {
    if (open && view === 'chat' && getToken()) void refreshStatus();
  }, [open, view]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, view]);

  // Achtergrond niet laten scrollen zolang het venster open is; Esc sluit
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open]);

  const api = async (path: string, body?: unknown) => {
    const token = getToken();
    return fetch(path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  };

  const logout = () => { setToken(null); setView('welcome'); setStatus(null); };

  async function refreshStatus(): Promise<Status | null> {
    try {
      const r = await api('/api/chat-status');
      if (r.status === 401) { logout(); return null; }
      const j = await r.json();
      setStatus(j.status);
      return j.status as Status;
    } catch { return null; }
  }

  // Na een donatie: extra vragen ophalen en verder praten
  const [checking, setChecking] = useState(false);
  const [notYet, setNotYet] = useState(false);
  const checkDonation = async () => {
    setChecking(true); setNotYet(false);
    const st = await refreshStatus();
    setChecking(false);
    if (st?.canAsk) setView('chat'); else setNotYet(true);
  };

  const welcome: Msg = { role: 'assistant', content: t('chat.first_message'), kind: 'info' };

  const goChat = () => {
    setError('');
    if (getToken()) {
      if (!msgs.length) setMsgs([welcome]);
      setView(status && !status.canAsk ? 'limit' : 'chat');
    } else setView('welcome');
  };
  goChatRef.current = goChat;

  const goMessage = () => {
    setError('');
    setBack(view === 'message' || view === 'sent' ? back : view);
    if (!mEmail && email) setMEmail(email);
    setView('message');
  };

  const startLogin = async (e?: FormEvent) => {
    e?.preventDefault();
    setError('');
    if (!consent) { setError(t('chat.err_consent')); return; }
    setBusy(true);
    try {
      const r = await api('/api/login-start', { email, lang, consent });
      if (r.ok) { setView('code'); setCode(''); }
      else {
        const j = await r.json().catch(() => ({}));
        setError(t(j.error === 'email' ? 'chat.err_email' : j.error === 'too_many' ? 'chat.err_too_many' : 'chat.err_send'));
      }
    } catch { setError(t('chat.err_network')); }
    setBusy(false);
  };

  const checkCode = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const r = await api('/api/login-check', { email, code });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.token) {
        setToken(j.token);
        setStatus(j.status);
        if (!msgs.length) setMsgs([welcome]);
        setView('chat');
      } else {
        setError(t(j.error === 'expired' ? 'chat.err_expired' : j.error === 'too_many' ? 'chat.err_too_many' : 'chat.err_code'));
      }
    } catch { setError(t('chat.err_network')); }
    setBusy(false);
  };

  const send = async (e?: FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || streaming) return;
    if (text.length > MAX_TEKENS) { setError(t('chat.err_too_long', { max: MAX_TEKENS })); return; }
    setError('');
    setInput('');
    const history = [...msgs.filter((m) => !m.kind), { role: 'user' as const, content: text }];
    setMsgs((m) => [...m, { role: 'user', content: text }]);
    setStreaming(true);
    try {
      const r = await api('/api/chat', { messages: history.map(({ role, content }) => ({ role, content })), lang });
      if (r.status === 401) { logout(); setStreaming(false); return; }
      const type = r.headers.get('content-type') || '';
      if (type.includes('application/json')) {
        const j = await r.json();
        if (j.crisis) setMsgs((m) => [...m, { role: 'assistant', content: '', kind: 'crisis' }]);
        else if (j.error === 'limit') { setStatus(j.status); setView('limit'); }
        else setMsgs((m) => [...m, { role: 'assistant', content: t('chat.err_general'), kind: 'error' }]);
        setStreaming(false);
        return;
      }
      const st = r.headers.get('x-mt-status');
      let after: Status | null = null;
      if (st) { try { after = JSON.parse(st); setStatus(after); } catch { /* geen status */ } }
      setMsgs((m) => [...m, { role: 'assistant', content: '' }]);
      const reader = r.body!.getReader();
      const dec = new TextDecoder();
      let full = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += dec.decode(value, { stream: true });
        const shown = full.replace(/\[\[CRISIS\]\]/g, '').replace(/\[\[?[A-Z]*\]?$/, '');
        setMsgs((m) => [...m.slice(0, -1), { role: 'assistant', content: shown }]);
      }
      if (full.includes('[[FOUT]]')) {
        setMsgs((m) => [...m.slice(0, -1), { role: 'assistant', content: t('chat.err_general'), kind: 'error' }]);
        void refreshStatus();
      } else if (full.trimStart().startsWith('[[CRISIS]]')) {
        const rest = full.replace('[[CRISIS]]', '').trim();
        setMsgs((m) => [...m.slice(0, -1), ...(rest ? [{ role: 'assistant' as const, content: rest }] : []), { role: 'assistant', content: '', kind: 'crisis' }]);
      }
      // Was dit de laatste vraag van vandaag? Laat dat dan meteen zien
      if (after && !after.canAsk && !full.includes('[[FOUT]]')) setView('limit');
    } catch {
      setMsgs((m) => [...m, { role: 'assistant', content: t('chat.err_network'), kind: 'error' }]);
    }
    setStreaming(false);
  };

  // Bericht aan Dennis, via EmailJS (zelfde als het contactformulier)
  const transcript = msgs
    .filter((m) => !m.kind && m.content)
    .map((m) => `${m.role === 'user' ? (lang === 'en' ? 'Visitor' : 'Bezoeker') : 'Kompas'}: ${m.content.replace(/\[\[GESPREK\]\]/g, '').trim()}`)
    .join('\n\n');
  const hasTranscript = transcript.length > 0;

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!mName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mEmail.trim()) || !mText.trim()) { setError(t('chat.msg_err_fields')); return; }
    setBusy(true);
    const body = mText.trim() + (mAttach && hasTranscript ? `\n\n----- ${t('chat.msg_transcript_label')} -----\n\n${transcript.slice(-6000)}` : '');
    try {
      const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: { from_name: `${mName.trim()} (via Kompas)`, from_email: mEmail.trim(), message: body },
        }),
      });
      if (r.ok) { setView('sent'); setMText(''); }
      else setError(t('chat.msg_err_send'));
    } catch { setError(t('chat.err_network')); }
    setBusy(false);
  };

  const left = status && !status.canAsk ? t('chat.left_none') : '';
  // Klein tellertje onder het invoerveld: 1/5 vandaag, plus eventuele extra vragen
  const counter = status && status.limit
    ? t('chat.counter', { used: status.used ?? 0, limit: status.total ?? status.limit })
    : '';
  const inChat = view === 'chat' || view === 'limit';

  const crisisCard = (
    <div className="rounded-2xl border border-red-300/40 bg-red-500/10 p-4 text-[14px] text-white space-y-2">
      <p className="font-semibold flex items-center gap-2"><Phone className="w-4 h-4 text-red-200" />{t('chat.crisis_title')}</p>
      <p>{t('chat.crisis_nl')}</p>
      <p className="font-semibold">{t('chat.crisis_112')}</p>
      <p className="text-white/75">
        {t('chat.crisis_other')}{' '}
        <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" className="underline text-golden">findahelpline.com</a>
      </p>
      <p className="text-white/75">{t('chat.crisis_stop')}</p>
    </div>
  );

  const field = 'w-full rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-[16px] text-white placeholder:text-white/40 focus:outline-none focus:border-golden';
  const backBtn = (to: View) => (
    <button type="button" onClick={() => { setError(''); setView(to); }} className="flex items-center gap-1 text-[14px] text-white/60 hover:text-white min-h-[40px]">
      <ChevronLeft className="w-4 h-4" />{t('chat.back')}
    </button>
  );

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label={t('chat.open')}
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[90] flex items-center gap-2.5 rounded-full bg-gradient-to-br from-golden to-gold-deep text-deep-blue font-semibold p-1.5 sm:pr-5 h-14 shadow-glow hover:scale-105 transition-transform"
        >
          <KompasAvatar size={44} badge={false} />
          <span className="hidden sm:inline text-[15px]">{t('chat.button')}</span>
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[110] sm:bg-black/60 sm:backdrop-blur-sm sm:grid sm:place-items-center sm:p-6" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('chat.title')}
            onClick={(e) => e.stopPropagation()}
            className="w-full h-full sm:w-[760px] sm:max-w-full sm:h-[min(720px,calc(100vh-48px))] flex flex-col sm:rounded-3xl overflow-hidden border border-white/10 bg-deep-blue shadow-float"
          >
            {/* Kop */}
            <div className="flex items-center gap-3 px-4 sm:px-6 py-3 border-b border-white/10 bg-gradient-to-r from-deep-blue to-sky-dark" style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }}>
              <KompasAvatar size={46} />
              <div className="flex-1 min-w-0 pl-1">
                <p className="font-serif text-white text-[22px] leading-tight">Kompas</p>
                <p className="text-[12px] sm:text-[13px] text-white/65 truncate">{inChat && left ? `${t('chat.subtitle_short')} · ${left}` : t('chat.subtitle')}</p>
              </div>
              {view !== 'message' && view !== 'sent' && view !== 'start' && (
                <button onClick={goMessage} className="hidden sm:inline-flex items-center gap-2 rounded-full border border-golden/50 text-golden px-4 h-10 text-[14px] hover:bg-golden/10">
                  <Mail className="w-4 h-4" />{t('chat.to_dennis')}
                </button>
              )}
              <button onClick={() => setOpen(false)} aria-label={t('chat.close')} className="w-11 h-11 grid place-items-center rounded-full text-white/70 hover:text-white hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Start: kiezen tussen Kompas en Dennis */}
            {view === 'start' && (
              <div className="flex-1 overflow-y-auto px-5 sm:px-10 py-6 sm:py-10">
                <div className="flex flex-col items-center text-center">
                  <KompasAvatar size={104} alive />
                  <h3 className="font-serif text-white text-[28px] sm:text-[32px] leading-tight mt-5">{t('chat.start_title')}</h3>
                  <p className="text-white/80 text-[15px] sm:text-[16px] leading-relaxed mt-3 max-w-[520px]">{t('chat.start_text')}</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 mt-8 max-w-[600px] mx-auto">
                  <button onClick={goChat} className="text-left rounded-2xl border-2 border-golden bg-golden/10 hover:bg-golden/15 p-5 transition-colors">
                    <span className="flex items-center gap-2 text-golden font-semibold text-[16px]"><MessageCircle className="w-5 h-5" />{t('chat.choice_ai')}</span>
                    <span className="block text-white/75 text-[14px] mt-1.5">{t('chat.choice_ai_sub')}</span>
                  </button>
                  <button onClick={goMessage} className="text-left rounded-2xl border border-white/20 hover:bg-white/5 p-5 transition-colors">
                    <span className="flex items-center gap-2 text-white font-semibold text-[16px]"><Mail className="w-5 h-5" />{t('chat.choice_dennis')}</span>
                    <span className="block text-white/75 text-[14px] mt-1.5">{t('chat.choice_dennis_sub')}</span>
                  </button>
                </div>
                <p className="text-center text-white/55 text-[13px] mt-6 max-w-[520px] mx-auto"><ShieldCheck className="inline w-4 h-4 text-golden -mt-0.5 mr-1.5" />{t('chat.disclaimer_ai')} {t('chat.disclaimer_therapy')}</p>
              </div>
            )}

            {/* Inloggen */}
            {view === 'welcome' && (
              <form onSubmit={startLogin} className="flex-1 overflow-y-auto px-5 sm:px-10 py-5 sm:py-8 space-y-4 max-w-[600px] w-full mx-auto">
                {backBtn('start')}
                <h3 className="font-serif text-white text-[26px] leading-tight">{t('chat.welcome_title')}</h3>
                <p className="text-white/80 text-[15px] leading-relaxed">{t('chat.welcome_text')}</p>
                <div className="rounded-2xl border border-golden/30 bg-golden/10 p-4 text-[14px] text-white/85 space-y-1.5">
                  <p className="flex items-start gap-2"><ShieldCheck className="w-4 h-4 text-golden flex-none mt-0.5" />{t('chat.disclaimer_ai')}</p>
                  <p className="pl-6">{t('chat.disclaimer_therapy')}</p>
                </div>
                <label className="block">
                  <span className="text-[13px] text-white/70">{t('chat.email_label')}</span>
                  <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} mt-1`} placeholder={t('chat.email_placeholder')} />
                </label>
                <label className="flex items-start gap-3 text-[14px] text-white/80 cursor-pointer">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 w-5 h-5 accent-[#FFD37A] flex-none" />
                  <span>
                    {t('chat.consent')}{' '}
                    <button type="button" onClick={() => setShowPrivacy(!showPrivacy)} className="underline text-golden">{t('chat.privacy_link')}</button>
                  </span>
                </label>
                {showPrivacy && (
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-[13px] text-white/75 whitespace-pre-line">{t('chat.privacy_text')}</div>
                )}
                {error && <p className="text-[14px] text-red-200">{error}</p>}
                <button type="submit" disabled={busy} className="btn-glow w-full !py-3 disabled:opacity-60">{busy ? t('chat.busy') : t('chat.send_code')}</button>
              </form>
            )}

            {view === 'code' && (
              <form onSubmit={checkCode} className="flex-1 overflow-y-auto px-5 sm:px-10 py-5 sm:py-8 space-y-4 max-w-[600px] w-full mx-auto">
                {backBtn('welcome')}
                <h3 className="font-serif text-white text-[26px] leading-tight">{t('chat.code_title')}</h3>
                <p className="text-white/80 text-[15px]">{t('chat.code_text', { email })}</p>
                <input
                  inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  className={`${field} text-center tracking-[0.5em] text-[24px] font-semibold`} placeholder="000000" aria-label={t('chat.code_title')}
                />
                {error && <p className="text-[14px] text-red-200">{error}</p>}
                <button type="submit" disabled={busy || code.length !== 6} className="btn-glow w-full !py-3 disabled:opacity-60">{busy ? t('chat.busy') : t('chat.login')}</button>
                <button type="button" onClick={() => void startLogin()} className="w-full text-[14px] text-white/60 underline min-h-[40px]">{t('chat.resend')}</button>
              </form>
            )}

            {/* Bericht aan Dennis */}
            {view === 'message' && (
              <form onSubmit={sendMessage} className="flex-1 overflow-y-auto px-5 sm:px-10 py-5 sm:py-8 space-y-4 max-w-[600px] w-full mx-auto">
                {backBtn(back)}
                <h3 className="font-serif text-white text-[26px] leading-tight">{t('chat.msg_title')}</h3>
                <p className="text-white/80 text-[15px] leading-relaxed">{t('chat.msg_text')}</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-[13px] text-white/70">{t('chat.msg_name')}</span>
                    <input value={mName} onChange={(e) => setMName(e.target.value)} autoComplete="name" className={`${field} mt-1`} />
                  </label>
                  <label className="block">
                    <span className="text-[13px] text-white/70">{t('chat.email_label')}</span>
                    <input type="email" value={mEmail} onChange={(e) => setMEmail(e.target.value)} autoComplete="email" className={`${field} mt-1`} placeholder={t('chat.email_placeholder')} />
                  </label>
                </div>
                <label className="block">
                  <span className="text-[13px] text-white/70">{t('chat.msg_message')}</span>
                  <textarea value={mText} onChange={(e) => setMText(e.target.value.slice(0, 2000))} rows={5} className={`${field} mt-1 resize-none`} placeholder={t('chat.msg_placeholder')} />
                </label>
                {hasTranscript && (
                  <label className="flex items-start gap-3 text-[14px] text-white/80 cursor-pointer">
                    <input type="checkbox" checked={mAttach} onChange={(e) => setMAttach(e.target.checked)} className="mt-1 w-5 h-5 accent-[#FFD37A] flex-none" />
                    <span>{t('chat.msg_attach')}</span>
                  </label>
                )}
                <p className="text-[12px] text-white/55">{t('chat.msg_privacy')}</p>
                {error && <p className="text-[14px] text-red-200">{error}</p>}
                <button type="submit" disabled={busy} className="btn-glow w-full !py-3 disabled:opacity-60 inline-flex items-center justify-center gap-2"><Send className="w-4 h-4" />{busy ? t('chat.busy') : t('chat.msg_send')}</button>
              </form>
            )}

            {view === 'sent' && (
              <div className="flex-1 overflow-y-auto px-5 sm:px-10 py-10 text-center flex flex-col items-center">
                <CheckCircle2 className="w-14 h-14 text-golden" />
                <h3 className="font-serif text-white text-[28px] leading-tight mt-4">{t('chat.sent_title')}</h3>
                <p className="text-white/80 text-[15px] mt-2 max-w-[460px]">{t('chat.sent_text')}</p>
                <button onClick={() => setView(back === 'message' || back === 'sent' ? 'start' : back)} className="btn-outline-glow !py-3 mt-6">{t('chat.sent_back')}</button>
              </div>
            )}

            {/* Chat */}
            {inChat && (
              <>
                <div ref={listRef} className="flex-1 overflow-y-auto px-4 sm:px-8 py-5 space-y-4">
                  {msgs.map((m, i) => {
                    if (m.kind === 'crisis') return <div key={i}>{crisisCard}</div>;
                    const wantsTalk = m.role === 'assistant' && m.content.includes('[[GESPREK]]');
                    const content = m.content.replace(/\[\[GESPREK\]\]/g, '').trim();
                    if (m.role === 'user') {
                      return (
                        <div key={i} className="flex justify-end">
                          <div className="max-w-[80%] rounded-2xl rounded-br-md px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap bg-golden text-deep-blue">{m.content}</div>
                        </div>
                      );
                    }
                    return (
                      <div key={i} className="flex gap-3 items-start">
                        <KompasAvatar size={32} badge={false} />
                        <div className="max-w-[85%]">
                          <div className={`rounded-2xl rounded-tl-md px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap ${m.kind === 'error' ? 'bg-red-500/10 border border-red-300/30 text-white/85' : 'bg-white/10 text-white'}`}>
                            {content ? rich(content) : <span className="inline-flex gap-1 py-1"><i className="w-2 h-2 rounded-full bg-white/60 animate-pulse" /><i className="w-2 h-2 rounded-full bg-white/60 animate-pulse [animation-delay:150ms]" /><i className="w-2 h-2 rounded-full bg-white/60 animate-pulse [animation-delay:300ms]" /></span>}
                          </div>
                          {wantsTalk && !streaming && (
                            <button onClick={goMessage} className="mt-2 inline-flex items-center gap-2 rounded-full border border-golden/60 text-golden px-4 py-2 text-[14px] hover:bg-golden/10">
                              <Mail className="w-4 h-4" />{t('chat.to_dennis')}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {view === 'limit' && (
                    <div className="rounded-2xl border border-golden/40 bg-golden/10 p-5 space-y-3 sm:ml-11">
                      <p className="font-serif text-white text-[21px] leading-tight">{t('chat.limit_title')}</p>
                      <p className="text-white/80 text-[14px]">{t('chat.limit_text', { count: status?.limit ?? 5 })}</p>
                      {STEUN_URL && (
                        <>
                          <p className="text-white/80 text-[14px]">{t('chat.support_extra')}</p>
                          <a href={STEUN_URL} target="_blank" rel="noopener noreferrer" className="btn-glow w-full !py-3 inline-flex items-center justify-center gap-2">
                            <Heart className="w-4 h-4" />{t('chat.support_button')}
                          </a>
                          <p className="text-[12px] text-white/60">{t('chat.support_same_email')}</p>
                          <button onClick={checkDonation} disabled={checking} className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-golden/50 text-golden px-4 py-2.5 text-[14px] hover:bg-golden/10 disabled:opacity-60">
                            <CheckCircle2 className="w-4 h-4" />{checking ? t('chat.support_checking') : t('chat.support_done')}
                          </button>
                          {notYet && <p className="text-[12px] text-white/70">{t('chat.support_not_yet')}</p>}
                        </>
                      )}
                      <button onClick={goMessage} className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-white/25 text-white px-4 py-2.5 text-[14px] hover:bg-white/5">
                        <Mail className="w-4 h-4" />{t('chat.to_dennis')}
                      </button>
                    </div>
                  )}
                </div>

                {view === 'chat' && (
                  <form onSubmit={send} className="border-t border-white/10 px-3 sm:px-6 pt-3" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
                    {error && <p className="text-[13px] text-red-200 px-1 pb-2">{error}</p>}
                    <div className="flex items-end gap-2">
                      <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value.slice(0, MAX_TEKENS))}
                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }}
                        rows={1}
                        placeholder={t('chat.placeholder')}
                        className={`${field} resize-none max-h-32 !py-2.5`}
                        aria-label={t('chat.placeholder')}
                      />
                      <button type="submit" disabled={streaming || !input.trim()} aria-label={t('chat.send')} className="flex-none w-12 h-12 rounded-full grid place-items-center bg-gradient-to-br from-golden to-gold-deep text-deep-blue disabled:opacity-50">
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap justify-between gap-x-3 text-[11px] text-white/50 px-1 pt-1.5">
                      <span>
                        {t('chat.footer_ai')}{' '}
                        <button type="button" onClick={goMessage} className="sm:hidden underline hover:text-golden">{t('chat.to_dennis')}</button>
                        {STEUN_URL && (
                          <>
                            {' '}
                            <a href={STEUN_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-golden">{t('chat.support_link')}</a>
                          </>
                        )}
                      </span>
                      <span>
                        {counter}
                        {/* Tekenteller alleen als het bericht bijna te lang wordt */}
                        {input.length > MAX_TEKENS - 50 && <span className="text-golden"> · {input.length}/{MAX_TEKENS}</span>}
                      </span>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
