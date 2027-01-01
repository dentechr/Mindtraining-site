import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Play, Heart } from 'lucide-react';

// Zelfde Gumroad-link als in Kompas (VITE_STEUN_URL in Netlify)
const STEUN_URL: string = import.meta.env.VITE_STEUN_URL || '';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection() {
  const { t } = useTranslation();

  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    const content = contentRef.current;
    const title = titleRef.current;
    const text = textRef.current;

    if (!section || !bg || !content || !title || !text) return;

    const ctx = gsap.context(() => {
      gsap.set([content, title, text], { opacity: 1, y: 0 });

      gsap.fromTo(bg,
        { y: '-10%', scale: 1.1 },
        { y: '10%', scale: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.5 } }
      );
      gsap.fromTo(content,
        { opacity: 0.3, y: 40 },
        { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: section, start: 'top 80%', end: 'top 40%', scrub: 0.5 } }
      );
      gsap.fromTo(title,
        { opacity: 0.3, y: 30 },
        { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: section, start: 'top 75%', end: 'top 45%', scrub: 0.5 } }
      );
      gsap.fromTo(text,
        { opacity: 0.3, y: 25 },
        { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: section, start: 'top 70%', end: 'top 40%', scrub: 0.5 } }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="about" className="section-full relative flex items-center py-24 lg:py-32">
      {/* Background */}
      <div ref={bgRef} className="absolute inset-0 w-full h-[120%] -top-[10%]">
        <img src="/images/about_mountains.jpg" alt="Mountain landscape" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-deep-blue via-deep-blue/70 to-deep-blue" />
        <div className="absolute inset-0 bg-gradient-to-r from-deep-blue/50 via-transparent to-deep-blue/50" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-12 xl:px-20">
        <div className="max-w-6xl mx-auto">

          {/* Header */}
          <div ref={contentRef} className="text-center mb-16">
            <span className="label-micro mb-4 block">{t('about.label')}</span>
            <h2 ref={titleRef} className="font-serif text-h2 text-white mb-8">
              {t('about.title')} <span className="text-golden">{t('about.title_highlight')}</span>
            </h2>
            <p ref={textRef} className="text-body text-white/80 max-w-3xl mx-auto leading-relaxed">
              {t('about.intro_full')}
              </p>
          </div>

          {/* Foto + bio blok */}
          <div className="glass-card p-8 lg:p-12 mb-12 flex flex-col lg:flex-row gap-10 items-center">
            <div className="flex-shrink-0">
              <div className="w-[166px] lg:w-[205px] aspect-[2/3] rounded-2xl overflow-hidden border-2 border-golden/40 shadow-float">
                <img
                  src="/images/about_foto.jpg"
                  alt="Dennis Regtien"
                  className="w-full h-full object-cover object-top"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/images/foto.png'; }}
                />
              </div>
            </div>

            <div className="flex-1 text-center lg:text-left">
              <h3 className="font-serif text-3xl text-white mb-2">
                {t('about.name')}
              </h3>
              <p className="text-golden text-sm mb-5 label-micro">{t('about.role')}</p>
              <p className="text-white/75 leading-relaxed mb-4" style={{ whiteSpace: 'pre-line' }}>
                {t('about.bio1_full')}
              </p>
              <p className="text-white/75 leading-relaxed mb-4" style={{ whiteSpace: 'pre-line' }}>
{t('about.bio2_full')}
              </p>
              <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-4 mt-6">
                <button onClick={() => document.getElementById('methode')?.scrollIntoView({ behavior: 'smooth' })} className="btn-glow flex items-center gap-2 group">
                  {t('hero.btn_methode')}
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </button>
                <button onClick={() => document.getElementById('videos')?.scrollIntoView({ behavior: 'smooth' })} className="btn-outline-glow flex items-center gap-2 group">
                  <Play className="w-5 h-5" />
                  {t('hero.btn_videos')}
                </button>
              </div>
              {STEUN_URL && (
                <div className="mt-8 rounded-2xl border border-golden/40 bg-golden/10 p-5 text-left">
                  <p className="font-serif text-white text-[22px] leading-tight flex items-center gap-2"><Heart className="w-5 h-5 text-golden" />{t('about.support_title')}</p>
                  <p className="text-white/80 text-[15px] mt-2">{t('about.support_text')}</p>
                  <a href={STEUN_URL} target="_blank" rel="noopener noreferrer" className="btn-glow mt-4 inline-flex items-center gap-2">
                    <Heart className="w-4 h-4" />{t('about.support_button')}
                  </a>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-sky-dark to-transparent pointer-events-none" />
    </section>
  );
}
