import React from 'react';

/**
 * Full-viewport SVG noise filter that simulates film grain.
 * Rendered as a fixed overlay with pointer-events: none.
 * Uses feTurbulence for organic noise texture.
 */
export default function FilmGrain() {
  return (
    <svg className="film-grain" aria-hidden="true">
      <filter id="grain-filter">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.65"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect
        width="100%"
        height="100%"
        filter="url(#grain-filter)"
      />
    </svg>
  );
}
