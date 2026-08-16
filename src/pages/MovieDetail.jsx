import React, { useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, Star, Clock, User, X, ArrowRight } from 'lucide-react';
import TextReveal from '../components/TextReveal';
import { useMovieById } from '../hooks/useMovies';

gsap.registerPlugin(ScrollTrigger);

export default function MovieDetail() {
  const { id } = useParams();
  const { movie, loading } = useMovieById(id);
  const navigate = useNavigate();

  if (loading) {
    return (
      <div style={{ padding: '8rem 3rem', textAlign: 'center' }}>
        <h1 className="text-section">Loading movie...</h1>
      </div>
    );
  }

  if (!movie) {
    return (
      <div style={{ padding: '8rem 3rem', textAlign: 'center' }}>
        <h1 className="text-section">Movie not found</h1>
        <Link to="/" className="btn-flare" style={{ marginTop: '2rem', display: 'inline-flex' }}>
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div>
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
    // Parallax: backdrop moves at 0.5x scroll speed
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

  return (
    <section
      ref={heroRef}
      style={{
        position: 'relative',
        height: '75vh',
        minHeight: '500px',
        overflow: 'hidden',
      }}
    >
      {/* Backdrop with parallax */}
      <div
        className="detail-backdrop"
        style={{
          position: 'absolute',
          inset: '-120px 0 0 0',
          background: movie.backdropGradient,
        }}
      >
        {(movie.backdrop || movie.poster) && (
          <img
            src={movie.backdrop || movie.poster}
            alt=""
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.4,
              filter: 'saturate(0.5)',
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

      {/* Vignette */}
      <div className="vignette-full" />

      {/* Title overlapping bottom edge */}
      <div
        className="mobile-p-base"
        style={{
          position: 'absolute',
          bottom: '-0.5rem',
          left: '3rem', /* this will be overridden by mobile-p-base padding technically, but wait, position absolute needs left: 0 on mobile */
          zIndex: 3,
        }}
      >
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
  const [selectedFormat, setSelectedFormat] = useState(movie.formats[0]);
  const [selectedTime, setSelectedTime] = useState(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const contentRef = useRef(null);

  useGSAP(() => {
    gsap.from('.detail-content', {
      y: 40,
      opacity: 0,
      duration: 0.8,
      delay: 0.6,
      ease: 'power3.out',
    });
  }, { scope: contentRef });

  return (
    <section
      ref={contentRef}
      className="mobile-p-base"
      style={{
        padding: '3rem',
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
              gap: '1.5rem',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
            }}
          >
            {movie.genre.map((g) => (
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
                }}
              >
                {g}
              </span>
            ))}
            <span style={{ color: 'var(--color-smoke)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Clock size={14} /> {movie.runtime}
            </span>
            <span style={{ color: 'var(--color-smoke)', fontSize: '0.8rem' }}>
              {movie.year}
            </span>
          </div>

          {/* Director */}
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.85rem',
              fontWeight: 300,
              color: 'var(--color-smoke)',
              marginBottom: '1.5rem',
            }}
          >
            Directed by <span style={{ color: 'var(--color-bone)', fontWeight: 400 }}>{movie.director}</span>
          </div>

          {/* Synopsis */}
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '1rem',
              fontWeight: 300,
              color: 'var(--color-stone)',
              lineHeight: 1.7,
              maxWidth: '600px',
              marginBottom: '2rem',
            }}
          >
            {movie.synopsis}
          </p>

          {/* Watch Trailer button */}
          <button
            className="btn-ghost"
            onClick={() => setShowTrailer(true)}
            style={{ marginBottom: '3rem' }}
          >
            <Play size={16} /> Watch Trailer
          </button>

          {/* Cast Strip */}
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.2rem',
              letterSpacing: '0.15em',
              color: 'var(--color-bone)',
              marginBottom: '1rem',
            }}
          >
            CAST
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
            {movie.cast.map((actor) => (
              <div
                key={actor.name}
                style={{
                  flex: '0 0 auto',
                  textAlign: 'center',
                  cursor: 'default',
                }}
              >
                {/* Circular cast photo placeholder */}
                <div
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    background: 'var(--color-ash)',
                    border: '2px solid var(--color-iron)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 0.5rem',
                  }}
                >
                  <User size={24} color="var(--color-smoke)" />
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    color: 'var(--color-bone)',
                    letterSpacing: '0.03em',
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
                    marginTop: '0.15rem',
                  }}
                >
                  {actor.role}
                </div>
              </div>
            ))}
          </div>

          {/* Format Selector */}
          <div style={{ marginTop: '3rem' }}>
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
              formats={movie.formats}
              selected={selectedFormat}
              onSelect={setSelectedFormat}
            />
          </div>

          {/* Showtime Grid */}
          <div style={{ marginTop: '2rem' }}>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.2rem',
                letterSpacing: '0.15em',
                color: 'var(--color-bone)',
                marginBottom: '1rem',
              }}
            >
              SHOWTIMES
            </h3>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {movie.showtimes.map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  style={{
                    padding: '0.6rem 1.2rem',
                    background: selectedTime === time ? 'var(--color-flare)' : 'transparent',
                    border: `1px solid ${selectedTime === time ? 'var(--color-flare)' : 'var(--color-iron)'}`,
                    color: selectedTime === time ? 'var(--color-chalk)' : 'var(--color-bone)',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.85rem',
                    fontWeight: 400,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    letterSpacing: '0.03em',
                  }}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          {/* SELECT SEATS CTA */}
          <button
            className="btn-flare"
            style={{
              marginTop: '2.5rem',
              opacity: selectedTime ? 1 : 0.4,
              pointerEvents: selectedTime ? 'auto' : 'none',
            }}
            onClick={() => selectedTime && navigate(`/seats/${movie.id}`)}
          >
            SELECT SEATS <ArrowRight size={18} />
          </button>
        </div>

        {/* Right: Large Rating + Poster */}
        <div>
          {/* Large rating */}
          <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'baseline', gap: '0.3rem' }}>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '5rem',
                lineHeight: 0.9,
                color: 'var(--color-chalk)',
              }}
            >
              {movie.rating}
            </span>
            <span
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '1.2rem',
                fontWeight: 300,
                color: 'var(--color-smoke)',
              }}
            >
              /10
            </span>
            <Star
              size={20}
              fill="var(--color-ember)"
              color="var(--color-ember)"
              style={{ marginLeft: '0.5rem' }}
            />
          </div>

          {/* Poster with slight rotation */}
          <div
            style={{
              width: '100%',
              height: '450px',
              background: movie.posterGradient,
              transform: 'rotate(-2deg)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              position: 'relative',
              overflow: 'hidden',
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
                padding: '3rem 1.5rem 1.5rem',
                background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 100%)',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '2rem',
                  color: 'var(--color-chalk)',
                  lineHeight: 1,
                }}
              >
                {movie.title}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.75rem',
                  color: 'var(--color-smoke)',
                  marginTop: '0.3rem',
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
   FORMAT SELECTOR — Animated pill toggle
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
      duration: 0.4,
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
      }}
    >
      {/* Sliding indicator */}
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
            padding: '0.5rem 1.5rem',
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
   TRAILER MODAL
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
      scale: 0.9,
      opacity: 0,
      duration: 0.4,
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

  return (
    <div ref={modalRef} className="modal-backdrop" onClick={handleClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '80vw',
          maxWidth: '900px',
          aspectRatio: '16/9',
          background: 'var(--color-carbon)',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <button
          onClick={handleClose}
          style={{
            position: 'absolute',
            top: '-3rem',
            right: 0,
            background: 'none',
            border: 'none',
            color: 'var(--color-chalk)',
            cursor: 'pointer',
          }}
        >
          <X size={24} />
        </button>

        {/* Placeholder for trailer */}
        <div style={{ textAlign: 'center' }}>
          <Play size={48} color="var(--color-flare)" />
          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.2rem',
              letterSpacing: '0.1em',
              color: 'var(--color-smoke)',
              marginTop: '1rem',
            }}
          >
            {movie.title} — OFFICIAL TRAILER
          </p>
        </div>
      </div>
    </div>
  );
}
