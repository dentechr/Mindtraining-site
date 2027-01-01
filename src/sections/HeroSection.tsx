import { useRef, useLayoutEffect, useMemo } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import KompasAvatar from '../components/KompasAvatar';

gsap.registerPlugin(ScrollTrigger);

// Introductievideo staat tijdelijk uit (nog niet opgenomen). Op true zetten om hem terug te zetten.
const TOON_INTRO_VIDEO = false;
const INTRO_VIDEO_ID = 'YOUR_VIDEO_ID';

export default function HeroSection() {
  const sectionRef   = useRef<HTMLElement>(null);
  const bgRef        = useRef<HTMLDivElement>(null);
  const cloud1Ref    = useRef<HTMLDivElement>(null);
  const cloud2Ref    = useRef<HTMLDivElement>(null);
  const contentRef   = useRef<HTMLDivElement>(null);
  const logoRef      = useRef<HTMLDivElement>(null);
  const subheadlineRef = useRef<HTMLDivElement>(null);
  const descRef      = useRef<HTMLDivElement>(null);
  const buttonsRef   = useRef<HTMLDivElement>(null);

  const { t } = useTranslation();

  const particles = useMemo(() =>
    Array.from({ length: 15 }, () => ({
      left:     `${Math.random() * 100}%`,
      top:      `${Math.random() * 100}%`,
      delay:    `${Math.random() * 5}s`,
      duration: `${4 + Math.random() * 4}s`,
      opacity:  0.3 + Math.random() * 0.4,
    })), []
  );


  useLayoutEffect(() => {
    const section     = sectionRef.current;
    const bg          = bgRef.current;
    const cloud1      = cloud1Ref.current;
    const cloud2      = cloud2Ref.current;
    const content     = contentRef.current;
    const logo        = logoRef.current;
    const subheadline = subheadlineRef.current;
    const desc        = descRef.current;
    const buttons     = buttonsRef.current;

    if (!section || !bg || !cloud1 || !cloud2 || !content || !logo || !subheadline || !desc || !buttons) return;

    const ctx = gsap.context(() => {
      gsap.set([bg, cloud1, cloud2, content, logo, subheadline, desc, buttons], {
        opacity: 1, y: 0, x: 0, scale: 1,
      });

      const tl = gsap.timeline({ delay: 0.3 });

      tl.fromTo(bg,      { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 1.5, ease: 'power2.out' });
      tl.fromTo(cloud1,  { opacity: 0, x: -100 },    { opacity: 0.6, x: 0, duration: 1.2, ease: 'power2.out' }, '-=1');
      tl.fromTo(cloud2,  { opacity: 0, x: 100 },     { opacity: 0.4, x: 0, duration: 1.2, ease: 'power2.out' }, '-=1');
      tl.fromTo(content, { opacity: 0, y: 50 },      { opacity: 1, y: 0, duration: 1, ease: 'power2.out' },     '-=0.5');
      tl.fromTo(logo,    { opacity: 0, y: 40 },      { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' },   '-=0.5');
      tl.fromTo(subheadline, { y: 30, opacity: 0 },  { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' },  '-=0.3');
      tl.fromTo(desc,    { y: 30, opacity: 0 },      { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' },  '-=0.5');
      tl.fromTo(buttons, { y: 30, opacity: 0 },      { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' },  '-=0.5');

      gsap.fromTo(bg, { y: '0%', scale: 1 }, {
        y: '20%', scale: 1.1, ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.5 },
      });
      gsap.fromTo(cloud1, { x: '0%' }, {
        x: '-10%', ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.5 },
      });
      gsap.fromTo(cloud2, { x: '0%' }, {
        x: '10%', ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.5 },
      });
      gsap.fromTo(content, { y: 0 }, {
        y: -50, ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.5 },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="hero" className="section-full relative flex items-start lg:items-center justify-center min-h-screen">

      <div ref={bgRef} className="absolute inset-0 w-full h-full">
        <img src="/images/hero_mountain_sunrise.jpg" alt="Mountain sunrise" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-deep-blue/70 via-deep-blue/40 to-deep-blue/85" />
      </div>

      <div ref={cloud1Ref} className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[20%] left-[-10%] w-[50%] h-[30%] bg-gradient-to-r from-white/20 to-transparent rounded-full blur-3xl cloud-drift-slow" />
        <div className="absolute top-[40%] right-[-5%] w-[40%] h-[25%] bg-gradient-to-l from-white/15 to-transparent rounded-full blur-3xl cloud-drift-medium" />
      </div>
      <div ref={cloud2Ref} className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-[30%] left-[10%] w-[30%] h-[20%] bg-gradient-to-r from-lavender/20 to-transparent rounded-full blur-3xl cloud-drift-medium" />
      </div>

      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((p, i) => (
          <div key={i} className="absolute w-1 h-1 bg-golden rounded-full animate-float"
            style={{ left: p.left, top: p.top, animationDelay: p.delay, animationDuration: p.duration, opacity: p.opacity }} />
        ))}
      </div>

      <div ref={contentRef} className="relative z-10 w-full px-4 sm:px-6 lg:px-12 xl:px-20 pt-20 sm:pt-28 lg:pt-40">
        <div className="max-w-5xl mx-auto text-center">

          <div ref={subheadlineRef} className="mb-8">
            <p className="font-serif text-white leading-snug mb-3" style={{ fontSize: 'clamp(32px, 3.8vw, 58px)', whiteSpace: 'pre-line', textShadow: '0 2px 20px rgba(0,0,0,0.9), 0 4px 40px rgba(0,0,0,0.6)' }}>
              {t('hero.subheadline')}
            </p>
            <p className="font-serif italic text-white/90 leading-snug" style={{ fontSize: 'clamp(20px, 2vw, 29px)', textShadow: '0 2px 16px rgba(0,0,0,0.9)' }}>
              {t('hero.subheadline2')}
            </p>
          </div>

          {/* Tekst, dan video eronder, dan slotzin */}
          <div ref={descRef} className="max-w-3xl mx-auto mb-10 space-y-6">

            {/* Tekst */}
            <div className="text-center space-y-3">
              {/* Foto naast de huppelzin */}
              <div className="flex items-center gap-4 md:gap-6 text-left max-w-3xl mx-auto">
                <div className="flex-shrink-0 w-[70px] h-[70px] md:w-[106px] md:h-[106px] rounded-full overflow-hidden border-2 border-golden/60 shadow-float">
                  <img src="/images/foto.png" alt="Dennis Regtien" className="w-full h-full object-cover" />
                </div>
                <div className="space-y-2">
                  <p className="text-golden text-[15px] md:text-[17px] leading-relaxed" style={{ textShadow: '0 2px 16px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.8)' }}>
                    {t('hero.p1')}
                  </p>
                  <p className="hidden md:block text-white/80 text-sm md:text-base leading-relaxed" style={{ textShadow: '0 2px 12px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.7)' }}>
                    {t('hero.p2')}
                  </p>
                </div>
              </div>
              {/* Op de telefoon staat dit stuk onder de foto, over de hele breedte */}
              <p className="md:hidden text-white/80 text-sm leading-relaxed pt-1" style={{ textShadow: '0 2px 12px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.7)' }}>
                {t('hero.p2')}
              </p>

              {/* Gouden scheiding */}
              <div className="flex items-center justify-center gap-2 py-5">
                <div className="h-px w-12 bg-golden/50" />
                <div className="w-1.5 h-1.5 rounded-full bg-golden/70" />
                <div className="h-px w-12 bg-golden/50" />
              </div>

              <p className="text-white/80 text-sm md:text-base leading-relaxed" style={{ textShadow: '0 2px 12px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.7)' }}>
                {t('hero.p3')}
              </p>

              {/* De drie pijlers */}
              <div className="flex items-center justify-center gap-2 pt-2">
                <Sparkles className="w-4 h-4 text-golden flex-shrink-0" />
                <span className="label-micro">{t('hero.label')}</span>
                <Sparkles className="w-4 h-4 text-golden flex-shrink-0" />
              </div>
            </div>

            {/* Kompas: klein in beeld, groot na een klik */}
            <div className="flex flex-col items-center gap-4">
              <p className="text-white/85 text-sm md:text-base leading-relaxed max-w-2xl" style={{ textShadow: '0 2px 12px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.7)' }}>
                {t('hero.kompas_text')}
              </p>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('mt:open-chat', { detail: { to: 'kompas' } }))}
                className="group inline-flex items-center gap-3 rounded-full border-[1.5px] border-golden/60 bg-deep-blue/70 backdrop-blur-md py-2 pl-2 pr-7 text-left shadow-[0_0_36px_rgba(255,211,122,0.25)] transition-all hover:border-golden hover:shadow-[0_0_46px_rgba(255,211,122,0.4)] hover:-translate-y-0.5"
              >
                <KompasAvatar size={64} badge={false} alive />
                <span className="flex flex-col leading-tight">
                  <span className="text-white font-semibold text-[17px] md:text-[19px]">{t('hero.kompas_btn')} <span className="text-golden">Kompas</span></span>
                  <span className="text-white/70 text-[13px] md:text-[14px] mt-0.5">{t('hero.kompas_sub')}</span>
                </span>
              </button>
            </div>

            {/* Introductievideo, tijdelijk uit tot de video is opgenomen.
                Plek: tussen de Kompas-knop en de slotzin.
                Maat: 90% van de tekstkolom (max-w-3xl, dus max. ca. 691 px breed), 16:9, afgeronde hoeken (rounded-2xl).
                Terugzetten: zet TOON_INTRO_VIDEO op true en vul je YouTube video-ID in. */}
            {TOON_INTRO_VIDEO && (
              <div className="w-[90%] mx-auto">
              <div className="rounded-2xl overflow-hidden shadow-float aspect-video bg-deep-blue/60 backdrop-blur-sm ring-1 ring-white/10">
                {/* Vul hierboven INTRO_VIDEO_ID in met jouw YouTube video-ID */}
                <iframe
                  src={`https://www.youtube.com/embed/${INTRO_VIDEO_ID}`}
                  title="Mind Training Introductie"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
              </div>
            )}

            {/* Slotzin */}
            <p className="font-serif text-xl text-golden text-center leading-relaxed" style={{ textShadow: '0 1px 8px rgba(0,0,0,0.6)' }}>
              {t('hero.closing')}
            </p>

          </div>

          <div ref={buttonsRef} />

        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-deep-blue to-transparent pointer-events-none" />
    </section>
  );
}
