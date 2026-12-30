import { useTranslation } from 'react-i18next';
import { useState, useEffect, useRef, type TouchEvent } from 'react';
import { Youtube, ArrowRight } from 'lucide-react';

export default function VideosSection() {
  const { t } = useTranslation();

  const videos = [
    {
      title: t('videos.v0_title'),
      desc: t('videos.v0_desc'),
      embedUrl: 'https://www.youtube.com/embed/RVDm_wlro8g',
    },
    {
      title: t('videos.v2_title'),
      desc: t('videos.v2_desc'),
      embedUrl: 'https://www.youtube.com/embed/zANn5x0ofGU',
    },
    {
      title: t('videos.v3_title'),
      desc: t('videos.v3_desc'),
      embedUrl: 'https://www.youtube.com/embed/Qv0KESHDk1I',
    },
    {
      title: t('videos.v1_title'),
      desc: t('videos.v1_desc'),
      embedUrl: 'https://www.youtube.com/embed/XyR172Ydqh4',
    },
  ];

  // ── Carousel ──
  const getVisible = () => (typeof window !== 'undefined' && window.innerWidth < 768 ? 1 : 3);
  const [visible, setVisible] = useState(getVisible);
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const maxIndex = Math.max(0, videos.length - visible);

  useEffect(() => {
    const onResize = () => { setVisible(getVisible()); setIndex(0); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const prev = () => setIndex(i => Math.max(0, i - 1));
  const next = () => setIndex(i => Math.min(maxIndex, i + 1));
  const onTouchStart = (e: TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (dx < -50) next();
    if (dx > 50) prev();
    touchX.current = null;
  };

  return (
    <section id="videos" className="section-full relative flex items-center py-24 lg:py-32">
      {/* Background */}
      <div className="absolute inset-0 w-full h-[120%] -top-[10%]">
        <img src="/images/videos_ocean.jpg" alt="Ocean horizon" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-ocean via-ocean/80 to-deep-blue" />
        <div className="absolute inset-0 bg-gradient-to-r from-sky-blue/20 via-transparent to-lavender/20" />
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-64 overflow-hidden pointer-events-none">
        <div className="absolute bottom-0 left-[-10%] w-[120%] h-full bg-gradient-to-t from-deep-blue/50 to-transparent opacity-50"
          style={{ animation: 'drift 15s ease-in-out infinite alternate' }} />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-12 xl:px-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="label-micro mb-4 block">{t('videos.page_label')}</span>
            <h2 className="font-serif text-h2 text-white mb-4">
              {t('videos.page_title')} <span className="text-golden">{t('videos.page_title_highlight')}</span>
            </h2>
            <p className="text-body text-white/80 max-w-2xl mx-auto">
              {t('videos.intro')}
            </p>
          </div>

          {/* Video carousel */}
          <div className="relative">
            {index > 0 && (
              <button onClick={prev} aria-label="Vorige"
                className="absolute left-1 md:left-0 top-[28%] md:top-[22%] -translate-y-1/2 md:-translate-x-5 z-10 w-10 h-10 rounded-full bg-golden/85 hover:bg-golden flex items-center justify-center shadow-float transition-all">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg>
              </button>
            )}
            {index < maxIndex && (
              <button onClick={next} aria-label="Volgende"
                className="absolute right-1 md:right-0 top-[28%] md:top-[22%] -translate-y-1/2 md:translate-x-5 z-10 w-10 h-10 rounded-full bg-golden/85 hover:bg-golden flex items-center justify-center shadow-float transition-all">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
              </button>
            )}

            <div className="overflow-hidden" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <div className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${index * (100 / visible)}%)` }}>
                {videos.map((video) => (
                  <div key={video.embedUrl} className="video-card flex-none px-4" style={{ width: `${100 / visible}%` }}>
                    <div className="relative aspect-video mb-5 rounded-2xl overflow-hidden shadow-float bg-black/40">
                      <iframe
                        src={video.embedUrl}
                        title={video.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    </div>
                    <h3 className="font-serif text-xl text-white mb-2">{video.title}</h3>
                    <p className="text-sm text-white/60 leading-relaxed">{video.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Stipjes */}
            {maxIndex > 0 && (
              <div className="flex justify-center gap-2 mt-6">
                {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                  <button key={i} onClick={() => setIndex(i)} aria-label={`Ga naar ${i + 1}`}
                    className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-golden' : 'w-2 bg-white/30'}`} />
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12">
            <a href="https://www.youtube.com/@MindTrainingApp" target="_blank" rel="noopener noreferrer"
              className="btn-outline-glow inline-flex items-center gap-2 group">
              <Youtube className="w-5 h-5" />
              {t('videos.subscribe_yt')}
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </a>
            <a href="https://www.tiktok.com/@mindtrainingtiktok" target="_blank" rel="noopener noreferrer"
              className="btn-outline-glow inline-flex items-center gap-2 group">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.17 8.17 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z"/>
              </svg>
              {t('videos.follow_tt')}
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-deep-blue to-transparent pointer-events-none" />
    </section>
  );
}
