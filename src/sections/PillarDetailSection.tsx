import React, { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, Check, BookOpen, X } from 'lucide-react';
import type { Pillar } from '../App';

gsap.registerPlugin(ScrollTrigger);


const pillarVideos: Record<string, string[]> = {
  'mindfulness': [
    'https://www.youtube.com/embed/inpok4MKVLM',
    'https://www.youtube.com/embed/avnwKOIOXFM',
    'https://www.youtube.com/embed/GTdEJwVOxg0',
    'https://www.youtube.com/embed/cVeyjwnxlIA',
    'https://www.youtube.com/embed/urhSMvTuQhw',
  ],
  'intentie': [
    'https://www.youtube.com/embed/Ctn8LeLBkkI',
    'https://www.youtube.com/embed/j94Iozm1emQ',
    'https://www.youtube.com/embed/OQOhhjPps2o',
    'https://www.youtube.com/embed/7gnu1aJw6_0',
    'https://www.youtube.com/embed/5Zktr94QkXQ',
  ],
  'emotie': [
    'https://www.youtube.com/embed/92AYcrA0HZc',
    'https://www.youtube.com/embed/g2KZbcfkhUQ',
    'https://www.youtube.com/embed/bjC8UfDlSmU',
    'https://www.youtube.com/embed/EoC2fdBYHG0',
    'https://www.youtube.com/embed/2g804-Y15K4',
  ],
};

// Image-to-key mapping voor taal-onafhankelijke lookup
const imageKeyMap: Record<string, string> = {
  '/images/pillar_bewustzijn.jpg': 'mindfulness',
  '/images/pillar_mindfulness.jpg': 'mindfulness',
  '/images/pillar_intentie.jpg': 'intentie',
  '/images/pillar_emotie.jpg': 'emotie',
};

// Stabiele video component: rendert niet opnieuw bij popup state change
const StableVideo = React.memo(({ video, title }: { video: string; title: string }) => (
  <div style={{ width: '90%', margin: '0 auto' }}>
    <div className="rounded-2xl overflow-hidden shadow-float w-full" style={{ aspectRatio: '16/9' }}>
      <iframe
        src={video}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="w-full h-full"
      />
    </div>
  </div>
));

// ── StepRow: tekst groot + popup via portal ────────────────────
function StepRow({ step, video, index }: {
  step: { num: string; title: string; desc: string };
  video: string;
  index: number;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const isEven = index % 2 === 0;

  // Sluit popup met Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open]);



  const TextCard = () => (
    <div
      onClick={() => setOpen(true)}
      className="glass-card p-8 cursor-pointer transition-all duration-300 hover:bg-white/15 hover:shadow-glow-lg hover:-translate-y-1 flex flex-col justify-center w-full h-full"
      style={{ minHeight: '220px' }}
    >
      <h4 className="text-white font-serif text-2xl mb-4">{step.title}</h4>
      <p className="text-white/65 leading-relaxed line-clamp-3">{step.desc}</p>
      <span className="text-golden text-xs mt-4 uppercase tracking-wider">{t('methode.read_more')}</span>
    </div>
  );

  const popup = open ? createPortal(
    <div
      onClick={() => setOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px',
        background: 'rgba(10, 20, 50, 0.55)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '860px',
          maxHeight: '80vh',
          overflowY: 'auto',
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(212,168,60,0.4) transparent',
          borderRadius: '20px',
          padding: '64px 56px',
          background: 'rgba(20, 40, 80, 0.97)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
          border: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <button
          onClick={() => setOpen(false)}
          style={{
            position: 'absolute', top: '20px', right: '20px',
            width: '40px', height: '40px', borderRadius: '50%',
            background: 'rgba(255,255,255,0.1)',
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <X style={{ width: '20px', height: '20px', color: 'white' }} />
        </button>
        <h3 style={{ fontFamily: 'serif', fontSize: '1.5rem', color: 'white', marginBottom: '20px', lineHeight: 1.3 }}>
          {step.title}
        </h3>
        <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '1rem', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>
          {step.desc}
        </p>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {isEven ? (
          <>
            {/* Desktop: tekst links, video rechts | Mobiel: tekst boven, video onder */}
            <TextCard />
            <StableVideo video={video} title={step.title} />
          </>
        ) : (
          <>
            {/* Desktop: video links, tekst rechts | Mobiel: tekst boven, video onder */}
            <div className="lg:hidden"><TextCard /></div>
            <div className="hidden lg:block lg:order-first"><StableVideo video={video} title={step.title} /></div>
            <div className="hidden lg:block"><TextCard /></div>
            <div className="lg:hidden"><StableVideo video={video} title={step.title} /></div>
          </>
        )}
      </div>
      {popup}
    </>
  );
}

export default function PillarDetailSection({
  pillar,
  onBack,
}: {
  pillar: Pillar;
  onBack: () => void;
}) {
  const { t } = useTranslation();

  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [practiced, setPracticed] = useState(false);

  const isEN_p = i18n.language === 'en';
  const pillarKey = imageKeyMap[pillar.image] || 'mindfulness';
  const pillarDisplayImage = isEN_p ? pillar.image.replace(/(\.[^.]+)$/, '-gb$1') : pillar.image;
  const rawPd = t(`pillarDetails.${pillarKey}`, { returnObjects: true });
  const pd: Record<string, string> = (rawPd && typeof rawPd === 'object') ? rawPd as Record<string, string> : {};

  const details = {
    intro:    pd.intro    || pillar.desc,
    longDesc: pd.longDesc || '',
    sections: [
      { title: pd.s1t, content: pd.s1c },
      { title: pd.s2t, content: pd.s2c },
      { title: pd.s3t, content: pd.s3c },
      { title: pd.s4t, content: pd.s4c },
      { title: pd.s5t, content: pd.s5c },
    ].filter((s): s is { title: string; content: string } => Boolean(s.title && s.content)),
    steps: [
      { num: '01', title: pd.p1t, desc: pd.p1d },
      { num: '02', title: pd.p2t, desc: pd.p2d },
      { num: '03', title: pd.p3t, desc: pd.p3d },
      { num: '04', title: pd.p4t, desc: pd.p4d },
      { num: '05', title: pd.p5t, desc: pd.p5d },
    ].filter((s): s is { num: string; title: string; desc: string } => Boolean(s.title && s.desc)),
    videos: pillarVideos[pillarKey] || [],
    quote: pd.quote || '',
  };

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const header = headerRef.current;
    const content = contentRef.current;
    if (!section || !header || !content) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(header,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }
      );
      gsap.fromTo(content,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', delay: 0.25 }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative min-h-screen py-32 lg:py-40">
      {/* Background */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <img src="/images/about_mountains.jpg" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-sky-dark via-deep-blue/95 to-deep-blue" />
        <div className="absolute inset-0 bg-gradient-to-r from-lavender/5 via-transparent to-golden/5" />
      </div>

      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-12 xl:px-20">
        <div className="max-w-5xl mx-auto">

          {/* Terug knop */}
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white/60 hover:text-golden transition-colors duration-300 mb-12 group"
          >
            <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            <span className="text-sm font-medium">{t('methode.back')}</span>
          </button>

          {/* Header met afbeelding + intro */}
          <div ref={headerRef} className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start mb-20">

            {/* Links: knop boven afbeelding */}
            <div className="flex flex-col items-center gap-6">
              <button
                onClick={() => {
                  document.getElementById('hoe-te-oefenen')?.scrollIntoView({ behavior: 'smooth' });
                  setPracticed(true);
                }}
                className="btn-glow flex items-center gap-2"
              >
                {practiced ? (
                  <><Check className="w-5 h-5" />{t('methode.btn_practiced')}</>
                ) : (
                  <>{t('methode.btn_practice')}</>
                )}
              </button>
              <div className="relative aspect-square w-full max-w-sm mx-auto lg:mx-0 rounded-2xl overflow-hidden shadow-float">
                <img
                  src={pillarDisplayImage}
                  alt={pillar.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Rechts: intro tekst */}
            <div>
              <span className="label-micro mb-4 block">{t('methode.label')} · {t('methode.three_pillars')}</span>
              <h1 className="font-serif text-h2 text-white mb-2 leading-tight">{pillar.title}</h1>
              <p className="text-golden text-base mb-6">{pillar.subtitle}</p>
              <p className="text-white/85 text-lg leading-relaxed mb-5 font-serif italic">
                {details.intro}
              </p>
              <p className="text-white/65 text-base leading-relaxed mb-8">
                {details.longDesc}
              </p>

              {/* Quote */}
              {details.quote && (
                <div className="glass-card p-6 border-l-4 border-golden/50 mb-8">
                  <p className="font-serif text-xl text-white/90 italic">"{details.quote}"</p>
                </div>
              )}
            </div>
          </div>

          {/* Kennissecties */}
          <div ref={contentRef}>
            {details.sections.length > 0 && (
              <div className="mb-20">
                <div className="text-center mb-12">
                  <span className="label-micro mb-4 block">{t('methode.knowledge')}</span>
                  <h2 className="font-serif text-h2 text-white">
                    {t('methode.all_about')} <span className="text-golden">{pillar.title}</span>
                  </h2>
                </div>
                <div className="space-y-6">
                  {details.sections.map((sec, i) => (
                    <div key={i} className="glass-card p-8">
                      <div className="flex items-start gap-5">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-golden/20 flex items-center justify-center mt-1">
                          <BookOpen className="w-5 h-5 text-golden" />
                        </div>
                        <div className="w-full">
                          <h3 className="font-serif text-xl text-white mb-3">{sec.title}</h3>
                          <p className="text-white/70 leading-relaxed">{sec.content}</p>
                          {details.steps[i] && (
                            <button
                              onClick={() => {
                                const el = document.getElementById(`stap-${i}`);
                                if (el) {
                                  const navHeight = 80;
                                  const top = el.getBoundingClientRect().top + window.scrollY - navHeight;
                                  window.scrollTo({ top, behavior: 'smooth' });
                                }
                              }}
                              className="mt-4 flex items-center gap-1.5 text-golden/80 hover:text-golden text-sm transition-colors group"
                            >
                              <span>{t('methode.go_to_exercise')}</span>
                              <svg className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Praktische stappen + Video's */}
            {details.steps.length > 0 && (
              <div id="hoe-te-oefenen">
                <div className="text-center mb-12">
                  <span className="label-micro mb-4 block">{t('methode.practical')}</span>
                  <h2 className="font-serif text-h2 text-white">
                    {t('methode.how_to')} <span className="text-golden">{t('methode.how_to_highlight')}</span>
                  </h2>
                </div>

                {/* Stappen met iframes: tekst groot + klikbaar, video klein */}
                <div className="space-y-10">
                  {details.steps.slice(0, 5).map((step, i) => (
                    <div key={step.num} id={`stap-${i}`}>
                      <StepRow step={step} video={details.videos[i]} index={i} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-deep-blue to-transparent pointer-events-none" />
    </section>
  );
}
