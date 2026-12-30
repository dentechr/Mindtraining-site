import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { useTranslation } from 'react-i18next';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import type { Pillar } from '../App';

gsap.registerPlugin(ScrollTrigger);

export default function MethodeSection({ onOpenPillar }: { onOpenPillar: (pillar: Pillar) => void }) {
  const { t, i18n } = useTranslation();

  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    const content = contentRef.current;
    const cards = cardsRef.current;

    if (!section || !bg || !content || !cards) return;

    const ctx = gsap.context(() => {
      gsap.set(content, { opacity: 1, y: 0 });
      const pillarCards = cards.querySelectorAll('.book-card');
      gsap.set(pillarCards, { opacity: 1, y: 0, rotateY: 0 });

      // Background parallax: zelfde als BooksSection
      gsap.fromTo(
        bg,
        { y: '-15%', scale: 1.1 },
        {
          y: '15%',
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        content,
        { opacity: 0.3, y: 40 },
        {
          opacity: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            end: 'top 45%',
            scrub: 0.5,
          },
        }
      );

      pillarCards.forEach((card, index) => {
        gsap.fromTo(
          card,
          { opacity: 0.3, y: 60, rotateY: -8 },
          {
            opacity: 1,
            y: 0,
            rotateY: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: cards,
              start: `top ${85 - index * 8}%`,
              end: `top ${55 - index * 8}%`,
              scrub: 0.5,
            },
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const isEN = i18n.language === 'en';
  const pi = (base: string) => {
    const dot = base.lastIndexOf('.');
    return isEN ? base.slice(0, dot) + '-gb' + base.slice(dot) : base;
  };

  const pillars: Pillar[] = [
    {
      title: t('pillars.mindfulness.title'),
      subtitle: t('pillars.mindfulness.subtitle'),
      desc: t('pillars.mindfulness.desc'),
      image: pi('/images/pillar_bewustzijn.jpg'),
    },
    {
      title: t('pillars.intentie.title'),
      subtitle: t('pillars.intentie.subtitle'),
      desc: t('pillars.intentie.desc'),
      image: pi('/images/pillar_intentie.jpg'),
    },
    {
      title: t('pillars.emotie.title'),
      subtitle: t('pillars.emotie.subtitle'),
      desc: t('pillars.emotie.desc'),
      image: pi('/images/pillar_emotie.jpg'),
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="methode"
      className="section-full relative flex items-center py-24 lg:py-32"
    >
      {/* Background: zelfde achtergrond als originele MethodSection */}
      <div ref={bgRef} className="absolute inset-0 w-full h-[130%] -top-[15%]">
        <img
          src="/images/about_mountains.jpg"
          alt="Mountains"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-sky-dark via-sky-dark/80 to-deep-blue" />
        <div className="absolute inset-0 bg-gradient-to-r from-lavender/10 via-transparent to-golden/10" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-12 xl:px-20">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div ref={contentRef} className="text-center mb-16">
            <span className="label-micro mb-4 block">{t('methode.aanpak_label')}</span>
            <h2 className="font-serif text-h2 text-white mb-4">
              {t('methode.title')} <span className="text-golden">{t('methode.title_highlight')}</span>
            </h2>
            <p className="text-body text-white/70 max-w-2xl mx-auto" style={{ whiteSpace: 'pre-line' }}>
              {t('methode.intro_long')}
            </p>
          </div>

          {/* Pillars Grid: exact zelfde structuur als boeken */}
          <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="book-card group relative cursor-pointer"
                style={{ perspective: '1000px' }}
                onClick={() => onOpenPillar(pillar)}
              >
                {/* Image — 25% kleiner */}
                <div className="relative max-w-[75%] mx-auto">
                <div className="relative aspect-[2/3] mb-6 rounded-2xl overflow-hidden shadow-float transition-all duration-700 group-hover:shadow-glow-lg group-hover:-translate-y-4">
                  <img
                    src={pillar.image}
                    alt={pillar.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep-blue/90 via-deep-blue/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  {/* Hover CTA */}
                  <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0">
                    <div className="w-full btn-glow text-sm py-3 flex items-center justify-center gap-2">
                      <ArrowRight className="w-4 h-4" />
                      {t('methode.more_info')}
                    </div>
                  </div>
                </div>
                </div>

                {/* Info */}
                <div className="text-center">
                  <h3 className="font-serif text-xl lg:text-2xl text-white mb-1 group-hover:text-golden transition-colors duration-300">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-golden mb-3">{pillar.subtitle}</p>
                  <p className="text-sm text-white/60 leading-relaxed">{pillar.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-ocean to-transparent pointer-events-none" />
    </section>
  );
}
