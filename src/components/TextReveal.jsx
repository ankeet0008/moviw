import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitTextToSpans } from '../utils/splitText';

gsap.registerPlugin(ScrollTrigger);

/**
 * TextReveal — animates text by splitting it into characters or words
 * and staggering them in with a skew + translate effect.
 *
 * @param {string} text - Text to reveal
 * @param {'chars'|'words'} splitMode - How to split
 * @param {string} className - Additional CSS classes for the wrapper
 * @param {boolean} triggerOnScroll - Use ScrollTrigger or animate on mount
 * @param {number} delay - Delay before animation starts
 * @param {string} tag - HTML tag for the wrapper element
 */
export default function TextReveal({
  text,
  splitMode = 'chars',
  className = '',
  triggerOnScroll = false,
  delay = 0,
  tag: Tag = 'div',
}) {
  const containerRef = useRef(null);
  const chars = splitTextToSpans(text, splitMode);

  useGSAP(() => {
    const elements = containerRef.current.querySelectorAll('.reveal-unit');
    if (!elements.length) return;

    const tl = gsap.timeline({
      delay,
      ...(triggerOnScroll
        ? {
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        : {}),
    });

    tl.fromTo(
      elements,
      {
        y: 50,
        opacity: 0,
        skewY: 4,
        rotateX: -15,
      },
      {
        y: 0,
        opacity: 1,
        skewY: 0,
        rotateX: 0,
        duration: 0.7,
        stagger: splitMode === 'chars' ? 0.025 : 0.08,
        ease: 'power3.out',
      }
    );
  }, { scope: containerRef });

  return (
    <Tag ref={containerRef} className={className} style={{ overflow: 'hidden' }}>
      {chars.map((char) =>
        char.isSpace ? (
          <span key={char.key} style={{ display: 'inline-block', width: '0.3em' }}>
            &nbsp;
          </span>
        ) : (
          <span
            key={char.key}
            className="reveal-unit"
            style={{
              display: 'inline-block',
              opacity: 0,
              willChange: 'transform, opacity',
            }}
          >
            {char.text}
          </span>
        )
      )}
    </Tag>
  );
}
