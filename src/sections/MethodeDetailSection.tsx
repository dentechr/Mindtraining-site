import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const pillars = [
  {
    num: '01',
    title: 'Adem',
    subtitle: 'De basis van aanwezigheid',
    desc: 'De adem is de enige autonome lichaamsfunctie die je bewust kunt sturen. Door bewust te ademen kalmer je het zenuwstelsel, vergroot je de concentratie en creëer je direct toegang tot het huidige moment. Elke sessie begint en eindigt met ademwerk.',
    image: '/images/method_hands_bowl.jpg',
  },
  {
    num: '02',
    title: 'Observeer',
    subtitle: 'Zien zonder oordeel',
    desc: 'De tweede pijler is het cultiveren van de getuige: het vermogen om gedachten, emoties en sensaties te observeren zonder erdoor meegesleurd te worden. Je leert het verschil tussen ervaren en reageren, tussen stimulus en respons.',
    image: '/images/practice_woman_side.jpg',
  },
  {
    num: '03',
    title: 'Keer terug',
    subtitle: 'Steeds opnieuw beginnen',
    desc: 'De geest zal afdwalen. Dat is niet het probleem: het probleem is denken dat afdwalen het probleem is. Terugkeren naar het hier en nu, zonder zelfkritiek, is de kern van de oefening. Elke terugkeer versterkt het bewustzijnspad.',
    image: '/images/guided_back_lotus.jpg',
  },
];

const stappen = [
  { num: '1', title: 'Begin met 10 minuten', desc: 'Zet elke ochtend tien minuten opzij. Geen telefoon, geen afleiding. Alleen jij en je adem.' },
  { num: '2', title: 'Gebruik de begeleide sessies', desc: 'De video\'s op deze site zijn speciaal ontworpen om je stap voor stap door de methode te leiden.' },
  { num: '3', title: 'Schrijf dagelijks', desc: 'Houd een kort dagboek bij. Wat merkte je op? Wat was moeilijk? Observeren begint met beschrijven.' },
  { num: '4', title: 'Verdiep met de boeken', desc: 'De boeken in mijn bibliotheek geven de theoretische en filosofische basis voor wat je in de praktijk ervaart.' },
];

export default function MethodeDetailSection({ onBack }: { onBack: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const header = headerRef.current;
    if (!section || !header) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(header, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative min-h-screen py-32 lg:py-40">
      {/* Background: zelfde stijl als de rest */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <img src="/images/about_mountains.jpg" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-sky-dark via-deep-blue/90 to-deep-blue" />
        <div className="absolute inset-0 bg-gradient-to-r from-lavender/5 via-transparent to-golden/5" />
      </div>

      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-12 xl:px-20">
        <div className="max-w-7xl mx-auto">

          {/* Terug knop */}
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white/60 hover:text-golden transition-colors duration-300 mb-12 group"
          >
            <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            <span className="text-sm font-medium">Terug</span>
          </button>

          {/* Header */}
          <div ref={headerRef} className="text-center mb-20">
            <span className="label-micro mb-4 block">Mijn Aanpak</span>
            <h1 className="font-serif text-h2 text-white mb-6">
              De <span className="text-golden">Methoderr</span>
            </h1>
            <p className="text-body text-white/70 max-w-2xl mx-auto leading-relaxed">
              Je hersenen zijn trainbaar.
Net als een spier.
Een gemiddeld mens denkt meer dan 6.000 gedachten per dag. 95% daarvan onbewust. Dezelfde gedachten, dezelfde overtuigingen, dezelfde patronen dag na dag herhaald. En wat je herhaalt, wordt werkelijkheid.
Dat is precies waar de naam vandaan komt. Mind Training. Het trainen van je aandacht, je focus en je overtuigingen. Niet eenmalig, maar consistent. Stap voor stap. Moment voor moment. Net zoals je een spiergroep traint in de sportschool door herhaling ontstaat verandering.
            </p>
          </div>

          {/* Drie pijlers */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-24">
            {pillars.map((pillar) => (
              <div key={pillar.num} className="glass-card overflow-hidden">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={pillar.image}
                    alt={pillar.title}
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <div className="p-8">
                  <span className="text-golden font-serif text-4xl font-semibold block mb-2">{pillar.num}</span>
                  <h3 className="font-serif text-2xl text-white mb-1">{pillar.title}</h3>
                  <p className="text-golden text-sm mb-4">{pillar.subtitle}</p>
                  <p className="text-white/70 text-sm leading-relaxed">{pillar.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Hoe te beginnen */}
          <div className="text-center mb-12">
            <span className="label-micro mb-4 block">Praktisch</span>
            <h2 className="font-serif text-h2 text-white">
              Hoe te <span className="text-golden">beginnen</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {stappen.map((stap) => (
              <div key={stap.num} className="glass-card p-6 flex gap-5 items-start">
                <span className="text-golden font-serif text-3xl font-semibold flex-shrink-0 leading-none">
                  {stap.num}
                </span>
                <div>
                  <h4 className="font-serif text-xl text-white mb-2">{stap.title}</h4>
                  <p className="text-white/65 text-sm leading-relaxed">{stap.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-deep-blue to-transparent pointer-events-none" />
    </section>
  );
}
