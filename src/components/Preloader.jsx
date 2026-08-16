import React, { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';

/**
 * Preloader — branded intro animation.
 * Letters assemble into "EOS CINEMAS" then iris-wedges rotate open to reveal the site.
 * Total duration ≤ 1.5s. Skippable on click.
 */
export default function Preloader({ onComplete }) {
  const preloaderRef = useRef(null);
  const [skipped, setSkipped] = useState(false);
  const letters = 'EOS CINEMAS'.split('');

  useEffect(() => {
    if (skipped) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (onComplete) onComplete();
        },
      });

      // Phase 1: Letters assemble (0 → 0.6s)
      tl.to('.preloader-letter', {
        y: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.04,
        ease: 'power3.out',
      });

      // Phase 2: Brief hold (0.6 → 0.8s)
      tl.to({}, { duration: 0.15 });

      // Phase 3: Iris opens — scale up text, fade out preloader (0.8 → 1.4s)
      tl.to('.preloader-text', {
        scale: 1.5,
        opacity: 0,
        duration: 0.4,
        ease: 'power3.in',
      });

      tl.to(
        preloaderRef.current,
        {
          clipPath: 'circle(150% at 50% 50%)',
          duration: 0.5,
          ease: 'power3.inOut',
        },
        '-=0.3'
      );

      tl.set(preloaderRef.current, { display: 'none' });
    }, preloaderRef);

    return () => ctx.revert();
  }, [skipped, onComplete]);

  const handleSkip = () => {
    setSkipped(true);
    gsap.to(preloaderRef.current, {
      opacity: 0,
      duration: 0.2,
      onComplete: () => {
        gsap.set(preloaderRef.current, { display: 'none' });
        if (onComplete) onComplete();
      },
    });
  };

  return (
    <div
      ref={preloaderRef}
      className="preloader"
      onClick={handleSkip}
      style={{ clipPath: 'circle(100% at 50% 50%)', cursor: 'pointer' }}
    >
      <div className="preloader-text-wrapper">
        <div className="preloader-text" aria-label="EOS Cinemas">
          {letters.map((letter, i) => (
            <span key={i} className="preloader-letter">
              {letter}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
