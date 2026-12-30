import { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navigation from './sections/Navigation';
import HeroSection from './sections/HeroSection';
import AboutSection from './sections/AboutSection';
import MethodeSection from './sections/MethodeSection';
import BooksSection from './sections/BooksSection';
import VideosSection from './sections/VideosSection';
import ContactSection from './sections/ContactSection';
import BookDetailSection from './sections/BookDetailSection';
import PillarDetailSection from './sections/PillarDetailSection';
import ChatWidget from './sections/ChatWidget';
import SessionSection from './sections/SessionSection';

gsap.registerPlugin(ScrollTrigger);

export type Book = {
  title: string;
  type?: string;
  author: string;
  desc: string;
  image: string;
  rating: number;
};

export type Pillar = {
  title: string;
  subtitle: string;
  desc: string;
  image: string;
};

type Page = 'home' | 'book' | 'pillar';

// Geopend vanaf het beginscherm (of met ?app in de link): alleen de Mind Moment tonen
const isAppMode = () =>
  typeof window !== 'undefined' &&
  (new URLSearchParams(window.location.search).has('app') ||
    window.matchMedia?.('(display-mode: standalone)').matches);

function App() {
  const mainRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<Page>('home');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedPillar, setSelectedPillar] = useState<Pillar | null>(null);
  // Bijhouden naar welke sectie we willen scrollen na terugkeer
  const pendingScroll = useRef<string | null>(null);

  useLayoutEffect(() => {
    ScrollTrigger.defaults({ toggleActions: 'play none none reverse' });
    ScrollTrigger.refresh();
    return () => { ScrollTrigger.getAll().forEach(st => st.kill()); };
  }, []);

  // Wordt aangeroepen als iemand op de hoofdpagina via nav navigeert
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  // Wordt aangeroepen als iemand op een detailpagina op een nav-link klikt
  const handleDetailNavigate = (id: string) => {
    pendingScroll.current = id;
    setPage('home');
    setSelectedBook(null);
    setSelectedPillar(null);
    window.scrollTo({ top: 0 });
  };

  // Na terugkeer naar home: scroll naar de gewenste sectie
  useLayoutEffect(() => {
    if (page === 'home' && pendingScroll.current) {
      const id = pendingScroll.current;
      pendingScroll.current = null;
      // Kleine delay zodat de secties eerst renderen
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  }, [page]);

  const handleOpenBook = (book: Book) => {
    setSelectedBook(book);
    setPage('book');
    window.history.pushState({ detail: 'book' }, '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseBook = () => {
    pendingScroll.current = 'bibliotheek';
    setPage('home');
    setSelectedBook(null);
    window.scrollTo({ top: 0 });
  };

  const handleOpenPillar = (pillar: Pillar) => {
    setSelectedPillar(pillar);
    setPage('pillar');
    window.history.pushState({ detail: 'pillar' }, '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClosePillar = () => {
    pendingScroll.current = 'methode';
    setPage('home');
    setSelectedPillar(null);
    window.scrollTo({ top: 0 });
  };

  // Browser terug-knop: sluit detail pagina
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      if (e.state?.detail === 'book' || e.state?.detail === 'pillar') return;
      if (page === 'book') handleCloseBook();
      if (page === 'pillar') handleClosePillar();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [page]);

  if (isAppMode()) {
    return (
      <div className="relative min-h-screen bg-deep-blue overflow-x-hidden">
        <div className="fixed inset-0 bg-gradient-to-b from-deep-blue via-sky-dark to-deep-blue pointer-events-none z-0" />
        <main className="relative z-10">
          <SessionSection appMode />
        </main>
      </div>
    );
  }

  if (page === 'book' && selectedBook) {
    return (
      <div className="relative min-h-screen bg-deep-blue overflow-x-hidden">
        <div className="fixed inset-0 bg-gradient-to-b from-deep-blue via-sky-dark to-deep-blue pointer-events-none z-0" />
        <Navigation onNavigate={handleDetailNavigate} />
        <main className="relative z-10">
          <BookDetailSection book={selectedBook} onBack={handleCloseBook} />
        </main>
        <ChatWidget />
      </div>
    );
  }

  if (page === 'pillar' && selectedPillar) {
    return (
      <div className="relative min-h-screen bg-deep-blue overflow-x-hidden">
        <div className="fixed inset-0 bg-gradient-to-b from-deep-blue via-sky-dark to-deep-blue pointer-events-none z-0" />
        <Navigation onNavigate={handleDetailNavigate} />
        <main className="relative z-10">
          <PillarDetailSection pillar={selectedPillar} onBack={handleClosePillar} />
        </main>
        <ChatWidget />
      </div>
    );
  }

  return (
    <div ref={mainRef} className="relative min-h-screen bg-deep-blue overflow-x-hidden">
      <div className="fixed inset-0 bg-gradient-to-b from-deep-blue via-sky-dark to-deep-blue pointer-events-none z-0" />
      {/* Op de hoofdpagina geen onNavigate — dan scrollt de nav direct */}
      <Navigation />
      <main className="relative z-10">
        <HeroSection />
        <AboutSection />
        <MethodeSection onOpenPillar={handleOpenPillar} />
        <BooksSection onOpenBook={handleOpenBook} />
        <VideosSection />
        <SessionSection />
        <ContactSection onScrollTo={scrollToSection} />
      </main>
      <ChatWidget />
    </div>
  );
}

export default App;
