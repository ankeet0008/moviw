import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Calendar, Star, Clock, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import TextReveal from '../components/TextReveal';
import PosterCard from '../components/PosterCard';
import { useMovieCatalog } from '../hooks/useMovies';

gsap.registerPlugin(ScrollTrigger);

export default function Landing() {
  const catalog = useMovieCatalog();

  return (
    <div>
      <HeroSection featured={catalog.featuredMovie} />
      <FilmstripSection movies={catalog.nowShowing} />
      <ComingSoonSection comingSoon={catalog.comingSoon} />
      <TrendingSection trending={catalog.trending} />
      <Footer />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   HERO SECTION
   ═══════════════════════════════════════════════════════════ */
function HeroSection({ featured }) {
  const heroRef = useRef(null);

  useGSAP(() => {
    // Parallax-like subtle drift on the backdrop
    gsap.to('.hero-backdrop', {
      y: -60,
      ease: 'none',
      scrollTrigger: {
        trigger: heroRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    // CTA + showtime pills fade in
    gsap.from('.hero-cta-group', {
      y: 30,
      opacity: 0,
      duration: 0.8,
      delay: 1.2,
      ease: 'power3.out',
    });

    // Tagline fade
    gsap.from('.hero-tagline', {
      y: 20,
      opacity: 0,
      duration: 0.6,
      delay: 0.9,
      ease: 'power3.out',
    });
  }, { scope: heroRef });

  if (!featured) return null;

  const genres = Array.isArray(featured.genre) ? featured.genre : ['Film'];
  const showtimes = Array.isArray(featured.showtimes) ? featured.showtimes : ['10:00 AM', '1:30 PM', '5:00 PM', '8:30 PM'];

  return (
    <section
      ref={heroRef}
      style={{
        position: 'relative',
        height: '100vh',
        minHeight: '600px',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'flex-end',
        paddingBottom: '6rem',
      }}
    >
      {/* Full-bleed backdrop */}
      <div
        className="hero-backdrop"
        style={{
          position: 'absolute',
          inset: '-60px 0 0 0',
          background: featured.backdropGradient || 'linear-gradient(135deg, #1a0510 0%, #0a0a2d 100%)',
          zIndex: 0,
        }}
      >
        {(featured.backdrop || featured.poster) && (
          <img
            src={featured.backdrop || featured.poster}
            alt=""
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.45,
              filter: 'saturate(0.6)',
            }}
          />
        )}
      </div>

      {/* Film grain overlay on hero */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.05,
          mixBlendMode: 'overlay',
          pointerEvents: 'none',
          zIndex: 1,
          background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Vignette */}
      <div className="vignette-full" style={{ zIndex: 2 }} />

      {/* Content — LEFT ALIGNED, not centered */}
      <div
        className="mobile-p-base"
        style={{
          position: 'relative',
          zIndex: 3,
          padding: '0 3rem',
          maxWidth: '900px',
          marginLeft: '-0.5rem', /* slightly off-edge for asymmetry */
        }}
      >
        {/* Genre pills */}
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            marginBottom: '1rem',
          }}
        >
          {genres.map((g) => (
            <span
              key={g}
              style={{
                padding: '0.25rem 0.75rem',
                border: '1px solid var(--color-iron)',
                fontFamily: 'var(--font-body)',
                fontSize: '0.7rem',
                fontWeight: 500,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--color-smoke)',
              }}
            >
              {g}
            </span>
          ))}
          <span
            style={{
              padding: '0.25rem 0.75rem',
              fontFamily: 'var(--font-body)',
              fontSize: '0.7rem',
              fontWeight: 500,
              color: 'var(--color-ember)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
            }}
          >
            <Star size={12} fill="var(--color-ember)" /> {featured.rating}
          </span>
        </div>

        {/* Oversized title — breaking grid */}
        <TextReveal
          text={featured.title}
          splitMode="chars"
          className="text-hero"
          style={{ color: 'var(--color-chalk)' }}
          delay={0.3}
        />

        {/* Tagline */}
        <p
          className="hero-tagline"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '1.1rem',
            fontWeight: 300,
            color: 'var(--color-stone)',
            marginTop: '1rem',
            maxWidth: '500px',
            lineHeight: 1.5,
            letterSpacing: '0.02em',
          }}
        >
          {featured.tagline}
        </p>

        {/* CTA + Showtime pills */}
        <div
          className="hero-cta-group"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1.5rem',
            marginTop: '2rem',
            flexWrap: 'wrap',
          }}
        >
          <Link to={`/movie/${featured.id}`} className="btn-flare">
            BOOK NOW
            <ArrowRight size={18} />
          </Link>

          {/* Showtime pills */}
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Clock size={14} color="var(--color-smoke)" />
            {showtimes.slice(0, 3).map((time) => (
              <span
                key={time}
                style={{
                  padding: '0.3rem 0.6rem',
                  background: 'rgba(26, 26, 29, 0.6)',
                  border: '1px solid var(--color-iron)',
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.75rem',
                  fontWeight: 400,
                  color: 'var(--color-bone)',
                  letterSpacing: '0.03em',
                }}
              >
                {time}
              </span>
            ))}
            {showtimes.length > 3 && (
              <span
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.7rem',
                  color: 'var(--color-smoke)',
                }}
              >
                +{showtimes.length - 3} more
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        style={{
          position: 'absolute',
          bottom: '2rem',
          right: '3rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.5rem',
          zIndex: 3,
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '0.7rem',
            letterSpacing: '0.2em',
            color: 'var(--color-smoke)',
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
          }}
        >
          SCROLL
        </span>
        <div
          style={{
            width: '1px',
            height: '40px',
            background: 'var(--color-iron)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            className="scroll-line-anim"
            style={{
              width: '1px',
              height: '40px',
              background: 'var(--color-flare)',
              position: 'absolute',
              top: '-40px',
              animation: 'scrollLine 1.5s ease-in-out infinite',
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes scrollLine {
          0% { transform: translateY(0); }
          100% { transform: translateY(80px); }
        }
      `}</style>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   NOW SHOWING — HORIZONTAL FILMSTRIP (GSAP ScrollTrigger Pin)
   ═══════════════════════════════════════════════════════════ */
function FilmstripSection({ movies }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);

  useGSAP(() => {
    const track = trackRef.current;
    const section = sectionRef.current;
    if (!track || !section) return;

    // Calculate scroll distance
    const scrollDistance = track.scrollWidth - window.innerWidth;

    // Horizontal scroll driven by vertical scroll
    gsap.to(track, {
      x: -scrollDistance,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${scrollDistance}`,
        scrub: 1,
        pin: true,
        anticipatePin: 1,
      },
    });

    // Scale posters as they near center
    const cards = track.querySelectorAll('.filmstrip-poster');
    cards.forEach((card) => {
      gsap.to(card, {
        scale: 1,
        scrollTrigger: {
          trigger: card,
          containerAnimation: gsap.getById?.('filmstrip') || undefined,
          start: 'left center',
          end: 'right center',
          scrub: true,
        },
      });
    });
  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="filmstrip-section" style={{ overflow: 'hidden' }}>
      {/* Section heading */}
      <div
        style={{
          padding: '4rem 3rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
        }}
      >
        <div>
          <TextReveal
            text="NOW SHOWING"
            splitMode="chars"
            className="text-section"
            triggerOnScroll
            tag="h2"
          />
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.85rem',
              fontWeight: 300,
              color: 'var(--color-smoke)',
              marginTop: '0.5rem',
              letterSpacing: '0.03em',
            }}
          >
            Scroll to explore what's playing
          </p>
        </div>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '0.85rem',
            color: 'var(--color-smoke)',
            letterSpacing: '0.15em',
          }}
        >
          {movies.length} FILMS
        </span>
      </div>

      {/* Filmstrip track */}
      <div
        ref={trackRef}
        className="filmstrip-track"
        style={{
          display: 'flex',
          gap: '1.5rem',
          padding: '0 3rem 4rem',
          willChange: 'transform',
        }}
      >
        {movies.map((movie, i) => (
          <div
            key={movie.id}
            className="filmstrip-poster"
            style={{
              flex: '0 0 300px',
              height: '450px',
            }}
          >
            <PosterCard movie={movie} style={{ width: '300px', height: '400px' }} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   COMING SOON — Asymmetric Grid + Date Badges
   ═══════════════════════════════════════════════════════════ */
function ComingSoonSection({ comingSoon }) {
  const sectionRef = useRef(null);

  useGSAP(() => {
    gsap.from('.coming-card', {
      y: 60,
      opacity: 0,
      stagger: 0.15,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 75%',
        toggleActions: 'play none none none',
      },
    });
  }, { scope: sectionRef });

  // Generate fake future dates
  const futureDates = [
    { day: '15', month: 'SEP' },
    { day: '28', month: 'SEP' },
    { day: '05', month: 'OCT' },
    { day: '19', month: 'OCT' },
  ];

  return (
    <section
      ref={sectionRef}
      className="mobile-p-base"
      style={{
        padding: '6rem 3rem',
        background: 'var(--color-carbon)',
      }}
    >
      <TextReveal
        text="COMING SOON"
        splitMode="chars"
        className="text-section"
        triggerOnScroll
        tag="h2"
      />

      {/* Asymmetric grid: 1 large + 2 stacked right + 1 medium */}
      <div
        className="coming-grid"
        style={{
          marginTop: '2.5rem',
        }}
      >
        {/* Large poster — spans 2 rows */}
        {comingSoon[0] && (
          <div
            className="coming-card"
            style={{
              gridRow: '1 / 3',
              position: 'relative',
            }}
          >
            <PosterCard
              movie={comingSoon[0]}
              showTitle={false}
              style={{ width: '100%', height: '500px' }}
            />
            <DateBadge {...futureDates[0]} />
          </div>
        )}

        {/* Top right */}
        {comingSoon[1] && (
          <div className="coming-card" style={{ position: 'relative' }}>
            <PosterCard
              movie={comingSoon[1]}
              showTitle={false}
              style={{ width: '100%', height: '240px' }}
            />
            <DateBadge {...futureDates[1]} />
          </div>
        )}

        {/* Top far right */}
        {comingSoon[2] && (
          <div className="coming-card" style={{ position: 'relative' }}>
            <PosterCard
              movie={comingSoon[2]}
              showTitle={false}
              style={{ width: '100%', height: '240px' }}
            />
            <DateBadge {...futureDates[2]} />
          </div>
        )}

        {/* Bottom right — spans 2 columns */}
        {comingSoon[3] && (
          <div
            className="coming-card"
            style={{
              gridColumn: '2 / 4',
              position: 'relative',
            }}
          >
            <PosterCard
              movie={comingSoon[3]}
              showTitle={false}
              style={{ width: '100%', height: '240px' }}
            />
            <DateBadge {...futureDates[3]} />
          </div>
        )}
      </div>
    </section>
  );
}

function DateBadge({ day, month }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: '1rem',
        right: '1rem',
        background: 'rgba(10, 10, 11, 0.85)',
        border: '1px solid var(--color-iron)',
        padding: '0.5rem 0.75rem',
        textAlign: 'center',
        zIndex: 5,
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.8rem',
          lineHeight: 1,
          color: 'var(--color-chalk)',
        }}
      >
        {day}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '0.7rem',
          letterSpacing: '0.15em',
          color: 'var(--color-flare)',
          marginTop: '0.1rem',
        }}
      >
        {month}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TRENDING — Huge rank numbers bleeding behind posters
   ═══════════════════════════════════════════════════════════ */
function TrendingSection({ trending }) {
  const sectionRef = useRef(null);
  const scrollRef = useRef(null);

  useGSAP(() => {
    gsap.from('.trending-card', {
      y: 80,
      opacity: 0,
      stagger: 0.12,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 70%',
        toggleActions: 'play none none none',
      },
    });
  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} style={{ padding: '6rem 3rem' }}>
      <div
        className="mobile-p-base mobile-stack"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          padding: '0 3rem',
          marginBottom: '2rem',
        }}
      >
        <TextReveal
          text="TOP RATED"
          splitMode="chars"
          className="text-section"
          triggerOnScroll
          tag="h2"
        />
        <span
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '0.8rem',
            color: 'var(--color-smoke)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem',
            cursor: 'pointer',
          }}
        >
          View All <ChevronRight size={14} />
        </span>
      </div>

      {/* Horizontal scroll carousel */}
      <div
        ref={scrollRef}
        style={{
          display: 'flex',
          gap: '2rem',
          overflowX: 'auto',
          paddingBottom: '1rem',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {trending.map((movie, i) => (
          <div
            key={movie.id}
            className="trending-card"
            style={{
              flex: `0 0 ${i === 0 ? '340px' : '280px'}`,
              position: 'relative',
            }}
          >
            {/* Huge rank number */}
            <div
              style={{
                position: 'absolute',
                top: '-1.5rem',
                left: '-0.75rem',
                fontFamily: 'var(--font-display)',
                fontSize: i === 0 ? '14rem' : '10rem',
                lineHeight: 0.8,
                color: 'var(--color-chalk)',
                opacity: 0.07,
                zIndex: 0,
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            >
              {i + 1}
            </div>

            {/* Poster */}
            <div style={{ position: 'relative', zIndex: 1 }}>
              <PosterCard
                movie={movie}
                style={{
                  width: '100%',
                  height: i === 0 ? '480px' : '400px',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   FOOTER — Asymmetric, NOT 4 columns
   ═══════════════════════════════════════════════════════════ */
function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--color-ash)',
        padding: '4rem 3rem 2rem',
        background: 'var(--color-void)',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr',
          gap: '3rem',
        }}
      >
        {/* Large brand column */}
        <div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '3rem',
              color: 'var(--color-chalk)',
              letterSpacing: '0.1em',
              lineHeight: 1,
            }}
          >
            EOS CINEMAS
          </div>
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.85rem',
              fontWeight: 300,
              color: 'var(--color-smoke)',
              marginTop: '0.75rem',
              maxWidth: '320px',
              lineHeight: 1.5,
            }}
          >
            Premium cinema experiences. Curated screenings.
            The films that matter, the way they deserve to be seen.
          </p>
        </div>

        {/* Small link group */}
        <div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.85rem',
              letterSpacing: '0.15em',
              color: 'var(--color-bone)',
              marginBottom: '1rem',
            }}
          >
            EXPLORE
          </div>
          {['Now Showing', 'Coming Soon', 'Top Rated', 'Events'].map((link) => (
            <div
              key={link}
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '0.85rem',
                fontWeight: 300,
                color: 'var(--color-smoke)',
                marginBottom: '0.5rem',
                cursor: 'pointer',
                transition: 'color 0.2s',
              }}
              onMouseEnter={(e) => (e.target.style.color = 'var(--color-bone)')}
              onMouseLeave={(e) => (e.target.style.color = 'var(--color-smoke)')}
            >
              {link}
            </div>
          ))}
        </div>

        {/* Small link group */}
        <div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.85rem',
              letterSpacing: '0.15em',
              color: 'var(--color-bone)',
              marginBottom: '1rem',
            }}
          >
            INFO
          </div>
          {['About', 'Locations', 'Membership', 'Contact'].map((link) => (
            <div
              key={link}
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '0.85rem',
                fontWeight: 300,
                color: 'var(--color-smoke)',
                marginBottom: '0.5rem',
                cursor: 'pointer',
                transition: 'color 0.2s',
              }}
              onMouseEnter={(e) => (e.target.style.color = 'var(--color-bone)')}
              onMouseLeave={(e) => (e.target.style.color = 'var(--color-smoke)')}
            >
              {link}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom line */}
      <div
        className="mobile-stack"
        style={{
          marginTop: '3rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid var(--color-ash)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '0.75rem',
            fontWeight: 300,
            color: 'var(--color-smoke)',
          }}
        >
          © 2026 EOS Cinemas. All rights reserved.
        </span>
        <span
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '0.75rem',
            fontWeight: 300,
            color: 'var(--color-smoke)',
          }}
        >
          Designed for the love of cinema.
        </span>
      </div>
    </footer>
  );
}
