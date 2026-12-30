import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import { Menu, Volume2, VolumeX, SkipBack, SkipForward } from 'lucide-react';

interface NavigationProps {
  onNavigate?: (sectionId: string) => void;
}

// ─── PLAYLIST ───────────────────────────────────────────────────
// Voeg hier YouTube video IDs toe of verwijder er een
// Het deel na ?v= in de YouTube URL, bijv:
// https://www.youtube.com/watch?v=XSsteD1WaVs → 'XSsteD1WaVs'
const PLAYLIST = [
  { id: 'XSsteD1WaVs', title: 'Uplifting music' },
  { id: 'bK_vOVlfBbw', title: 'Relaxing music' },
  { id: '77ZozI0rw7w', title: 'Meditatie music' },
  { id: '_eEeiQqC19I', title: 'Focus music' },
];
// ────────────────────────────────────────────────────────────────

export default function Navigation({ onNavigate }: NavigationProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('hero');
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lang, setLang] = useState(localStorage.getItem('mt_lang') || 'nl');
  const { t } = useTranslation();

  const toggleLang = () => {
    const newLang = lang === 'nl' ? 'en' : 'nl';
    setLang(newLang);
    i18n.changeLanguage(newLang);
    localStorage.setItem('mt_lang', newLang);
  };
  const [trackIndex, setTrackIndex] = useState(0);
  const iframeRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ytPlayer = useRef<any>(null);
  const ytReady = useRef(false);

  useEffect(() => {
    const sectionIds = ['hero', 'about', 'methode', 'bibliotheek', 'videos', 'sessie', 'contact'];
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      // Welke sectie staat nu bovenin beeld?
      let current = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      // Helemaal onderaan de pagina: contact actief
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = 'contact';
      setActiveId(current);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: t('nav.home'),         id: 'hero'         },
    { label: t('nav.about'),        id: 'about'        },
    { label: t('nav.methode'),      id: 'methode'      },
    { label: t('nav.bibliotheek'),  id: 'bibliotheek'  },
    { label: t('nav.videos'),       id: 'videos'       },
    { label: t('nav.sessie'),       id: 'sessie'       },
    { label: t('nav.contact'),      id: 'contact'      },
  ];

  const toggleAudio = () => {
    if (!ytPlayer.current) return;
    if (audioPlaying) {
      ytPlayer.current.pauseVideo();
    } else {
      ytPlayer.current.playVideo();
    }
    setAudioPlaying(!audioPlaying);
  };

  const goToTrack = (index: number) => {
    setTrackIndex(index);
    setAudioPlaying(true);
    if (ytPlayer.current && ytReady.current) {
      ytPlayer.current.loadVideoById(PLAYLIST[index].id);
    }
  };

  // YouTube IFrame API initialisatie
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;

    const initPlayer = () => {
      if (!iframeRef.current) return;
      ytPlayer.current = new win.YT.Player(iframeRef.current, {
        height: '1',
        width: '1',
        videoId: PLAYLIST[0].id,
        playerVars: {
          autoplay: 0,
          playsinline: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          rel: 0,
        },
        events: {
          onReady: () => {
            ytReady.current = true;
          },
          onStateChange: (e: any) => {
            // State 0 = ended → volgende nummer
            if (e.data === 0) {
              const next = (trackIndex + 1) % PLAYLIST.length;
              setTrackIndex(next);
              ytPlayer.current?.loadVideoById(PLAYLIST[next].id);
            }
          },
        },
      });
    };

    if (win.YT && win.YT.Player) {
      initPlayer();
    } else {
      // Script laden als het er nog niet is
      if (!document.getElementById('yt-api-script')) {
        const tag = document.createElement('script');
        tag.id = 'yt-api-script';
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }
      win.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      ytPlayer.current?.destroy();
      ytPlayer.current = null;
      ytReady.current = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const prevTrack = () => {
    const newIndex = (trackIndex - 1 + PLAYLIST.length) % PLAYLIST.length;
    goToTrack(newIndex);
  };

  const nextTrack = () => {
    const newIndex = (trackIndex + 1) % PLAYLIST.length;
    goToTrack(newIndex);
  };

  // De gouden knop opent de chat met Kompas (zie ChatWidget)
  const openChat = () => {
    setIsMobileMenuOpen(false);
    window.dispatchEvent(new CustomEvent('mt:open-chat'));
  };

  const handleClick = (id: string) => {
    setIsMobileMenuOpen(false);
    if (onNavigate) {
      onNavigate(id);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const currentTrack = PLAYLIST[trackIndex];
  const showPrev = trackIndex > 0;
  const showNext = trackIndex < PLAYLIST.length - 1;

  // Audio controls, naast logo
  const AudioControls = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`flex items-center gap-1 ${mobile ? '' : 'hidden xl:flex'}`}>
      {/* Vorige, alleen zichtbaar als niet op eerste nummer */}
      {showPrev && (
        <button
          onClick={prevTrack}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 hover:bg-golden/20 transition-all duration-300"
          aria-label="Vorig nummer"
          title={PLAYLIST[trackIndex - 1]?.title}
        >
          <SkipBack className="w-4 h-4 text-white/60" />
        </button>
      )}

      {/* Play/Pause */}
      <button
        onClick={toggleAudio}
        className="flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-golden/20 transition-all duration-300"
        aria-label={audioPlaying ? 'Geluid uit' : 'Geluid aan'}
        title={audioPlaying ? `${t('nav.stop')}: ${currentTrack.title}` : `${t('nav.play')}: ${currentTrack.title}`}
      >
        {audioPlaying
          ? <Volume2 className="w-5 h-5 text-golden" />
          : <VolumeX className="w-5 h-5 text-white/60" />
        }
      </button>

      {/* Volgende, alleen zichtbaar als niet op laatste nummer */}
      {showNext && (
        <button
          onClick={nextTrack}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 hover:bg-golden/20 transition-all duration-300"
          aria-label="Volgend nummer"
          title={PLAYLIST[trackIndex + 1]?.title}
        >
          <SkipForward className="w-4 h-4 text-white/60" />
        </button>
      )}
    </div>
  );

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${
        isScrolled ? 'glass-nav scrolled py-3' : 'glass-nav py-5'
      }`}>
        <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-20">
          <div className="flex items-center justify-between xl:grid xl:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] xl:gap-6">

            {/* Logo + audio controls */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => handleClick('hero')} className="flex items-center group flex-shrink-0">
                <img
                  src="/images/logo.png"
                  alt="Mind Training Logo"
                  className="h-[50px] w-auto max-w-none flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
                />
              </button>
              <AudioControls />
            </div>

            {/* Desktop nav links */}
            <div className="hidden xl:flex items-center gap-6 2xl:gap-9">
              {navLinks.map((link) => {
                const active = activeId === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => handleClick(link.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative py-2 text-sm 2xl:text-[15px] font-medium tracking-wide whitespace-nowrap transition-colors duration-300 after:absolute after:left-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-golden after:transition-all after:duration-300 ${
                      active
                        ? 'text-golden after:w-full'
                        : 'text-white/85 hover:text-white after:w-0 hover:after:w-full'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>

            {/* Desktop CTA + vlag rechts */}
            <div className="hidden xl:flex items-center gap-3 justify-self-end flex-shrink-0">
              <button onClick={openChat} className="btn-glow text-sm py-3 px-6 whitespace-nowrap">
                {t('nav.cta')}
              </button>
              <button
                onClick={toggleLang}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                title={lang === 'nl' ? 'Switch to English' : 'Wissel naar Nederlands'}
              >
                {lang === 'nl' ? (
                  <svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="20" height="14" fill="#012169"/><path d="M0 0L20 14M20 0L0 14" stroke="white" strokeWidth="2.5"/><path d="M0 0L20 14M20 0L0 14" stroke="#C8102E" strokeWidth="1.5"/><rect x="8.5" width="3" height="14" fill="white"/><rect y="5.5" width="20" height="3" fill="white"/><rect x="9" width="2" height="14" fill="#C8102E"/><rect y="6" width="20" height="2" fill="#C8102E"/></svg>
                ) : (
                  <svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="20" height="4.67" fill="#AE1C28"/><rect y="4.67" width="20" height="4.67" fill="white"/><rect y="9.33" width="20" height="4.67" fill="#21468B"/></svg>
                )}
                <span className="text-white/70 text-xs font-medium">{lang === 'nl' ? 'EN' : 'NL'}</span>
              </button>
            </div>

            {/* Hamburger */}
            <button
              className="xl:hidden p-2 text-white hover:text-golden transition-colors z-[110]"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <Menu className="w-7 h-7" />
            </button>

          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-[99] xl:hidden transition-opacity duration-300 ${
        isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}>
        <div className="absolute inset-0 bg-black/40" onClick={() => setIsMobileMenuOpen(false)} />

        <div
          className={`absolute top-0 left-0 h-full w-[80%] max-w-[320px] transition-transform duration-300 ease-out ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          style={{
            background: 'linear-gradient(180deg, rgba(30,60,114,0.98) 0%, rgba(58,123,213,0.98) 100%)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          {/* Header spacer, zelfde hoogte als nav balk */}
          <div className="h-[72px] border-b border-white/10 flex-shrink-0" />

          {/* Taalswitch mobiel */}
          <div className="px-5 pt-3 pb-3 border-b border-white/10 flex items-center justify-between">
            <span className="text-white/40 text-xs uppercase tracking-wider">Taal / Language</span>
            <button
              onClick={toggleLang}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              {lang === 'nl' ? (
                <svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="20" height="14" fill="#012169"/><path d="M0 0L20 14M20 0L0 14" stroke="white" strokeWidth="2.5"/><path d="M0 0L20 14M20 0L0 14" stroke="#C8102E" strokeWidth="1.5"/><rect x="8.5" width="3" height="14" fill="white"/><rect y="5.5" width="20" height="3" fill="white"/><rect x="9" width="2" height="14" fill="#C8102E"/><rect y="6" width="20" height="2" fill="#C8102E"/></svg>
              ) : (
                <svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="20" height="4.67" fill="#AE1C28"/><rect y="4.67" width="20" height="4.67" fill="white"/><rect y="9.33" width="20" height="4.67" fill="#21468B"/></svg>
              )}
              <span className="text-white/60 text-xs font-medium">{lang === 'nl' ? 'English' : 'Nederlands'}</span>
            </button>
          </div>

          {/* Audio controls mobiel */}
          <div className="px-5 pt-3 pb-3 border-b border-white/10">
            <p className="text-white/40 text-xs mb-2 uppercase tracking-wider">Muziek</p>
            <div className="flex items-center gap-3">
              <AudioControls mobile />
              <span className="text-white/60 text-sm truncate">
                {audioPlaying ? `▶ ${currentTrack.title}` : currentTrack.title}
              </span>
            </div>
          </div>

          {/* Nav links */}
          <div className="py-4">
            {navLinks.map((link, index) => (
              <button
                key={link.id}
                onClick={() => handleClick(link.id)}
                className={`w-full text-left px-5 py-2.5 ${activeId === link.id ? 'text-golden bg-white/5' : 'text-white/80'} hover:text-golden hover:bg-white/5 transition-all duration-300 ${
                  isMobileMenuOpen ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0'
                }`}
                style={{ transitionDelay: isMobileMenuOpen ? `${150 + index * 50}ms` : '0ms' }}
              >
                <span className="text-base font-medium">{link.label}</span>
              </button>
            ))}
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10">
            <button onClick={openChat} className="btn-glow w-full text-center py-1.5 text-sm">
              {t('nav.cta')}
            </button>
          </div>
        </div>
      </div>

      {/* YouTube IFrame API container */}
      <div
        ref={iframeRef}
        style={{ position: 'fixed', top: '-9999px', left: '-9999px', width: '1px', height: '1px', opacity: 0, pointerEvents: 'none' }}
      />
    </>
  );
}
