import { useEffect, useState } from 'react';
import './Header.css';

/**
 * Full-width architectural header for TIEI.
 * Flush edge-to-edge bar with bold uppercase geometric typography
 * and strictly the TIEI logo + Home navigation tab.
 */
export default function Header({ onHomeClick }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleHomeAction = (e) => {
    if (onHomeClick) {
      e.preventDefault();
      onHomeClick();
    }
  };

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="header-inner">
        <a href="#home" className="header-brand" aria-label="TIEI Home" onClick={handleHomeAction}>
          <img
            src="/tiei-logo.png"
            alt="TIEI India"
            className="header-logo"
            width={85}
            height={21}
          />
          <span className="header-brand-divider" aria-hidden="true" />
          <span className="header-brand-name">Toyota Industries Engine India</span>
        </a>

        <nav className="header-nav" aria-label="Primary Navigation">
          <a
            href="#home"
            className="header-nav-link is-active"
            aria-current="page"
            onClick={handleHomeAction}
          >
            Home
          </a>
        </nav>
      </div>
    </header>
  );
}
