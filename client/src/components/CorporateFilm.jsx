import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './CorporateFilm.css';

gsap.registerPlugin(ScrollTrigger);

const FILM_YOUTUBE_ID = 'CeiBL9SYtx8';
const FILM_START_SECONDS = 5;
const FILM_WATCH_URL = `https://www.youtube.com/watch?v=${FILM_YOUTUBE_ID}&t=${FILM_START_SECONDS}s`;

export default function CorporateFilm() {
  const [isPlaying, setIsPlaying] = useState(false);

  const sectionRef = useRef(null);
  const topBarRef = useRef(null);
  const frameWrapRef = useRef(null);
  const screenRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (topBarRef.current) {
        gsap.fromTo(
          topBarRef.current,
          { y: -14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }

      if (frameWrapRef.current) {
        gsap.fromTo(
          frameWrapRef.current,
          { y: 20, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }

      if (screenRef.current) {
        gsap.fromTo(
          screenRef.current,
          { clipPath: 'inset(6% 2% 6% 2% round 6px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 4px)',
            duration: 0.95,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsPlaying(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPlaying]);

  const embedUrl = `https://www.youtube.com/embed/${FILM_YOUTUBE_ID}?start=${FILM_START_SECONDS}&autoplay=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3`;

  return (
    <section
      ref={sectionRef}
      id="corporate-film"
      className="film-section"
      aria-labelledby="film-heading"
    >
      <div className="film-shell">
        {/* Compact Single-Baseline Architectural Top Row */}
        <header ref={topBarRef} className="film-header-bar">
          <div className="film-header-left">
            <span className="film-eyebrow">02 · CORPORATE FILM</span>
            <span className="film-header-sep" aria-hidden="true" />
            <h2 id="film-heading" className="film-headline">
              <span className="film-headline-roman">Inside the</span>{' '}
              <span className="film-headline-italic">TIEI Plant</span>
            </h2>
          </div>

          <div className="film-header-right">
            {isPlaying ? (
              <button
                type="button"
                className="film-action-pill is-exit"
                onClick={() => setIsPlaying(false)}
              >
                × EXIT PLAYER
              </button>
            ) : (
              <button
                type="button"
                className="film-action-pill"
                onClick={() => setIsPlaying(true)}
              >
                <span className="film-pill-dot" aria-hidden="true" />
                <span>WATCH FILM · 00:05</span>
              </button>
            )}

            <a
              href={FILM_WATCH_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="film-yt-link"
            >
              YOUTUBE ↗
            </a>
          </div>
        </header>

        {/* Full-Width Single-Frame Cinema Stage (Fills Width & Height Cleanly) */}
        <div ref={frameWrapRef} className="film-frame-outer">
          <div
            ref={screenRef}
            className={`film-stage-screen ${isPlaying ? 'is-playing' : ''}`}
            onClick={!isPlaying ? () => setIsPlaying(true) : undefined}
            role={!isPlaying ? 'button' : undefined}
            tabIndex={!isPlaying ? 0 : undefined}
            aria-label={!isPlaying ? 'Play TIEI corporate overview film' : undefined}
            onKeyDown={(e) => {
              if (!isPlaying && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                setIsPlaying(true);
              }
            }}
          >
            {!isPlaying ? (
              <>
                <img
                  src="/images/corporate-film-poster.webp"
                  alt="Toyota Industries Engine India plant operations overview"
                  className="film-poster-photo"
                  draggable={false}
                />

                <div className="film-poster-vignette" aria-hidden="true" />

                <span className="film-dial-trigger" aria-hidden="true">
                  <svg className="film-dial-orbit" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="46"
                      fill="none"
                      stroke="rgba(255,255,255,0.85)"
                      strokeWidth="1"
                      strokeDasharray="4 6"
                    />
                  </svg>
                  <span className="film-dial-core">
                    <svg viewBox="0 0 24 24" width="22" height="22">
                      <polygon points="8,5 20,12 8,19" fill="currentColor" />
                    </svg>
                  </span>
                </span>
              </>
            ) : (
              <iframe
                src={embedUrl}
                title="Toyota Industries Engine India Corporate Film"
                className="film-youtube-embed"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
