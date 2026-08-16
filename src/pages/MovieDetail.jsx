import React, { useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, Star, Clock, User, X, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import TextReveal from '../components/TextReveal';
import { useMovieById } from '../hooks/useMovies';

gsap.registerPlugin(ScrollTrigger);

export default function MovieDetail() {
  const { id } = useParams();
  const { movie, loading } = useMovieById(id);
  const navigate = useNavigate();

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '8rem 2rem' }}>
        <div
          style={{
            width: '48px',
            height: '48px',
            border: '3px solid rgba(255, 75, 43, 0.2)',
            borderTopColor: 'var(--color-flare)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            marginBottom: '1.5rem',
          }}
        />
        <h2 style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.1em', color: 'var(--color-chalk)', fontSize: '1.5rem' }}>
          LOADING CINEMA EXPERIENCE...
        </h2>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!movie) {
    return (
      <div style={{ padding: '8rem 3rem', textAlign: 'center', minHeight: '70vh' }}>
        <h1 className="text-section">Movie not found</h1>
        <p style={{ color: 'var(--color-smoke)', marginTop: '1rem' }}>The requested screening could not be located.</p>
        <Link to="/" className="btn-flare" style={{ marginTop: '2rem', display: 'inline-flex' }}>
          Back to Now Showing
        </Link>
      </div>
    );
  }

  return (
    <div style={{ overflow: 'hidden' }}>
      <ParallaxHero movie={movie} />
      <ContentSection movie={movie} navigate={navigate} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   PARALLAX HERO BACKDROP
   ═══════════════════════════════════════════════════════════ */
function ParallaxHero({ movie }) {
  const heroRef = useRef(null);

  useGSAP(() => {
    gsap.to('.detail-backdrop', {
      y: -120,
      ease: 'none',
      scrollTrigger: {
        trigger: heroRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }, { scope: heroRef });

  const backdropSrc = movie.backdrop || movie.poster;

  return (
    <section
      ref={heroRef}
      style={{
        position: 'relative',
        height: '75vh',
        minHeight: '520px',
        overflow: 'hidden',
      }}
    >
      {/* Backdrop with parallax */}
      <div
        className="detail-backdrop"
        style={{
          position: 'absolute',
          inset: '-120px 0 0 0',
          background: movie.backdropGradient || 'linear-gradient(135deg, #141416 0%, #08080a 100%)',
        }}
      >
        {backdropSrc && (
          <img
            src={backdropSrc}
            alt={`${movie.title} backdrop`}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.45,
              filter: 'saturate(0.7) contrast(1.1)',
            }}
          />
        )}
      </div>

      {/* Film grain */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.05,
          mixBlendMode: 'overlay',
          pointerEvents: 'none',
          background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Atmospheric bottom gradient fade */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(10,10,11,0.2) 0%, rgba(10,10,11,0.6) 60%, var(--color-void) 100%)',
          zIndex: 2,
        }}
      />

      {/* Vignette */}
      <div className="vignette-full" style={{ zIndex: 2 }} />

      {/* Title overlapping bottom edge */}
      <div
        className="mobile-p-base"
        style={{
          position: 'absolute',
          bottom: '1rem',
          left: '3rem',
          right: '3rem',
          zIndex: 3,
          maxWidth: '1200px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
          <span
            style={{
              background: 'var(--color-flare)',
              color: 'var(--color-chalk)',
              fontFamily: 'var(--font-display)',
              fontSize: '0.7rem',
              letterSpacing: '0.15em',
              padding: '0.2rem 0.6rem',
              textTransform: 'uppercase',
            }}
          >
            NOW SHOWING
          </span>
          <span style={{ color: 'var(--color-ember)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
            <Star size={14} fill="var(--color-ember)" /> {movie.rating}/10
          </span>
        </div>
        <TextReveal
          text={movie.title}
          splitMode="chars"
          className="text-hero"
          delay={0.2}
        />
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   CONTENT SECTION
   ═══════════════════════════════════════════════════════════ */
function ContentSection({ movie, navigate }) {
  const [selectedFormat, setSelectedFormat] = useState(movie.formats?.[0] || '2D');
  const [selectedTime, setSelectedTime] = useState(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const contentRef = useRef(null);

  useGSAP(() => {
    gsap.from('.detail-content', {
      y: 40,
      opacity: 0,
      duration: 0.8,
      delay: 0.4,
      ease: 'power3.out',
    });
  }, { scope: contentRef });

  const genreList = Array.isArray(movie.genre) ? movie.genre : ['Film'];
  const castList = Array.isArray(movie.cast) ? movie.cast : [];
  const showtimesList = Array.isArray(movie.showtimes) ? movie.showtimes : ['11:00 AM', '2:30 PM', '6:00 PM', '9:30 PM'];
  const formatsList = Array.isArray(movie.formats) ? movie.formats : ['2D', 'IMAX'];

  return (
    <section
      ref={contentRef}
      className="mobile-p-base"
      style={{
        padding: '2rem 3rem 6rem',
        position: 'relative',
        zIndex: 2,
        background: 'var(--color-void)',
      }}
    >
      <div
        className="detail-content detail-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '1.5fr 1fr',
          gap: '4rem',
          maxWidth: '1200px',
        }}
      >
        {/* Left: Details */}
        <div>
          {/* Meta row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
            }}
          >
            {genreList.map((g) => (
              <span
                key={g}
                style={{
                  padding: '0.3rem 0.75rem',
                  border: '1px solid var(--color-iron)',
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.75rem',
                  fontWeight: 400,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--color-smoke)',
                  background: 'rgba(255,255,255,0.02)',
                }}
              >
                {g}
              </span>
            ))}
            <span style={{ color: 'var(--color-smoke)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Clock size={14} color="var(--color-flare)" /> {movie.runtime}
            </span>
            <span style={{ color: 'var(--color-smoke)', fontSize: '0.85rem' }}>
              Year: <strong style={{ color: 'var(--color-bone)' }}>{movie.year}</strong>
            </span>
          </div>

          {/* Director */}
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.9rem',
              fontWeight: 300,
              color: 'var(--color-smoke)',
              marginBottom: '1.5rem',
            }}
          >
            Directed by <span style={{ color: 'var(--color-chalk)', fontWeight: 500 }}>{movie.director}</span>
          </div>

          {/* Synopsis */}
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '1.05rem',
              fontWeight: 300,
              color: 'var(--color-stone)',
              lineHeight: 1.75,
              maxWidth: '650px',
              marginBottom: '2.5rem',
            }}
          >
            {movie.synopsis}
          </p>

          {/* Watch Trailer button */}
          <button
            className="btn-ghost"
            onClick={() => setShowTrailer(true)}
            style={{
              marginBottom: '3rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.75rem 1.5rem',
              border: '1px solid var(--color-iron)',
              color: 'var(--color-chalk)',
              cursor: 'pointer',
              fontSize: '0.9rem',
              letterSpacing: '0.08em',
            }}
          >
            <Play size={16} fill="var(--color-flare)" color="var(--color-flare)" /> Watch Trailer
          </button>

          {/* Cast Strip */}
          {castList.length > 0 && (
            <div style={{ marginBottom: '3rem' }}>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.2rem',
                  letterSpacing: '0.15em',
                  color: 'var(--color-bone)',
                  marginBottom: '1.25rem',
                }}
              >
                TOP CAST
              </h3>
              <div
                style={{
                  display: 'flex',
                  gap: '1.5rem',
                  overflowX: 'auto',
                  paddingBottom: '1rem',
                  scrollbarWidth: 'none',
                }}
              >
                {castList.map((actor, idx) => (
                  <CastAvatar key={actor.name || idx} actor={actor} />
                ))}
              </div>
            </div>
          )}

          {/* Format Selector */}
          <div style={{ marginTop: '1rem' }}>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.2rem',
                letterSpacing: '0.15em',
                color: 'var(--color-bone)',
                marginBottom: '1rem',
              }}
            >
              FORMAT
            </h3>
            <FormatSelector
              formats={formatsList}
              selected={selectedFormat}
              onSelect={setSelectedFormat}
            />
          </div>

          {/* Showtime Grid */}
          <div style={{ marginTop: '2.5rem' }}>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.2rem',
                letterSpacing: '0.15em',
                color: 'var(--color-bone)',
                marginBottom: '1rem',
              }}
            >
              SELECT SHOWTIME
            </h3>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {showtimesList.map((time) => {
                const isSelected = selectedTime === time;
                return (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    style={{
                      padding: '0.7rem 1.4rem',
                      background: isSelected ? 'var(--color-flare)' : 'rgba(26, 26, 29, 0.7)',
                      border: `1px solid ${isSelected ? 'var(--color-flare)' : 'var(--color-iron)'}`,
                      color: isSelected ? 'var(--color-chalk)' : 'var(--color-bone)',
                      fontFamily: 'var(--font-body)',
                      fontSize: '0.9rem',
                      fontWeight: isSelected ? 600 : 400,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      letterSpacing: '0.04em',
                      boxShadow: isSelected ? '0 0 15px rgba(255, 75, 43, 0.4)' : 'none',
                    }}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
          </div>

          {/* SELECT SEATS CTA */}
          <div style={{ marginTop: '3rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <button
              className="btn-flare"
              style={{
                opacity: selectedTime ? 1 : 0.45,
                pointerEvents: selectedTime ? 'auto' : 'none',
                padding: '1rem 2.5rem',
                fontSize: '1rem',
              }}
              onClick={() => selectedTime && navigate(`/seats/${movie.id}`, { state: { showtime: selectedTime, format: selectedFormat } })}
            >
              SELECT SEATS <ArrowRight size={18} />
            </button>
            {!selectedTime && (
              <span style={{ fontSize: '0.8rem', color: 'var(--color-smoke)', fontStyle: 'italic' }}>
                Please select a showtime to proceed
              </span>
            )}
          </div>
        </div>

        {/* Right: Large Rating + Poster */}
        <div>
          {/* Large rating badge */}
          <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'baseline', gap: '0.4rem' }}>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '5.5rem',
                lineHeight: 0.9,
                color: 'var(--color-chalk)',
                letterSpacing: '-0.02em',
              }}
            >
              {movie.rating}
            </span>
            <span
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '1.3rem',
                fontWeight: 300,
                color: 'var(--color-smoke)',
              }}
            >
              /10
            </span>
            <Star
              size={24}
              fill="var(--color-ember)"
              color="var(--color-ember)"
              style={{ marginLeft: '0.6rem' }}
            />
          </div>

          {/* Poster with 3D tilt presentation */}
          <div
            style={{
              width: '100%',
              maxWidth: '380px',
              height: '520px',
              background: movie.posterGradient || 'linear-gradient(160deg, #1a1a1e 0%, #0a0a0c 100%)',
              transform: 'rotate(-1.5deg)',
              boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 30px rgba(255, 75, 43, 0.08)',
              position: 'relative',
              overflow: 'hidden',
              borderRadius: '3px',
              border: '1px solid rgba(255,255,255,0.06)',
            }}
          >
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
                }}
              />
            )}
            {/* Title on poster */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: '3.5rem 1.5rem 1.5rem',
                background: 'linear-gradient(to top, rgba(10,10,11,0.95) 0%, rgba(10,10,11,0.5) 60%, transparent 100%)',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '2rem',
                  color: 'var(--color-chalk)',
                  lineHeight: 1.1,
                  textTransform: 'uppercase',
                }}
              >
                {movie.title}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.8rem',
                  color: 'var(--color-smoke)',
                  marginTop: '0.4rem',
                  fontStyle: 'italic',
                  fontWeight: 300,
                }}
              >
                {movie.tagline}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trailer Modal */}
      {showTrailer && <TrailerModal onClose={() => setShowTrailer(false)} movie={movie} />}
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   CAST AVATAR WITH HEADSHOT & FALLBACK
   ═══════════════════════════════════════════════════════════ */
function CastAvatar({ actor }) {
  const [photoError, setPhotoError] = useState(false);
  const initials = (actor.name || '')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('');

  return (
    <div
      style={{
        flex: '0 0 auto',
        textAlign: 'center',
        cursor: 'default',
        width: '88px',
      }}
    >
      <div
        style={{
          width: '76px',
          height: '76px',
          borderRadius: '50%',
          background: 'var(--color-ash)',
          border: '2px solid var(--color-iron)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 0.6rem',
          position: 'relative',
          boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
        }}
      >
        {actor.photo && !photoError ? (
          <img
            src={actor.photo}
            alt={actor.name}
            onError={() => setPhotoError(true)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        ) : (
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.1rem',
              color: 'var(--color-smoke)',
              letterSpacing: '0.05em',
            }}
          >
            {initials || <User size={22} color="var(--color-smoke)" />}
          </div>
        )}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '0.75rem',
          fontWeight: 500,
          color: 'var(--color-bone)',
          letterSpacing: '0.02em',
          lineHeight: 1.2,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {actor.name}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '0.65rem',
          fontWeight: 300,
          color: 'var(--color-smoke)',
          marginTop: '0.2rem',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {actor.role}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   FORMAT SELECTOR
   ═══════════════════════════════════════════════════════════ */
function FormatSelector({ formats, selected, onSelect }) {
  const containerRef = useRef(null);
  const indicatorRef = useRef(null);

  useGSAP(() => {
    if (!containerRef.current || !indicatorRef.current) return;
    const buttons = containerRef.current.querySelectorAll('.format-btn');
    const activeIndex = formats.indexOf(selected);
    const activeBtn = buttons[activeIndex];
    if (!activeBtn) return;

    gsap.to(indicatorRef.current, {
      x: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      duration: 0.35,
      ease: 'back.out(1.7)',
    });
  }, { scope: containerRef, dependencies: [selected] });

  return (
    <div
      ref={containerRef}
      style={{
        display: 'inline-flex',
        position: 'relative',
        background: 'var(--color-ash)',
        padding: '4px',
        border: '1px solid var(--color-iron)',
      }}
    >
      <div
        ref={indicatorRef}
        style={{
          position: 'absolute',
          top: '4px',
          left: '4px',
          height: 'calc(100% - 8px)',
          background: 'var(--color-flare)',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      {formats.map((fmt) => (
        <button
          key={fmt}
          className="format-btn"
          onClick={() => onSelect(fmt)}
          style={{
            position: 'relative',
            zIndex: 1,
            padding: '0.5rem 1.6rem',
            background: 'transparent',
            border: 'none',
            fontFamily: 'var(--font-display)',
            fontSize: '0.95rem',
            letterSpacing: '0.1em',
            color: selected === fmt ? 'var(--color-chalk)' : 'var(--color-smoke)',
            cursor: 'pointer',
            transition: 'color 0.2s ease',
          }}
        >
          {fmt}
        </button>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TRAILER MODAL (Playable YouTube HD Player)
   ═══════════════════════════════════════════════════════════ */
function TrailerModal({ onClose, movie }) {
  const modalRef = useRef(null);

  useGSAP(() => {
    gsap.from(modalRef.current, {
      opacity: 0,
      duration: 0.3,
      ease: 'power3.out',
    });
    gsap.from('.modal-content', {
      scale: 0.92,
      opacity: 0,
      duration: 0.35,
      delay: 0.1,
      ease: 'power3.out',
    });
  }, { scope: modalRef });

  const handleClose = () => {
    gsap.to(modalRef.current, {
      opacity: 0,
      duration: 0.2,
      onComplete: onClose,
    });
  };

  // If movie has a defined youtubeId use it, otherwise fall back to search query embed
  const youtubeEmbedUrl = movie.youtubeId
    ? `https://www.youtube-nocookie.com/embed/${movie.youtubeId}?autoplay=1&rel=0`
    : `https://www.youtube-nocookie.com/embed?listType=search&list=${encodeURIComponent(movie.title + ' official trailer')}&autoplay=1`;

  return (
    <div
      ref={modalRef}
      className="modal-backdrop"
      onClick={handleClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.88)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '2rem',
      }}
    >
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '90vw',
          maxWidth: '960px',
          aspectRatio: '16/9',
          background: 'var(--color-carbon)',
          position: 'relative',
          borderRadius: '4px',
          overflow: 'hidden',
          boxShadow: '0 25px 80px rgba(0,0,0,0.9), 0 0 40px rgba(255, 75, 43, 0.2)',
          border: '1px solid var(--color-iron)',
        }}
      >
        <button
          onClick={handleClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'rgba(0,0,0,0.7)',
            border: '1px solid var(--color-iron)',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-chalk)',
            cursor: 'pointer',
            zIndex: 10,
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-flare)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,0.7)')}
        >
          <X size={20} />
        </button>

        <iframe
          src={youtubeEmbedUrl}
          title={`${movie.title} Official Trailer`}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
          }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    </div>
  );
}
