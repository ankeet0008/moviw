import React, { useRef, useCallback } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import gsap from 'gsap';

/**
 * PageTransition — Diagonal wipe in accent color between routes.
 * A full-screen div wipes across on exit, holds, then reveals new page.
 */
export default function PageTransition() {
  const wipeRef = useRef(null);
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <div>
      {/* Wipe overlay */}
      <div ref={wipeRef} className="page-wipe" />
      {/* Current page content */}
      <div key={location.pathname}>
        {outlet}
      </div>
    </div>
  );
}

/**
 * Hook to trigger the page transition wipe animation.
 * Call animateOut() before navigation, then navigate after it resolves.
 */
export function usePageTransition() {
  const wipeRef = useRef(null);

  const setWipeRef = useCallback((ref) => {
    wipeRef.current = ref;
  }, []);

  const animateOut = useCallback(() => {
    return new Promise((resolve) => {
      if (!wipeRef.current) {
        resolve();
        return;
      }
      const tl = gsap.timeline({ onComplete: resolve });
      tl.fromTo(
        wipeRef.current,
        { x: '-105%', skewX: '-5deg' },
        { x: '0%', skewX: '-5deg', duration: 0.4, ease: 'power3.inOut' }
      );
    });
  }, []);

  const animateIn = useCallback(() => {
    if (!wipeRef.current) return;
    gsap.to(wipeRef.current, {
      x: '105%',
      skewX: '-5deg',
      duration: 0.4,
      ease: 'power3.inOut',
      delay: 0.05,
    });
  }, []);

  return { setWipeRef, animateOut, animateIn };
}
