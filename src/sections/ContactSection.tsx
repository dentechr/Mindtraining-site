import { useRef, useLayoutEffect, useState } from 'react';
import { gsap } from 'gsap';
import { useTranslation } from 'react-i18next';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MessageSquare, Send, Check, MessageCircle } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const EMAILJS_SERVICE_ID  = 'service_nnla63n';
const EMAILJS_TEMPLATE_ID = 'template_fiq7954';
const EMAILJS_PUBLIC_KEY  = 'mPb12NYgt-bexO2Xa';

export default function ContactSection({ onScrollTo }: { onScrollTo?: (id: string) => void }) {
  const { t } = useTranslation();

  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const footerRef  = useRef<HTMLDivElement>(null);

  const [name,    setName]    = useState('');
  const [email,   setEmail]   = useState('');
  const [message, setMessage] = useState('');
  const [sent,    setSent]    = useState(false);
  const [sending, setSending] = useState(false);
  const [error,   setError]   = useState('');

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;
    const footer  = footerRef.current;
    if (!section || !content || !footer) return;

    const ctx = gsap.context(() => {
      gsap.set([content, footer], { opacity: 1, y: 0 });
      gsap.fromTo(content, { opacity: 0.3, y: 40 }, {
        opacity: 1, y: 0, ease: 'none',
        scrollTrigger: { trigger: section, start: 'top 80%', end: 'top 45%', scrub: 0.5 },
      });
      gsap.fromTo(footer, { opacity: 0.3 }, {
        opacity: 1, ease: 'none',
        scrollTrigger: { trigger: footer, start: 'top 95%', end: 'top 75%', scrub: 0.5 },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const handleSend = async () => {
    if (!name || !email || !message) return;
    setSending(true);
    setError('');

    try {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id:  EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id:     EMAILJS_PUBLIC_KEY,
          template_params: {
            from_name:  name,
            from_email: email,
            message:    message,
          },
        }),
      });

      if (res.ok) {
        setSent(true);
        setName(''); setEmail(''); setMessage('');
        setTimeout(() => setSent(false), 5000);
      } else {
        setError(t('contact.error'));
      }
    } catch {
      setError(t('contact.error'));
    } finally {
      setSending(false);
    }
  };

  return (
    <section ref={sectionRef} id="contact" className="relative bg-deep-blue py-24 lg:py-32">
      <div className="absolute inset-0 bg-gradient-to-b from-sky-light/20 via-deep-blue to-deep-blue pointer-events-none" />

      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-12 xl:px-20">
        <div className="max-w-5xl mx-auto">

          <div ref={contentRef} className="text-center mb-16">
            <span className="label-micro mb-4 block">{t('contact.label')}</span>
            <h2 className="font-serif text-h2 text-white mb-4">
              {t('contact.title')} <span className="text-golden">{t('contact.title_highlight')}</span>
            </h2>
            <p className="text-body text-white/80 max-w-2xl mx-auto mb-3">
              {t('contact.intro')}
            </p>
            <p className="text-white/60 max-w-xl mx-auto text-base leading-relaxed">
              {t('contact.personal')}
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">

            {/* Berichtenformulier */}
            <div className="glass-card p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-golden/20 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-golden" />
                </div>
                <div>
                  <h3 className="font-serif text-xl text-white">{t('contact.chat_title')}</h3>
                  <p className="text-white/40 text-xs mt-0.5">{t('contact.chat_sub')}</p>
                </div>
              </div>

              <div className="space-y-4">
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={t('contact.name')}
                  disabled={sent}
                  className="input-glow w-full"
                />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder={t('contact.email')}
                  disabled={sent}
                  className="input-glow w-full"
                />
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder={t('contact.message')}
                  rows={4}
                  disabled={sent}
                  className="input-glow w-full resize-none"
                />

                {error && (
                  <p className="text-red-400 text-sm">{error}</p>
                )}

                <button
                  onClick={handleSend}
                  disabled={!name || !email || !message || sending || sent}
                  className="btn-glow w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sent ? (
                    <><Check className="w-5 h-5" /> {t('contact.sent')}</>
                  ) : sending ? (
                    <>{t('contact.sending')}</>
                  ) : (
                    <><Send className="w-5 h-5" /> {t('contact.send')}</>
                  )}
                </button>
              </div>
            </div>

            {/* Socials — links naast formulier */}
            <div className="flex flex-col space-y-6 lg:order-first">

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-golden/20 flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-6 h-6 text-golden" />
                </div>
                <div>
                  <h3 className="font-serif text-xl text-white mb-2">{t('contact.follow')}</h3>
                  <p className="text-white/60 text-sm mb-3">{t('contact.social_intro')}</p>
                  <div className="flex gap-5">
                    {/* Social icons — hardcoded voor TypeScript compatibiliteit */}
                  <div className="flex gap-5">
                    {/* TikTok */}
                    <a href="https://www.tiktok.com/@mindtrainingtiktok" target="_blank" rel="noopener noreferrer"
                      className="flex flex-col items-center gap-1.5 group" aria-label="TikTok">
                      <div className="w-[50px] h-[50px] rounded-full bg-white/10 hover:bg-golden/30 flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                        <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.17 8.17 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z"/>
                        </svg>
                      </div>
                      <span className="text-white/40 text-xs group-hover:text-golden transition-colors">TikTok</span>
                    </a>
                    {/* YouTube */}
                    <a href="https://www.youtube.com/@MindTrainingApp" target="_blank" rel="noopener noreferrer"
                      className="flex flex-col items-center gap-1.5 group" aria-label="YouTube">
                      <div className="w-[50px] h-[50px] rounded-full bg-white/10 hover:bg-golden/30 flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                        <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                        </svg>
                      </div>
                      <span className="text-white/40 text-xs group-hover:text-golden transition-colors">YouTube</span>
                    </a>
                    {/* Instagram */}
                    <a href="https://www.instagram.com/mindtraininginsta" target="_blank" rel="noopener noreferrer"
                      className="flex flex-col items-center gap-1.5 group" aria-label="Instagram">
                      <div className="w-[50px] h-[50px] rounded-full bg-white/10 hover:bg-golden/30 flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                        <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                        </svg>
                      </div>
                      <span className="text-white/40 text-xs group-hover:text-golden transition-colors">Instagram</span>
                    </a>
                  </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <footer ref={footerRef} className="relative z-10 mt-24 pt-12 border-t border-white/10">
        <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-20">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left">
                <h3 className="font-serif text-2xl text-white mb-1">Mind Training</h3>
                <p className="text-sm text-white/50">{t('contact.footer_tagline')}</p>
              </div>
              <div className="flex flex-wrap justify-center gap-6">
                {[
                  { label: t('footer.home'),        id: 'hero'         },
                  { label: t('footer.about'),       id: 'about'        },
                  { label: t('footer.methode'),     id: 'methode'      },
                  { label: t('footer.bibliotheek'), id: 'bibliotheek'  },
                  { label: t('footer.videos'),      id: 'videos'       },
                  { label: t('footer.contact'),     id: 'contact'      },
                ].map((link) => (
                  <button
                    key={link.label}
                    onClick={() => onScrollTo ? onScrollTo(link.id) : document.getElementById(link.id)?.scrollIntoView({ behavior: 'smooth' })}
                    className="text-sm text-white/50 hover:text-golden transition-colors"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
              <div className="text-center md:text-right">
                <p className="text-sm text-white/50">{t('contact.footer_rights')}</p>
                <img
                  src="https://visitor-badge.laobi.icu/badge?page_id=mindtraining.info&left_color=%23333333&right_color=%23555555&left_text=bezoekers"
                  alt="Bezoekers"
                  className="mt-2 opacity-40"
                />
              </div>
            </div>
          </div>
        </div>
      </footer>
    </section>
  );
}
