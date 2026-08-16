import React, { useRef, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Film, Ticket, Search, X, Star, Clock } from 'lucide-react';
import { useMovieCatalog, useMovieSearch } from '../hooks/useMovies';

gsap.registerPlugin(ScrollTrigger);

export default function Nav() {
  const navRef = useRef(null);
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);

  useGSAP(() => {
    gsap.to(navRef.current, {
      backgroundColor: 'rgba(10, 10, 11, 0.95)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(26, 26, 29, 0.8)',
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top -80px',
        end: 'top -81px',
        toggleActions: 'play none none reverse',
      },
    });
  }, { scope: navRef });

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav
        ref={navRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 500,
          padding: '0 2rem',
          height: '72px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'transparent',
          transition: 'background-color 0.1s',
        }}
      >
        {/* Logo */}
        <Link
          to="/"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.8rem',
            color: 'var(--color-chalk)',
            textDecoration: 'none',
            letterSpacing: '0.12em',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <Film size={24} color="var(--color-flare)" strokeWidth={2.5} />
          EOS CINEMAS
        </Link>

        {/* Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div className="mobile-hide" style={{ display: 'flex', gap: '2rem' }}>
            <NavLink to="/" active={isActive('/')}>Now Showing</NavLink>
            <NavLink to="/feedback" active={isActive('/feedback')}>Feedback</NavLink>
          </div>
          <div
            className="mobile-hide"
            style={{
              width: '1px',
              height: '20px',
              background: 'var(--color-iron)',
            }}
          />
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Search movies"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--color-smoke)',
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              padding: '0.4rem',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-flare)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-smoke)')}
          >
            <Search size={19} />
          </button>
          <Link to="/" className="btn-flare" style={{ padding: '0.5rem 1.2rem', fontSize: '0.85rem' }}>
            <Ticket size={16} />
            Explore
          </Link>
        </div>
      </nav>

      {/* Quick Search Modal Overlay */}
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </>
  );
}

function NavLink({ to, active, children }) {
  return (
    <Link
      to={to}
      style={{
        fontFamily: 'var(--font-display)',
        fontSize: '0.95rem',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        textDecoration: 'none',
        color: active ? 'var(--color-chalk)' : 'var(--color-smoke)',
        transition: 'color 0.2s ease',
        position: 'relative',
      }}
      onMouseEnter={(e) => (e.target.style.color = 'var(--color-chalk)')}
      onMouseLeave={(e) => {
        if (!active) e.target.style.color = 'var(--color-smoke)';
      }}
    >
      {children}
      {active && (
        <span
          style={{
            position: 'absolute',
            bottom: '-4px',
            left: 0,
            width: '100%',
            height: '2px',
            background: 'var(--color-flare)',
          }}
        />
      )}
    </Link>
  );
}

/* ═══════════════════════════════════════════════════════════
   SEARCH MODAL
   ═══════════════════════════════════════════════════════════ */
function SearchModal({ onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const results = useMovieSearch(query);

  useEffect(() => {
    inputRef.current?.focus();
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSelect = (movie) => {
    onClose();
    navigate(`/movie/${movie.id}`);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(10, 10, 11, 0.94)',
        backdropFilter: 'blur(16px)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '5rem 2rem 2rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '780px',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          maxHeight: '80vh',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            borderBottom: '2px solid var(--color-iron)',
            paddingBottom: '1rem',
            position: 'relative',
          }}
        >
          <Search size={24} color="var(--color-flare)" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search by title, genre, director, or actor..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontFamily: 'var(--font-body)',
              fontSize: '1.25rem',
              color: 'var(--color-chalk)',
            }}
          />
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--color-smoke)',
              cursor: 'pointer',
              padding: '0.4rem',
            }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Results Count */}
        <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--color-smoke)', letterSpacing: '0.05em' }}>
          {results.length} {results.length === 1 ? 'MOVIE' : 'MOVIES'} FOUND
        </div>

        {/* Results List */}
        <div
          style={{
            marginTop: '1rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            paddingRight: '0.5rem',
          }}
        >
          {results.map((m) => (
            <div
              key={m.id}
              onClick={() => handleSelect(m)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1.25rem',
                padding: '0.8rem 1rem',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 75, 43, 0.08)';
                e.currentTarget.style.borderColor = 'var(--color-flare)';
                e.currentTarget.style.transform = 'translateX(4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                e.currentTarget.style.transform = 'translateX(0)';
              }}
            >
              {/* Poster Thumbnail */}
              <div
                style={{
                  width: '46px',
                  height: '68px',
                  borderRadius: '2px',
                  overflow: 'hidden',
                  background: m.posterGradient,
                  flexShrink: 0,
                }}
              >
                {m.poster && (
                  <img
                    src={m.poster}
                    alt={m.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                )}
              </div>

              {/* Movie info */}
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.15rem',
                    color: 'var(--color-chalk)',
                    letterSpacing: '0.04em',
                  }}
                >
                  {m.title}
                </div>
                <div
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--color-smoke)',
                    marginTop: '0.2rem',
                    display: 'flex',
                    gap: '0.6rem',
                    alignItems: 'center',
                  }}
                >
                  <span>{m.year}</span>
                  <span>•</span>
                  <span>{Array.isArray(m.genre) ? m.genre.slice(0, 2).join(', ') : 'Cinema'}</span>
                  <span>•</span>
                  <span>{m.director}</span>
                </div>
              </div>

              {/* Rating */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.1rem',
                  color: 'var(--color-ember)',
                }}
              >
                <Star size={16} fill="var(--color-ember)" />
                {m.rating}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
