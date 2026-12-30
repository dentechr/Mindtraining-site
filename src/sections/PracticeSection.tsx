import { useRef, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface PracticeSectionProps {
  className?: string;
}

export default function PracticeSection({ className = '' }: PracticeSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const leftCardRef = useRef<HTMLDivElement>(null);
  const rightCardRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const linkRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const leftCard = leftCardRef.current;
    const rightCard = rightCardRef.current;
    const label = labelRef.current;
    const headline = headlineRef.current;
    const body = bodyRef.current;
    const link = linkRef.current;

    if (!section || !leftCard || !rightCard || !label || !headline || !body || !link) return;

    const ctx = gsap.context(() => {
      // Split headline into words
      const words = headline.innerText.split(' ');
      headline.innerHTML = words
        .map((word) => `<span class="inline-block overflow-hidden"><span class="word-inner inline-block">${word}</span></span>`)
        .join(' ');
      const wordInners = headline.querySelectorAll('.word-inner');

      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: 0.6,
        },
      });

      // ENTRANCE (0% - 30%)
      scrollTl
        .fromTo(
          leftCard,
          { x: '-60vw', opacity: 0, scale: 0.98 },
          { x: 0, opacity: 1, scale: 1, ease: 'none' },
          0
        )
        .fromTo(
          rightCard,
          { x: '60vw', opacity: 0, scale: 0.98 },
          { x: 0, opacity: 1, scale: 1, ease: 'none' },
          0
        )
        .fromTo(
          label,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, ease: 'none' },
          0.05
        )
        .fromTo(
          wordInners,
          { y: 26, opacity: 0, rotateX: 14 },
          { y: 0, opacity: 1, rotateX: 0, stagger: 0.02, ease: 'none' },
          0.08
        )
        .fromTo(
          body,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, ease: 'none' },
          0.15
        )
        .fromTo(
          link,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, ease: 'none' },
          0.2
        );

      // SETTLE (30% - 70%): Hold positions

      // EXIT (70% - 100%)
      scrollTl
        .fromTo(
          leftCard,
          { x: 0, opacity: 1 },
          { x: '-18vw', opacity: 0, ease: 'power2.in' },
          0.7
        )
        .fromTo(
          rightCard,
          { x: 0, opacity: 1 },
          { x: '18vw', opacity: 0, ease: 'power2.in' },
          0.7
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="practice"
      className={`section-pinned bg-sky-primary ${className}`}
    >
      {/* Left Media Card */}
      <div
        ref={leftCardRef}
        className="absolute left-[6vw] top-1/2 -translate-y-1/2 w-[42vw] h-[72vh] rounded-card overflow-hidden card-glow"
        style={{ opacity: 0 }}
      >
        <img
          src="/images/practice_woman_side.jpg"
          alt="Woman in peaceful meditation"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-sky-primary/20 to-transparent" />
      </div>

      {/* Right Text Card */}
      <div
        ref={rightCardRef}
        className="absolute left-[54vw] top-1/2 -translate-y-1/2 w-[40vw] h-[72vh] bg-white rounded-card card-glow p-[clamp(26px,2.6vw,40px)] flex flex-col justify-center"
        style={{ opacity: 0 }}
      >
        {/* Label */}
        <p ref={labelRef} className="label-micro mb-6" style={{ opacity: 0 }}>
          The Practice
        </p>

        {/* Headline */}
        <h2
          ref={headlineRef}
          className="font-serif text-h2 text-text-primary mb-6"
          style={{ perspective: '1000px', opacity: 0 }}
        >
          Stillness is a skill.
        </h2>

        {/* Body */}
        <p
          ref={bodyRef}
          className="text-body text-text-secondary leading-relaxed mb-8"
          style={{ opacity: 0 }}
        >
          We teach techniques you can use anywhere—before a meeting, on a
          commute, or in the quiet of morning. Small practices, repeated, become
          transformation.
        </p>

        {/* Link */}
        <button
          ref={linkRef}
          className="flex items-center gap-2 text-sm font-medium text-gold hover:text-gold-dark transition-colors duration-300 group"
          style={{ opacity: 0 }}
        >
          Read our approach
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </section>
  );
}
