import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import { useRef, useLayoutEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BookOpen } from 'lucide-react';
import type { Book } from '../App';

gsap.registerPlugin(ScrollTrigger);

export default function BooksSection({ onOpenBook }: { onOpenBook: (book: Book) => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const booksRef = useRef<HTMLDivElement>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 1 : 3
  );

  useLayoutEffect(() => {
    const updateVisible = () => {
      const v = window.innerWidth < 768 ? 1 : 3;
      setVisibleCount(v);
      setCarouselIndex(0);
    };
    window.addEventListener('resize', updateVisible);
    return () => window.removeEventListener('resize', updateVisible);
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    const content = contentRef.current;
    const books = booksRef.current;

    if (!section || !bg || !content || !books) return;

    const ctx = gsap.context(() => {
      // Set initial visible states
      gsap.set(content, { opacity: 1, y: 0 });
      const bookCards = books.querySelectorAll('.book-card');
      gsap.set(bookCards, { opacity: 1, y: 0, rotateY: 0 });

      // Background parallax (bidirectional)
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

      // Content reveal (bidirectional)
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

      // Books stagger with floating effect (bidirectional)
      bookCards.forEach((card, index) => {
        gsap.fromTo(
          card,
          { opacity: 0.3, y: 60, rotateY: -8 },
          {
            opacity: 1,
            y: 0,
            rotateY: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: books,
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

  const { t } = useTranslation();
  const isEN = i18n.language === 'en';

  // Kies taalspecifiek plaatje als beschikbaar
  const img = (base: string) => {
    if (!isEN) return base;
    const parts = base.split('.');
    const candidate = `${parts[0]}-gb.${parts[1]}`;
    return candidate;
  };

  const books: Book[] = [
    {
      title: t('books.morning_title'),
      type: 'Script',
      author: 'Dennis Regtien',
      desc: t('books.morning_desc'),
      image: '/images/morning_mantra.png',
      rating: 5.0,
    },
    {
      title: t('books.vibratie_title'),
      type: 'Script',
      author: 'Dennis Regtien',
      desc: t('books.vibratie_desc'),
      image: '/images/vibratie_script.png',
      rating: 5.0,
    },
    {
      title: t('books.boek1_title'),
      type: 'Boek',
      author: 'Dennis & AI',
      desc: t('books.boek1_desc'),
      image: '/images/boek_1.png',
      rating: 4.9,
    },
    {
      title: t('books.boek2_title'),
      type: 'Boek',
      author: 'Dennis & AI',
      desc: t('books.boek2_desc'),
      image: '/images/boek_2.png',
      rating: 4.8,
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="bibliotheek"
      className="section-full relative flex items-center py-24 lg:py-32"
    >
      {/* Background Image */}
      <div ref={bgRef} className="absolute inset-0 w-full h-[130%] -top-[15%]">
        <img
          src="/images/books_sunrise.jpg"
          alt="Sunrise sky"
          className="w-full h-full object-cover"
        />
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-sky-dark via-sky-dark/80 to-deep-blue" />
        <div className="absolute inset-0 bg-gradient-to-r from-golden/10 via-transparent to-lavender/10" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-12 xl:px-20">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div ref={contentRef} className="text-center mb-16">
            <span className="label-micro mb-4 block">{t('bibliotheek.label')}</span>
            <h2 className="font-serif text-h2 text-white mb-4">
              {t('bibliotheek.title')}
            </h2>
            <p className="text-body text-white/70 max-w-2xl mx-auto">
              {t('bibliotheek.intro')}
            </p>
          </div>

          {/* Carousel */}
          <div className="relative">
            {/* Pijl links */}
            {carouselIndex > 0 && (
              <button
                onClick={() => setCarouselIndex(i => Math.max(0, i - 1))}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-5 z-10 w-10 h-10 rounded-full bg-golden/80 hover:bg-golden flex items-center justify-center shadow-float transition-all"
                aria-label="Vorige"
              ><svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg></button>
            )}
            {/* Pijl rechts */}
            {carouselIndex < books.length - visibleCount && (
              <button
                onClick={() => setCarouselIndex(i => Math.min(books.length - visibleCount, i + 1))}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-5 z-10 w-10 h-10 rounded-full bg-golden/80 hover:bg-golden flex items-center justify-center shadow-float transition-all"
                aria-label="Volgende"
              ><svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg></button>
            )}
          <div className="overflow-hidden">
          <div
            className="flex gap-6 transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(calc(-${carouselIndex} * (100% / ${visibleCount} + 8px)))` }}
          >
            {books.map((book, index) => (
              <div
                key={book.title}
                className="book-card group relative cursor-pointer flex-none w-full md:w-[calc(33.333%-16px)] min-w-[calc(100%/var(--visible))] perspective-1000" style={{flexShrink:0,flexBasis:`calc(100% / ${visibleCount} - 16px)`,perspective:"1000px"}}
                onClick={() => onOpenBook(book)}
              >
                {/* Book Cover: 20% kleiner via max-w */}
                <div className="relative max-w-[58%] mx-auto">
                  <div className="relative aspect-[2/3] mb-6 rounded-2xl overflow-hidden shadow-float transition-all duration-700 group-hover:shadow-glow-lg group-hover:-translate-y-4">
                    <img
                      src={img(book.image)}
                      alt={book.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-deep-blue/90 via-deep-blue/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    {/* Banners: index 2 = Coming Soon, index 3 = Coming Later */}
                    {(index === 2 || index === 3) && (
                      <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <div
                          className="absolute bg-golden/50 text-white font-bold text-sm tracking-widest text-center backdrop-blur-sm"
                          style={{
                            width: '160%',
                            top: '28%',
                            left: '-30%',
                            transform: 'rotate(-35deg)',
                            padding: '8px 0',
                            boxShadow: '0 2px 12px rgba(0,0,0,0.4)',
                            letterSpacing: '0.15em',
                          }}
                        >
                          {index === 2 ? t('bibliotheek.coming_soon') : t('bibliotheek.coming_later')}
                        </div>
                      </div>
                    )}

                  </div>
                </div>

                {/* Book Info */}
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <span className="inline-block text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-golden/20 text-golden border border-golden/30">
                      {(book as any).type === 'Script' ? t('bibliotheek.type_script') : t('bibliotheek.type_book')}
                    </span>
                    <span className="text-xs text-white/70 font-medium">{book.title}</span>
                  </div>
                  <p className="text-xs text-white/80 leading-relaxed mb-2">{book.desc}</p>
                  <div className="inline-flex items-center gap-1.5 text-xs text-deep-blue font-semibold bg-golden border border-golden rounded-full px-4 py-1.5 mt-1 shadow-sm">
                    <BookOpen className="w-3 h-3" />
                    {t('bibliotheek.more_info')}
                  </div>
                </div>
              </div>
            ))}
          </div>
          </div>
          </div>


        </div>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-ocean to-transparent pointer-events-none" />
    </section>
  );
}
