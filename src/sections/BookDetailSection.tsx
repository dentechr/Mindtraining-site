import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, Download, BookOpen } from 'lucide-react';
import type { Book } from '../App';

gsap.registerPlugin(ScrollTrigger);

const bookImageKey: Record<string, string> = {
  '/images/vibratie_script.png': 'vibratie',
  '/images/morning_mantra.png': 'morning',
  '/images/morning_mantra.jpg': 'morning',
  '/images/boek_1.png': 'boek1',
  '/images/boek_2.png': 'boek2',
};

// Stabiele lookup op basis van image key (taal-onafhankelijk)
const detailsByKey: Record<string, {
  longDesc: string;
  highlights: string[];
  pages?: string;
  format: string;
  orderUrl?: string;
}> = {
  vibratie: {
    longDesc: 'Met dit krachtige, minimalistische ochtendritueel neem je de controle over je eigen energie terug. Gebaseerd op de wet van aantrekking: wie jouw energie en vibratie bepaalt, bepaalt wat je aantrekt. De wet van 17 seconden stelt dat een gedachte die je 17 seconden vasthoudt momentum opbouwt. Dit script helpt je elke ochtend de juiste toon te zetten.',
    highlights: [
      'De complete 17-seconden methode helder uitgelegd',
      'Een concreet 4-stappenplan om direct toe te passen',
      'Wekelijkse Uitlijning Tracker om je voortgang bij te houden',
    ],
    format: 'Script · PDF Document',
    orderUrl: 'https://mindtraining.gumroad.com/l/Dekrachtvanvibratie',
  },
};

const itemDetails: Record<string, {
  longDesc: string;
  highlights: string[];
  pages?: string;
  format: string;
  orderUrl?: string;
}> = {
  'Morning Mantra': {
    longDesc: 'Elke ochtend is een nieuw begin. Met de Morning Mantra-collectie start je je dag met bewuste intentie en kracht. Geen ingewikkelde rituelen — gewoon krachtige woorden die je mindset zetten voor de dag die voor je ligt. Gebruik ze als meditatie, als affirmatie, of lees ze simpelweg door terwijl je koffie zet.',
    highlights: [
      "Dagelijkse mantra's voor een bewuste ochtendroutine",
      'Gebaseerd op de drie pijlers: Mindfulness, Intentie en Emotie',
      'Kort en krachtig — klaar in 5 minuten',
      'Gratis te downloaden',
    ],
    format: 'Script · PDF Document',
    orderUrl: 'https://mindtraining.gumroad.com/l/morningmantra',
  },
  'Word regisseur over je eigen leven': {
    longDesc: 'Dit boek neemt je mee op een reis naar je eigen binnenwereld. Stap voor stap ontdek je hoe aangeleerde patronen en overtuigingen jouw leven sturen — en hoe jij die patronen kunt herkennen, doorbreken en herschrijven. Geschreven vanuit persoonlijke ervaring, aangescherpt met AI.',
    highlights: [
      'Praktische oefeningen bij elk hoofdstuk',
      'Gebaseerd op mindfulness, intentie en emotie',
      'Geschreven in begrijpelijke taal, geen jargon',
      'Inclusief persoonlijk verhaal van Dennis',
    ],
    pages: '±200 pagina\'s',
    format: 'Boek · E-book',
    orderUrl: '#',
  },
  'Jouw Verhaal, Jouw Werkelijkheid': {
    longDesc: 'Wat vertel jij jezelf elke dag? Het verhaal dat je jezelf vertelt bepaalt wat je ziet, wat je aantrekt en wie je wordt. In dit boek leer je dat verhaal bewust te onderzoeken en te herschrijven — zodat het jouw werkelijkheid wordt in plaats van een gevangenis.',
    highlights: [
      'Diep inzicht in het onderbewustzijn',
      'Oefeningen om je eigen verhaal te herkennen',
      'Koppeling met de wet van aantrekking',
      'Praktisch en toegankelijk geschreven',
    ],
    pages: '±180 pagina\'s',
    format: 'Boek · E-book',
    orderUrl: '#',
  },
};

export default function BookDetailSection({
  book,
  onBack,
}: {
  book: Book;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const isEN = i18n.language === 'en';
  const displayImage = isEN
    ? book.image.replace(/(\.[^.]+)$/, '-gb$1')
    : book.image;

  const sectionRef = useRef<HTMLElement>(null);
  const coverRef   = useRef<HTMLDivElement>(null);
  const infoRef    = useRef<HTMLDivElement>(null);

  const bookKey = bookImageKey[book.image] || 'boek1';
  const titleKeyMap: Record<string, string> = {
    vibratie: 'books.vibratie_title',
    morning:   'books.morning_title',
    boek1:   'books.boek1_title',
    boek2:   'books.boek2_title',
  };
  const liveTitle = t(titleKeyMap[bookKey] || 'books.boek1_title');
  const bd = t(`bookDetails.${bookKey}`, { returnObjects: true }) as Record<string, string>;

  const keyDetails = detailsByKey[bookKey];
  const baseDetails = itemDetails[book.title] ?? keyDetails;
  const detailsFromJSON = {
    longDesc: bd.longDesc || keyDetails?.longDesc || '',
    highlights: [bd.h1, bd.h2, bd.h3, bd.h4].filter(Boolean).length > 0
      ? [bd.h1, bd.h2, bd.h3, bd.h4].filter(Boolean)
      : keyDetails?.highlights ?? [],
    format: (book as any).type === 'Script' ? t('bibliotheek.format_script') : t('bibliotheek.format_book'),
    orderUrl: keyDetails?.orderUrl ?? baseDetails?.orderUrl ?? '#',
  };

  const details = detailsFromJSON.longDesc ? detailsFromJSON : (keyDetails ?? itemDetails[book.title] ?? {
    longDesc: book.desc,
    highlights: [],
    format: (book as any).type ?? 'Boek',
    orderUrl: '#',
  });

  const isScript = (book as any).type === 'Script';

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const cover   = coverRef.current;
    const info    = infoRef.current;
    if (!section || !cover || !info) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(cover, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.7, ease: 'power3.out' });
      gsap.fromTo(info,  { opacity: 0, x: 40 },  { opacity: 1, x: 0, duration: 0.7, ease: 'power3.out', delay: 0.1 });
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative min-h-screen py-32 lg:py-40">
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <img src="/images/about_mountains.jpg" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-sky-dark via-deep-blue/95 to-deep-blue" />
      </div>

      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-12 xl:px-20">
        <div className="max-w-5xl mx-auto">

          <button onClick={onBack}
            className="flex items-center gap-2 text-white/60 hover:text-golden transition-colors duration-300 mb-12 group">
            <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            <span className="text-sm font-medium">{t('bibliotheek.back')}</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">

            {/* Cover */}
            <div ref={coverRef} className="flex flex-col items-center gap-6">
              <div className="relative max-w-[65%] mx-auto w-full">
                <div className="relative aspect-[2/3] rounded-2xl overflow-hidden shadow-float">
                  <img src={displayImage} alt={book.title} className="w-full h-full object-cover" />
                  {/* Coming Soon / Later banners */}
                  {book.image === '/images/boek_1.png' && (
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                      <div className="absolute bg-golden/50 text-white font-bold text-sm tracking-widest text-center backdrop-blur-sm"
                        style={{ width:'160%', top:'28%', left:'-30%', transform:'rotate(-35deg)', padding:'8px 0', letterSpacing:'0.15em' }}>
                        COMING SOON
                      </div>
                    </div>
                  )}
                  {book.image === '/images/boek_2.png' && (
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                      <div className="absolute bg-golden/50 text-white font-bold text-sm tracking-widest text-center backdrop-blur-sm"
                        style={{ width:'160%', top:'28%', left:'-30%', transform:'rotate(-35deg)', padding:'8px 0', letterSpacing:'0.15em' }}>
                        COMING LATER
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Info */}
            <div ref={infoRef}>
              <span className="text-xs text-white/40 uppercase tracking-widest mb-2 block">{details.format}</span>
              <h1 className="font-serif text-h2 text-white mb-2 leading-tight">{liveTitle}</h1>
              <p className="text-golden text-sm mb-6">{t('bibliotheek.by')} {book.author}</p>

              <p className="text-white/75 leading-relaxed mb-6">{details.longDesc}</p>

              {details.highlights.length > 0 && (
                <div className="glass-card p-6 mb-6">
                  <h3 className="text-white font-medium mb-3 text-sm uppercase tracking-wider">{t('bibliotheek.what_you_get')}</h3>
                  <ul className="space-y-2">
                    {details.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2 text-white/70 text-sm">
                        <span className="text-golden mt-0.5 flex-shrink-0">✓</span>
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(details as any).pages && (
                <p className="text-white/40 text-sm mb-4">{(details as any).pages}</p>
              )}

              <a href={details.orderUrl ?? '#'} target="_blank" rel="noopener noreferrer" className="btn-glow inline-flex items-center gap-2">
                {isScript
                  ? bookKey === 'morning'
                    ? <><Download className="w-5 h-5" /> {t('bibliotheek.download')}</>
                    : <><Download className="w-5 h-5" /> {t('bibliotheek.download_paid')}</>
                  : <><BookOpen className="w-5 h-5" /> {t('bibliotheek.order')}</>
                }
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-deep-blue to-transparent pointer-events-none" />
    </section>
  );
}
