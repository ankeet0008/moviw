import React, { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Film, Ticket, Search } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export default function Nav() {
  const navRef = useRef(null);
  const location = useLocation();

  useGSAP(() => {
    // Nav becomes solid on scroll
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
          <NavLink to="/" active={false}>Coming Soon</NavLink>
          <NavLink to="/" active={false}>Trending</NavLink>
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
        <Link
          to="/"
          className="mobile-hide"
          style={{
            color: 'var(--color-smoke)',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Search size={18} />
        </Link>
        <Link to="/" className="btn-flare" style={{ padding: '0.5rem 1.2rem', fontSize: '0.85rem' }}>
          <Ticket size={16} />
          My Tickets
        </Link>
      </div>
    </nav>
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
