import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SHOWCASE_SLIDES } from '../data/showcaseSlides';
import './ShowcaseStage.css';

const HOLD_DURATION = 4.8;

const BLOCK_VECTORS = [
  { xPercent: 0, yPercent: -115 },
  { xPercent: 115, yPercent: 0 },
  { xPercent: 0, yPercent: 115 },
  { xPercent: -115, yPercent: 0 },
];

function animateBuildingBlocksIn(contentEl, tl = null, startAt = 0) {
  if (!contentEl) return;
  const blocks = Array.from(contentEl.querySelectorAll('.char-block'));
  if (!blocks.length) return;

  blocks.forEach((block, i) => {
    const vec = BLOCK_VECTORS[i % BLOCK_VECTORS.length];
    const glyph = block.querySelector('.char-glyph');
    const wire = block.querySelector('.char-block-wire');
    const fill = block.querySelector('.char-block-fill');
    const offset = startAt + i * 0.03;

    gsap.set(glyph, { xPercent: vec.xPercent, yPercent: vec.yPercent, opacity: 0, scale: 0.88 });
    gsap.set(wire, { opacity: 0, scale: 0.72 });
    gsap.set(fill, { xPercent: vec.xPercent, yPercent: vec.yPercent, opacity: 0.85, scaleX: 1 });

    const run = (target, vars, pos) =>
      tl ? tl.to(target, vars, pos) : gsap.to(target, { ...vars, delay: pos });

    run(wire, { opacity: 1, scale: 1, duration: 0.2, ease: 'power3.out' }, offset);
    run(fill, { xPercent: 0, yPercent: 0, duration: 0.32, ease: 'power4.out' }, offset);
    run(
      glyph,
      { xPercent: 0, yPercent: 0, opacity: 1, scale: 1, duration: 0.44, ease: 'power4.out' },
      offset + 0.04
    );
    run(fill, { scaleX: 0, opacity: 0, duration: 0.22, ease: 'power3.inOut' }, offset + 0.28);
    run(wire, { opacity: 0, duration: 0.26, ease: 'power2.out' }, offset + 0.36);
  });
}

function animateBuildingBlocksOut(contentEl, tl, startAt = 0) {
  if (!contentEl) return;
  const blocks = Array.from(contentEl.querySelectorAll('.char-block'));
  blocks.forEach((block, i) => {
    const vec = BLOCK_VECTORS[(i + 2) % BLOCK_VECTORS.length];
    const glyph = block.querySelector('.char-glyph');
    const wire = block.querySelector('.char-block-wire');

    tl.to(wire, { opacity: 0.45, duration: 0.12 }, startAt + i * 0.01);
    tl.to(
      glyph,
      {
        xPercent: vec.xPercent * 0.75,
        yPercent: vec.yPercent * 0.75,
        opacity: 0,
        scale: 0.84,
        duration: 0.26,
        ease: 'power3.in',
      },
      startAt + i * 0.012
    );
    tl.to(wire, { opacity: 0, duration: 0.14 }, startAt + 0.18 + i * 0.01);
  });
}

/**
 * Pure rich shaded studio canvas across the full stage (no background photo bleed).
 */
function SlideBackdrop({ slide, layerRef }) {
  const { palette, jpGlyph } = slide;

  return (
    <div
      className="stage-visual-layer"
      ref={layerRef}
      style={{
        '--slide-bg-start': palette.bgStart,
        '--slide-bg-mid': palette.bgMid,
        '--slide-bg-end': palette.bgEnd,
        '--slide-glow-a': palette.glowA,
        '--slide-glow-b': palette.glowB,
        '--slide-grid-tint': palette.gridTint,
      }}
    >
      <div className="stage-procedural-canvas" aria-hidden="true">
        <div className="stage-radial-key" />
        <div className="stage-radial-rim" />
        <svg
          className="stage-precision-svg"
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern id={`grid-${slide.id}`} width="72" height="72" patternUnits="userSpaceOnUse">
              <path
                d="M 72 0 L 0 0 0 72"
                fill="none"
                stroke="var(--slide-grid-tint)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="1440" height="820" fill={`url(#grid-${slide.id})`} />
          <g className="svg-orbit-group" transform="translate(720, 410)">
            <circle r="340" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            <circle
              r="255"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
              strokeDasharray="6 10"
            />
            <circle r="165" fill="none" stroke={slide.accent} strokeOpacity="0.28" strokeWidth="1.2" />
          </g>
        </svg>
        <div className="stage-watermark-glyph">{jpGlyph}</div>
      </div>

      <div className="stage-edge-scrim" aria-hidden="true" />
    </div>
  );
}

function SlideTypography({ slide, containerRef }) {
  return (
    <div className="stage-content-overlay" ref={containerRef}>
      <div className="stage-left-column">
        <div className="stage-kicker-mask">
          <span className="stage-kicker">{slide.kicker}</span>
        </div>

        <h1 className="stage-display-title" aria-label={slide.lines.join(' ')}>
          {slide.lines.map((word, lineIdx) => (
            <span key={word} className={`display-line display-line-${lineIdx}`}>
              {word.split('').map((char, charIdx) => (
                <span key={`${lineIdx}-${charIdx}`} className="char-block">
                  <span className="char-block-wire" aria-hidden="true" />
                  <span
                    className="char-block-fill"
                    style={{ backgroundColor: slide.accent }}
                    aria-hidden="true"
                  />
                  <span className="char-glyph">{char}</span>
                </span>
              ))}
            </span>
          ))}
        </h1>
      </div>

      {/* Right quote panel with photo confined strictly within its exact borders */}
      <div
        className="stage-right-column"
        style={{
          '--panel-accent': slide.accent,
          '--panel-tint': slide.palette.bgStart,
        }}
      >
        {slide.imageUrl && (
          <div className="quote-panel-media" aria-hidden="true">
            <img
              src={slide.imageUrl}
              alt=""
              className="quote-panel-photo"
              style={{ objectPosition: slide.objectPosition || 'center 25%' }}
            />
            <div className="quote-panel-scrim" />
          </div>
        )}

        <div className="quote-panel-content">
          <span className="stage-jp-badge">{slide.jpGlyph}</span>
          <div className="stage-serif-rule" aria-hidden="true" />
          <p className="stage-serif-phrase">{slide.serifPhrase}</p>
          <p className="stage-subtitle">{slide.subtitle}</p>
        </div>
      </div>
    </div>
  );
}

export default function ShowcaseStage({ isRevealed = true }) {
  const [slideState, setSlideState] = useState({
    active: 0,
    prev: null,
    dir: 1,
    seq: 0,
  });
  const [drawerSlide, setDrawerSlide] = useState(null);

  const isAnimatingRef = useRef(false);
  const touchStartXRef = useRef(null);
  const incomingLayerRef = useRef(null);
  const incomingVisualRef = useRef(null);
  const incomingContentRef = useRef(null);
  const outgoingLayerRef = useRef(null);
  const outgoingVisualRef = useRef(null);
  const outgoingContentRef = useRef(null);
  const progressBarRef = useRef(null);
  const progressTweenRef = useRef(null);
  const stageRootRef = useRef(null);

  const total = SHOWCASE_SLIDES.length;
  const { active: currentIdx, prev: prevIdx, dir: direction, seq } = slideState;
  const activeSlide = SHOWCASE_SLIDES[currentIdx];
  const outgoingSlide = prevIdx !== null ? SHOWCASE_SLIDES[prevIdx] : null;

  const goToSlide = useCallback(
    (nextIndex, forcedDir = null) => {
      const normalized = ((nextIndex % total) + total) % total;
      if (isAnimatingRef.current) return;

      setSlideState((prev) => {
        if (normalized === prev.active) return prev;
        const computedDir =
          forcedDir !== null
            ? forcedDir
            : normalized > prev.active || (prev.active === total - 1 && normalized === 0)
              ? 1
              : -1;
        isAnimatingRef.current = true;
        return {
          active: normalized,
          prev: prev.active,
          dir: computedDir,
          seq: prev.seq + 1,
        };
      });
    },
    [total]
  );

  const advanceAutomatic = useCallback(() => {
    goToSlide(currentIdx + 1, 1);
  }, [currentIdx, goToSlide]);

  // First reveal choreography
  useLayoutEffect(() => {
    if (!isRevealed) {
      progressTweenRef.current?.kill();
      isAnimatingRef.current = false;
      setDrawerSlide(null);
      setSlideState((prev) =>
        prev.active === 0 && prev.prev === null && prev.seq === 0
          ? prev
          : { active: 0, prev: null, dir: 1, seq: 0 }
      );
      return;
    }

    const ctx = gsap.context(() => {
      const kicker = incomingContentRef.current?.querySelector('.stage-kicker');
      const rightPanel = incomingContentRef.current?.querySelector('.stage-right-column');
      const panelMedia = incomingContentRef.current?.querySelector('.quote-panel-media');
      const panelPhoto = incomingContentRef.current?.querySelector('.quote-panel-photo');
      const rightEls = incomingContentRef.current?.querySelectorAll(
        '.stage-jp-badge, .stage-serif-phrase, .stage-subtitle'
      );
      const rule = incomingContentRef.current?.querySelector('.stage-serif-rule');

      animateBuildingBlocksIn(incomingContentRef.current, null, 0.06);

      if (kicker) {
        gsap.fromTo(
          kicker,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out', delay: 0.04 }
        );
      }

      if (rightPanel) {
        gsap.fromTo(
          rightPanel,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', delay: 0.14 }
        );
      }

      if (panelMedia) {
        gsap.fromTo(
          panelMedia,
          { clipPath: 'circle(8% at 52% 46%)', opacity: 0 },
          { clipPath: 'circle(78% at 52% 46%)', opacity: 1, duration: 1.0, ease: 'expo.out', delay: 0.18 }
        );
      }

      if (panelPhoto) {
        gsap.fromTo(
          panelPhoto,
          { scale: 1.1 },
          { scale: 1, duration: 1.25, ease: 'expo.out', delay: 0.18 }
        );
      }

      if (rule) {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.55, ease: 'expo.out', delay: 0.28 }
        );
      }

      if (rightEls?.length) {
        gsap.fromTo(
          rightEls,
          { y: 16, opacity: 0, filter: 'blur(6px)' },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.65,
            stagger: 0.07,
            ease: 'power3.out',
            delay: 0.26,
          }
        );
      }
    }, stageRootRef);

    return () => ctx.revert();
  }, [isRevealed]);

  // Smooth diagonal curtain wipe + strict right-panel bounded photo emergence + building-block text
  useLayoutEffect(() => {
    if (seq === 0 || !isRevealed) return;

    const inLayer = incomingLayerRef.current;
    const inVisual = incomingVisualRef.current;
    const inContent = incomingContentRef.current;
    const outLayer = outgoingLayerRef.current;
    const outVisual = outgoingVisualRef.current;
    const outContent = outgoingContentRef.current;

    const startPolygon =
      direction >= 0
        ? 'polygon(100% 0%, 100% 0%, 124% 100%, 124% 100%)'
        : 'polygon(0% 0%, 0% 0%, -24% 100%, -24% 100%)';

    const endPolygon =
      direction >= 0
        ? 'polygon(-24% 0%, 100% 0%, 100% 100%, 0% 100%)'
        : 'polygon(0% 0%, 124% 0%, 100% 100%, 0% 100%)';

    const inKicker = inContent?.querySelector('.stage-kicker');
    const inPanel = inContent?.querySelector('.stage-right-column');
    const inMedia = inContent?.querySelector('.quote-panel-media');
    const inPhoto = inContent?.querySelector('.quote-panel-photo');
    const inRule = inContent?.querySelector('.stage-serif-rule');
    const inRight = inContent?.querySelectorAll(
      '.stage-jp-badge, .stage-serif-phrase, .stage-subtitle'
    );

    const outPanel = outContent?.querySelector('.stage-right-column');
    const outRight = outContent?.querySelectorAll(
      '.stage-jp-badge, .stage-serif-phrase, .stage-subtitle, .stage-kicker'
    );

    gsap.set(inLayer, { clipPath: startPolygon, zIndex: 3 });
    gsap.set(inVisual, { scale: 1.06, xPercent: 3 * direction, x: 0, y: 0 });
    if (inPanel) gsap.set(inPanel, { y: 20, opacity: 0 });
    if (inMedia) gsap.set(inMedia, { clipPath: 'circle(8% at 52% 46%)', opacity: 0 });
    if (inPhoto) gsap.set(inPhoto, { scale: 1.1 });
    if (inKicker) gsap.set(inKicker, { yPercent: 110, opacity: 0 });
    if (inRule) gsap.set(inRule, { scaleX: 0 });
    if (inRight?.length) {
      gsap.set(inRight, { y: 18, opacity: 0, filter: 'blur(8px)' });
    }
    if (outLayer) gsap.set(outLayer, { zIndex: 1 });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(inLayer, { clearProps: 'clipPath,zIndex' });
        isAnimatingRef.current = false;
        setSlideState((s) => ({ ...s, prev: null }));
      },
    });

    animateBuildingBlocksOut(outContent, tl, 0);

    if (outPanel) {
      tl.to(outPanel, { y: -14, opacity: 0, duration: 0.35, ease: 'power2.in' }, 0);
    }

    if (outRight?.length) {
      tl.to(
        outRight,
        {
          y: -10,
          opacity: 0,
          filter: 'blur(6px)',
          duration: 0.24,
          ease: 'power2.in',
        },
        0
      );
    }

    if (outVisual) {
      tl.to(
        outVisual,
        {
          scale: 0.94,
          xPercent: -4 * direction,
          filter: 'brightness(0.45)',
          duration: 0.8,
          ease: 'expo.inOut',
        },
        0.04
      );
    }

    tl.to(
      inLayer,
      {
        clipPath: endPolygon,
        duration: 0.82,
        ease: 'expo.inOut',
      },
      0.06
    );

    tl.to(
      inVisual,
      {
        scale: 1,
        xPercent: 0,
        duration: 1.05,
        ease: 'expo.out',
      },
      0.1
    );

    if (inKicker) {
      tl.to(
        inKicker,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.48,
          ease: 'power3.out',
        },
        0.34
      );
    }

    animateBuildingBlocksIn(inContent, tl, 0.36);

    if (inPanel) {
      tl.to(inPanel, { y: 0, opacity: 1, duration: 0.72, ease: 'expo.out' }, 0.38);
    }

    if (inMedia) {
      tl.to(
        inMedia,
        { clipPath: 'circle(78% at 52% 46%)', opacity: 1, duration: 0.92, ease: 'expo.out' },
        0.42
      );
    }

    if (inPhoto) {
      tl.to(inPhoto, { scale: 1, duration: 1.2, ease: 'expo.out' }, 0.42);
    }

    if (inRule) {
      tl.to(
        inRule,
        {
          scaleX: 1,
          duration: 0.55,
          ease: 'expo.out',
        },
        0.54
      );
    }

    if (inRight?.length) {
      tl.to(
        inRight,
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.62,
          stagger: 0.06,
          ease: 'power3.out',
        },
        0.56
      );
    }

    return () => {
      tl.kill();
    };
  }, [seq, direction, isRevealed]);

  // Automatic progression once portal is open
  useEffect(() => {
    if (!isRevealed || prevIdx !== null) return;

    progressTweenRef.current?.kill();
    if (!progressBarRef.current) return;

    gsap.set(progressBarRef.current, { scaleX: 0 });
    progressTweenRef.current = gsap.to(progressBarRef.current, {
      scaleX: 1,
      duration: HOLD_DURATION,
      ease: 'none',
      paused: Boolean(drawerSlide),
      onComplete: advanceAutomatic,
    });

    return () => progressTweenRef.current?.kill();
  }, [isRevealed, currentIdx, prevIdx, advanceAutomatic]);

  useEffect(() => {
    if (!progressTweenRef.current) return;
    if (drawerSlide) {
      progressTweenRef.current.pause();
    } else {
      progressTweenRef.current.resume();
    }
  }, [drawerSlide]);

  // Subtle counter-parallax strictly on backdrop & within panel photo
  useEffect(() => {
    const stageEl = stageRootRef.current;
    if (!stageEl) return;

    const handleMouseMove = (e) => {
      if (isAnimatingRef.current || !incomingVisualRef.current) return;
      const rect = stageEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(incomingVisualRef.current, {
        x: nx * -10,
        y: ny * -8,
        duration: 0.85,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const handleMouseLeave = () => {
      if (isAnimatingRef.current || !incomingVisualRef.current) return;
      gsap.to(incomingVisualRef.current, {
        x: 0,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    stageEl.addEventListener('mousemove', handleMouseMove);
    stageEl.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      stageEl.removeEventListener('mousemove', handleMouseMove);
      stageEl.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (drawerSlide) {
        if (e.key === 'Escape') setDrawerSlide(null);
        return;
      }
      if (!isRevealed) return;
      if (e.key === 'ArrowRight') goToSlide(currentIdx + 1, 1);
      if (e.key === 'ArrowLeft') goToSlide(currentIdx - 1, -1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerSlide, isRevealed, currentIdx, goToSlide]);

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null || !isRevealed) return;
    const delta = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 45) {
      goToSlide(currentIdx + (delta < 0 ? 1 : -1), delta < 0 ? 1 : -1);
    }
  };

  return (
    <section
      ref={stageRootRef}
      className={`showcase-stage ${isRevealed ? 'is-revealed' : ''}`}
      aria-label="Monozukuri through Hitozukuri Showcase"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {outgoingSlide && (
        <div
          key={`out-${outgoingSlide.id}-${seq}`}
          className="stage-slide-layer is-outgoing"
          ref={outgoingLayerRef}
          aria-hidden="true"
        >
          <SlideBackdrop slide={outgoingSlide} layerRef={outgoingVisualRef} />
          <SlideTypography slide={outgoingSlide} containerRef={outgoingContentRef} />
        </div>
      )}

      <div
        key={`in-${activeSlide.id}-${seq}`}
        className="stage-slide-layer is-active"
        ref={incomingLayerRef}
      >
        <SlideBackdrop slide={activeSlide} layerRef={incomingVisualRef} />
        <SlideTypography slide={activeSlide} containerRef={incomingContentRef} />
      </div>

      {/* Weightless Illuminating Chevrons on Extreme Left & Right Edges */}
      <button
        type="button"
        className="stage-edge-arrow is-prev"
        onClick={() => goToSlide(currentIdx - 1, -1)}
        aria-label="Previous slide"
      >
        <svg width="20" height="36" viewBox="0 0 20 36" fill="none" aria-hidden="true">
          <path
            d="M15 4L4 18L15 32"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <button
        type="button"
        className="stage-edge-arrow is-next"
        onClick={() => goToSlide(currentIdx + 1, 1)}
        aria-label="Next slide"
      >
        <svg width="20" height="36" viewBox="0 0 20 36" fill="none" aria-hidden="true">
          <path
            d="M5 4L16 18L5 32"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className="stage-bottom-rail">
        <span className="rail-label">MONOZUKURI THROUGH HITOZUKURI</span>

        <div className="rail-right">
          <span className="rail-slide-name">{activeSlide.bottomTitle}</span>
          <button
            type="button"
            className="rail-explore-btn"
            onClick={() => setDrawerSlide(activeSlide)}
          >
            <span>EXPLORE</span>
            <span className="explore-arrow" aria-hidden="true">
              →
            </span>
          </button>
        </div>
      </div>

      <div className="stage-progress-track" aria-hidden="true">
        <div className="stage-progress-fill" ref={progressBarRef} />
      </div>

      {drawerSlide && (
        <div
          className="pillar-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={drawerSlide.details.heading}
          onClick={() => setDrawerSlide(null)}
        >
          <div className="pillar-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pillar-modal-top">
              <span className="pillar-modal-kicker">{drawerSlide.kicker}</span>
              <button
                type="button"
                className="pillar-modal-close"
                onClick={() => setDrawerSlide(null)}
              >
                ESC · CLOSE
              </button>
            </div>
            <h2 className="pillar-modal-heading">{drawerSlide.details.heading}</h2>
            <p className="pillar-modal-body">{drawerSlide.details.body}</p>
            <div className="pillar-modal-specs">
              {drawerSlide.details.specs.map((spec) => (
                <div key={spec.label} className="pillar-spec-cell">
                  <span className="pillar-spec-label">{spec.label}</span>
                  <span className="pillar-spec-value">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
