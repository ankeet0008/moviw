import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';

/**
 * PosterCard — Movie poster with 3D tilt-on-hover,
 * vignette, desaturation toggle, and grain flicker.
 */
export default function PosterCard({ movie, style = {}, showTitle = true, className = '' }) {
  const cardRef = useRef(null);
  const imgRef = useRef(null);
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateY = ((x - centerX) / centerX) * 8;
    const rotateX = ((centerY - y) / centerY) * 8;

    gsap.to(card, {
      rotateY,
      rotateX,
      duration: 0.3,
      ease: 'power2.out',
      transformPerspective: 800,
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    gsap.to(cardRef.current, {
      rotateY: 0,
      rotateX: 0,
      scale: 1,
      duration: 0.5,
      ease: 'power3.out',
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    gsap.to(cardRef.current, {
      scale: 1.02,
      duration: 0.3,
      ease: 'power2.out',
    });
  };

  const handleClick = () => {
    navigate(`/movie/${movie.id}`);
  };

  return (
    <div
      ref={cardRef}
      className={`poster-card ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        ...style,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      onClick={handleClick}
    >
      {/* Poster image or gradient fallback */}
      <div
        ref={imgRef}
        style={{
          width: '100%',
          height: '100%',
          background: movie.posterGradient,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Actual poster image if available */}
        {movie.poster && (
          <img
            src={movie.poster}
            alt={`${movie.title} poster`}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: isHovered ? 'saturate(1) brightness(1)' : 'saturate(0.7) brightness(0.85)',
              transition: 'filter 0.4s ease',
            }}
          />
        )}
        {/* Movie title overlay on poster */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '2rem 1rem 1rem',
            background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 100%)',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.2rem, 2vw, 1.8rem)',
              color: 'var(--color-chalk)',
              lineHeight: 1,
              letterSpacing: '0.02em',
              textTransform: 'uppercase',
            }}
          >
            {movie.title}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.7rem',
              color: 'var(--color-smoke)',
              marginTop: '0.3rem',
              fontWeight: 300,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}
          >
            {movie.genre.join(' · ')}
          </div>
        </div>

        {/* Hover grain flicker */}
        {isHovered && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 0.06,
              mixBlendMode: 'overlay',
              pointerEvents: 'none',
              background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            }}
          />
        )}
      </div>

      {/* Title below poster */}
      {showTitle && (
        <div style={{ marginTop: '0.75rem' }}>
          <div className="text-card-title" style={{ color: 'var(--color-bone)' }}>
            {movie.title}
          </div>
          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--color-smoke)',
              marginTop: '0.2rem',
              fontWeight: 300,
            }}
          >
            {movie.year} · {movie.rating}/10
          </div>
        </div>
      )}
    </div>
  );
}
