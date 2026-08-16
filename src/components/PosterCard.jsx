import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';

/**
 * PosterCard — Movie poster with 3D tilt-on-hover,
 * vignette, saturation toggle, image load shimmer, and grain flicker.
 */
export default function PosterCard({ movie, style = {}, showTitle = true, className = '' }) {
  const cardRef = useRef(null);
  const imgRef = useRef(null);
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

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
    if (!cardRef.current) return;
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
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      scale: 1.02,
      duration: 0.3,
      ease: 'power2.out',
    });
  };

  const handleClick = () => {
    if (movie?.id) {
      navigate(`/movie/${movie.id}`);
    }
  };

  const genreList = Array.isArray(movie.genre) ? movie.genre : ['Film'];
  const hasValidImage = Boolean(movie.poster && !imgError);

  return (
    <div
      ref={cardRef}
      className={`poster-card ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        cursor: 'pointer',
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
          background: movie.posterGradient || 'linear-gradient(160deg, #161618 0%, #0a0a0b 100%)',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '2px',
          boxShadow: isHovered
            ? '0 18px 45px rgba(0, 0, 0, 0.75), 0 0 25px rgba(255, 75, 43, 0.12)'
            : '0 8px 24px rgba(0, 0, 0, 0.5)',
          transition: 'box-shadow 0.4s ease',
        }}
      >
        {/* Loading shimmer if image loading */}
        {!imgLoaded && !imgError && movie.poster && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(90deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.02) 100%)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.8s infinite',
              zIndex: 1,
            }}
          />
        )}

        {/* Actual poster image */}
        {hasValidImage && (
          <img
            src={movie.poster}
            alt={`${movie.title} poster`}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: imgLoaded ? 1 : 0,
              filter: isHovered
                ? 'saturate(1.05) brightness(1)'
                : 'saturate(0.75) brightness(0.85)',
              transform: isHovered ? 'scale(1.03)' : 'scale(1)',
              transition: 'filter 0.4s ease, transform 0.4s ease, opacity 0.4s ease',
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
            padding: '2.5rem 1.25rem 1rem',
            background: 'linear-gradient(to top, rgba(10,10,11,0.92) 0%, rgba(10,10,11,0.6) 50%, transparent 100%)',
            zIndex: 2,
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.1rem, 1.8vw, 1.6rem)',
              color: 'var(--color-chalk)',
              lineHeight: 1.1,
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              textShadow: '0 2px 8px rgba(0,0,0,0.8)',
            }}
          >
            {movie.title}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.7rem',
              color: 'var(--color-smoke)',
              marginTop: '0.35rem',
              fontWeight: 400,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {genreList.slice(0, 2).join(' · ')}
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
              zIndex: 3,
              background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            }}
          />
        )}
      </div>

      {/* Title below poster */}
      {showTitle && (
        <div style={{ marginTop: '0.75rem' }}>
          <div className="text-card-title" style={{ color: 'var(--color-bone)', fontSize: '0.95rem' }}>
            {movie.title}
          </div>
          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--color-smoke)',
              marginTop: '0.2rem',
              fontWeight: 300,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <span>{movie.year}</span>
            <span>•</span>
            <span style={{ color: 'var(--color-ember)', fontWeight: 500 }}>★ {movie.rating}/10</span>
          </div>
        </div>
      )}

      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  );
}
