import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './AboutCompany.css';

gsap.registerPlugin(ScrollTrigger);

const STORY_BEATS = [
  {
    id: 'facade',
    photo: '/images/plant-facade.webp',
    alt: 'Toyota Industries Engine India Pvt. Ltd. plant facade in Jigani, Bengaluru',
    objectPosition: 'center 45%',
  },
  {
    id: 'global',
    photo: '/images/about/about-tico-collaboration.webp',
    alt: 'Toyota Industries global leaders and TIEI engineers collaborating on the Jigani plant floor',
    objectPosition: 'center 25%',
  },
  {
    id: 'vision',
    photo: '/images/about/about-precision-inspection.webp',
    alt: 'TIEI quality engineers measuring precision camshaft and high-pressure injector components',
    objectPosition: 'center 22%',
  },
  {
    id: 'motto',
    photo: '/images/about/about-engineering-dojo.webp',
    alt: 'TIEI engineers advancing skills and automation engineering together',
    objectPosition: 'center 24%',
  },
];

const CARD_SLOTS = [
  { x: 0, y: 0, z: 0, rotationZ: 0, rotationY: 0, scale: 1, zIndex: 40, brightness: 1 },
  { x: 22, y: -14, z: -68, rotationZ: 2.6, rotationY: -5, scale: 0.945, zIndex: 30, brightness: 0.92 },
  { x: 42, y: -27, z: -136, rotationZ: 5.0, rotationY: -8.5, scale: 0.89, zIndex: 20, brightness: 0.84 },
  { x: 60, y: -38, z: -204, rotationZ: 7.2, rotationY: -11.5, scale: 0.835, zIndex: 10, brightness: 0.76 },
];

function getSlotPose(slot) {
  const pose = CARD_SLOTS[slot] ?? CARD_SLOTS[CARD_SLOTS.length - 1];
  return {
    x: pose.x,
    y: pose.y,
    z: pose.z,
    rotationZ: pose.rotationZ,
    rotationY: pose.rotationY,
    scale: pose.scale,
    zIndex: pose.zIndex,
    filter: `brightness(${pose.brightness})`,
  };
}

export default function AboutCompany({ heroViewportRef }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const sectionRef = useRef(null);
  const ovalPathRef = useRef(null);
  const heroHeadingRef = useRef(null);
  const copyBlockRef = useRef(null);
  const stageWrapRef = useRef(null);
  const deckTiltRef = useRef(null);
  const cardRefs = useRef([]);
  const countriesMetricRef = useRef(null);
  const countriesCountRef = useRef(null);

  const activeIdxRef = useRef(0);
  const flipTlRef = useRef(null);

  const animateDeckTo = useCallback((nextIdx) => {
    const total = STORY_BEATS.length;
    const prevIdx = activeIdxRef.current;
    if (nextIdx === prevIdx) return;

    // Settle any mid-flight flip cleanly onto its previous slot before starting the next
    if (flipTlRef.current) {
      flipTlRef.current.kill();
      flipTlRef.current = null;
      STORY_BEATS.forEach((_, idx) => {
        const el = cardRefs.current[idx];
        if (el) {
          gsap.set(el, getSlotPose((idx - prevIdx + total) % total));
        }
      });
    }

    activeIdxRef.current = nextIdx;
    setActiveIdx(nextIdx);

    const forwardSteps = (nextIdx - prevIdx + total) % total;
    const tl = gsap.timeline({
      onComplete: () => {
        flipTlRef.current = null;
      },
    });
    flipTlRef.current = tl;

    if (forwardSteps === 1) {
      // Forward Awwwards card flip: front card lifts, arcs rightward-up, drops zIndex at apex, tucks behind deck
      const outgoingEl = cardRefs.current[prevIdx];
      const backPose = getSlotPose(total - 1);

      if (outgoingEl) {
        tl.to(
          outgoingEl,
          {
            x: 118,
            y: -24,
            z: 96,
            rotationZ: 7.8,
            rotationY: -18,
            scale: 1.03,
            filter: 'brightness(1.04)',
            duration: 0.36,
            ease: 'power2.out',
          },
          0
        )
          .set(outgoingEl, { zIndex: 6 }, 0.34)
          .to(
            outgoingEl,
            {
              ...backPose,
              duration: 0.54,
              ease: 'power3.inOut',
            },
            0.35
          );
      }

      STORY_BEATS.forEach((_, idx) => {
        if (idx === prevIdx) return;
        const el = cardRefs.current[idx];
        if (!el) return;
        const nextSlot = (idx - nextIdx + total) % total;
        const targetPose = getSlotPose(nextSlot);
        tl.set(el, { zIndex: targetPose.zIndex }, 0.12);
        tl.to(
          el,
          {
            x: targetPose.x,
            y: targetPose.y,
            z: targetPose.z,
            rotationZ: targetPose.rotationZ,
            rotationY: targetPose.rotationY,
            scale: targetPose.scale,
            filter: targetPose.filter,
            duration: 0.72,
            ease: 'expo.out',
          },
          0.08
        );
      });
    } else if (forwardSteps === total - 1) {
      // Backward card flip: back card arcs out cleanly and lands on top of deck
      const incomingEl = cardRefs.current[nextIdx];
      const frontPose = getSlotPose(0);

      if (incomingEl) {
        tl.to(
          incomingEl,
          {
            x: 114,
            y: -30,
            z: 88,
            rotationZ: 6.4,
            rotationY: -17,
            scale: 1.02,
            filter: 'brightness(1)',
            duration: 0.34,
            ease: 'power2.out',
          },
          0
        )
          .set(incomingEl, { zIndex: 46 }, 0.32)
          .to(
            incomingEl,
            {
              ...frontPose,
              duration: 0.52,
              ease: 'power3.out',
            },
            0.33
          );
      }

      STORY_BEATS.forEach((_, idx) => {
        if (idx === nextIdx) return;
        const el = cardRefs.current[idx];
        if (!el) return;
        const nextSlot = (idx - nextIdx + total) % total;
        const targetPose = getSlotPose(nextSlot);
        tl.set(el, { zIndex: targetPose.zIndex }, 0.14);
        tl.to(
          el,
          {
            x: targetPose.x,
            y: targetPose.y,
            z: targetPose.z,
            rotationZ: targetPose.rotationZ,
            rotationY: targetPose.rotationY,
            scale: targetPose.scale,
            filter: targetPose.filter,
            duration: 0.68,
            ease: 'expo.out',
          },
          0.1
        );
      });
    } else {
      // Direct jump (clicking non-adjacent beat): lift incoming card over and cascade remaining cards into slot order
      const incomingEl = cardRefs.current[nextIdx];
      if (incomingEl) {
        tl.to(
          incomingEl,
          {
            x: 92,
            y: -18,
            z: 86,
            rotationZ: 5,
            rotationY: -14,
            scale: 1.02,
            filter: 'brightness(1)',
            duration: 0.28,
            ease: 'power2.out',
          },
          0
        )
          .set(incomingEl, { zIndex: 46 }, 0.25)
          .to(
            incomingEl,
            {
              ...getSlotPose(0),
              duration: 0.48,
              ease: 'power3.out',
            },
            0.27
          );
      }

      STORY_BEATS.forEach((_, idx) => {
        if (idx === nextIdx) return;
        const el = cardRefs.current[idx];
        if (!el) return;
        const nextSlot = (idx - nextIdx + total) % total;
        const targetPose = getSlotPose(nextSlot);
        tl.set(el, { zIndex: targetPose.zIndex }, 0.12);
        tl.to(
          el,
          {
            x: targetPose.x,
            y: targetPose.y,
            z: targetPose.z,
            rotationZ: targetPose.rotationZ,
            rotationY: targetPose.rotationY,
            scale: targetPose.scale,
            filter: targetPose.filter,
            duration: 0.65,
            ease: 'expo.out',
          },
          0.06
        );
      });
    }
  }, []);

  // Observe section visibility so story beat starts from Beat 0 when scrolled into view
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.22 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Auto-cycle the 3D deck & spotlight beats every few seconds when visible and not hovered
  useEffect(() => {
    if (!isInView || isPaused) return;
    const timer = setInterval(() => {
      const next = (activeIdxRef.current + 1) % STORY_BEATS.length;
      animateDeckTo(next);
    }, 3900);
    return () => clearInterval(timer);
  }, [isInView, isPaused, animateDeckTo]);

  // Curved Oval Horizon Scroll Transition, Entrance Reveals, Initial Stack Pose, and 60 Countries Count-Up
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Position all cards immediately in resting 3D stack
      STORY_BEATS.forEach((_, idx) => {
        const el = cardRefs.current[idx];
        if (el) {
          gsap.set(el, getSlotPose(idx));
        }
      });

      if (ovalPathRef.current) {
        const curveProxy = { ctrlY: -160 };
        gsap.to(curveProxy, {
          ctrlY: 180,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'top 14%',
            scrub: 0.4,
          },
          onUpdate: () => {
            ovalPathRef.current?.setAttribute(
              'd',
              `M0,180 Q720,${curveProxy.ctrlY.toFixed(1)} 1440,180 L1440,180 L0,180 Z`
            );
          },
        });
      }

      if (heroViewportRef?.current) {
        gsap.to(heroViewportRef.current, {
          scale: 0.94,
          opacity: 0.42,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'top 20%',
            scrub: 0.4,
          },
        });
      }

      const facets = sectionRef.current?.querySelectorAll('.about-facet');
      if (facets?.length) {
        facets.forEach((el, idx) => {
          gsap.to(el, {
            y: idx % 2 === 0 ? -55 : 50,
            rotation: idx % 2 === 0 ? 10 : -12,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          });
        });
      }

      const leftCol = sectionRef.current?.querySelector('.about-left-col');
      const eyebrow = leftCol?.querySelector('.about-eyebrow');
      const lines = heroHeadingRef.current?.querySelectorAll('.about-headline-line');
      const copyEls = copyBlockRef.current?.querySelectorAll('.about-anim-item');

      if (leftCol) {
        gsap.fromTo(
          leftCol,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.72,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }

      if (eyebrow) {
        gsap.fromTo(
          eyebrow,
          { x: -48 },
          {
            x: 0,
            duration: 0.76,
            ease: 'expo.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }

      if (lines?.length) {
        gsap.fromTo(
          lines,
          { x: -72, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.92,
            stagger: 0.1,
            ease: 'expo.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }

      if (copyEls?.length) {
        gsap.fromTo(
          copyEls,
          { x: -64 },
          {
            x: 0,
            duration: 0.88,
            stagger: 0.085,
            ease: 'expo.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              once: true,
            },
          }
        );
      }

      // 60 countries upward entrance counter + subtle vertical lift
      if (countriesMetricRef.current && countriesCountRef.current) {
        const countProxy = { val: 0 };
        countriesCountRef.current.textContent = '0';

        gsap.fromTo(
          countriesMetricRef.current,
          { y: 12 },
          {
            y: 0,
            duration: 1.0,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 76%',
              once: true,
            },
          }
        );

        gsap.to(countProxy, {
          val: 60,
          duration: 1.45,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            once: true,
          },
          onUpdate: () => {
            if (countriesCountRef.current) {
              countriesCountRef.current.textContent = String(Math.round(countProxy.val));
            }
          },
        });
      }

      // Right Side: Whole photo deck & stacked cards glide in cleanly from the right and settle
      if (stageWrapRef.current) {
        gsap.fromTo(
          stageWrapRef.current,
          { x: 96, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.96,
            ease: 'expo.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              once: true,
            },
          }
        );

        STORY_BEATS.forEach((_, idx) => {
          const cardEl = cardRefs.current[idx];
          if (!cardEl) return;
          const rest = getSlotPose(idx);
          gsap.fromTo(
            cardEl,
            {
              x: rest.x + 110,
              rotationY: rest.rotationY - 12,
            },
            {
              x: rest.x,
              rotationY: rest.rotationY,
              duration: 1.02,
              delay: idx * 0.07,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 78%',
                once: true,
              },
            }
          );
        });
      }
    }, sectionRef);

    return () => {
      flipTlRef.current?.kill();
      ctx.revert();
    };
  }, [heroViewportRef]);

  // Tactile 3D pointer tilt on the outer deck wrapper (independent from per-card GSAP stack coordinates)
  useEffect(() => {
    const stageEl = stageWrapRef.current;
    const tiltEl = deckTiltRef.current;
    if (!stageEl || !tiltEl) return;

    const onMove = (e) => {
      const rect = stageEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(tiltEl, {
        rotationY: nx * 7.5,
        rotationX: ny * -5.5,
        duration: 0.7,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const onLeave = () => {
      gsap.to(tiltEl, {
        rotationY: 0,
        rotationX: 0,
        duration: 0.85,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    stageEl.addEventListener('mousemove', onMove);
    stageEl.addEventListener('mouseleave', onLeave);
    return () => {
      stageEl.removeEventListener('mousemove', onMove);
      stageEl.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const handleAdvanceCard = () => {
    animateDeckTo((activeIdxRef.current + 1) % STORY_BEATS.length);
  };

  const handleBeatKeyDown = (e, idx) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      animateDeckTo(idx);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="about"
      className="about-section"
      aria-labelledby="about-heading"
    >
      {/* Rising Curved Oval Horizon Overflowing Over ShowcaseStage */}
      <div className="about-oval-cap" aria-hidden="true">
        <svg className="about-oval-svg" viewBox="0 0 1440 180" preserveAspectRatio="none">
          <path
            ref={ovalPathRef}
            d="M0,180 Q720,-160 1440,180 L1440,180 L0,180 Z"
            fill="#efefef"
          />
        </svg>
      </div>

      {/* Single-Viewport Architectural About Us Stage */}
      <div className="about-surface">
        <div className="about-facets-layer" aria-hidden="true">
          <svg className="about-facet facet-1" viewBox="0 0 120 120">
            <polygon
              points="18,92 64,14 106,86"
              fill="rgba(255,255,255,0.58)"
              stroke="rgba(17,19,22,0.08)"
              strokeWidth="1"
            />
          </svg>
          <svg className="about-facet facet-2" viewBox="0 0 120 120">
            <polygon
              points="14,34 102,22 76,104"
              fill="rgba(255,255,255,0.52)"
              stroke="rgba(0,118,183,0.14)"
              strokeWidth="1"
            />
          </svg>
        </div>

        <div className="about-container">
          <div className="about-single-grid">
            {/* Left: Synced Sentence Spotlight */}
            <div className="about-left-col">
              <p className="about-eyebrow">01 · ABOUT US</p>

              <h2 id="about-heading" ref={heroHeadingRef} className="about-headline">
                <span className="about-headline-mask">
                  <span className="about-headline-line is-roman">Crafting Precision</span>
                </span>
                <span className="about-headline-mask">
                  <span className="about-headline-line is-italic">for Global Mobility</span>
                </span>
              </h2>

              <div
                ref={copyBlockRef}
                className="about-story-stack"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              >
                <p
                  className={`about-editorial-copy about-story-beat about-anim-item ${
                    activeIdx === 0 ? 'is-active' : 'is-dimmed'
                  }`}
                  role="button"
                  tabIndex={0}
                  onClick={() => animateDeckTo(0)}
                  onMouseEnter={() => animateDeckTo(0)}
                  onKeyDown={(e) => handleBeatKeyDown(e, 0)}
                >
                  At <strong>Toyota Industries Engine India Pvt Ltd.</strong>, we are dedicated to
                  crafting high-quality engines with a legacy of reliability and innovation.
                </p>

                <p
                  className={`about-editorial-copy about-story-beat about-anim-item ${
                    activeIdx === 1 ? 'is-active' : 'is-dimmed'
                  }`}
                  role="button"
                  tabIndex={0}
                  onClick={() => animateDeckTo(1)}
                  onMouseEnter={() => animateDeckTo(1)}
                  onKeyDown={(e) => handleBeatKeyDown(e, 1)}
                >
                  It is a subsidiary of Toyota Industries Corporation in Japan, which has a global
                  presence in{' '}
                  <span ref={countriesMetricRef} className="about-countries-metric">
                    <span ref={countriesCountRef} className="about-countries-num">
                      60
                    </span>{' '}
                    countries
                  </span>
                  .
                </p>

                <p
                  className={`about-editorial-copy about-story-beat about-anim-item ${
                    activeIdx === 2 ? 'is-active' : 'is-dimmed'
                  }`}
                  role="button"
                  tabIndex={0}
                  onClick={() => animateDeckTo(2)}
                  onMouseEnter={() => animateDeckTo(2)}
                  onKeyDown={(e) => handleBeatKeyDown(e, 2)}
                >
                  TIEI&apos;s vision is to become{' '}
                  <span className="about-vision-highlight">
                    The Most Admirable Engine Manufacturing Company
                  </span>{' '}
                  in engine manufacturing, and we achieve this by continuously improving our
                  processes and focusing on delivering exceptional products through exceptional
                  people.
                </p>

                <p
                  className={`about-motto-quote about-story-beat is-motto about-anim-item ${
                    activeIdx === 3 ? 'is-active' : 'is-dimmed'
                  }`}
                  role="button"
                  tabIndex={0}
                  onClick={() => animateDeckTo(3)}
                  onMouseEnter={() => animateDeckTo(3)}
                  onKeyDown={(e) => handleBeatKeyDown(e, 3)}
                >
                  Mono Zukuri through Hito Zukuri.
                </p>
              </div>
            </div>

            {/* Right: 3D Flipping Stacking Photo Deck */}
            <div
              ref={stageWrapRef}
              className="about-right-col"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div
                className="about-deck-viewport"
                role="button"
                tabIndex={0}
                aria-label="Cycle TIEI facility photo deck"
                onClick={handleAdvanceCard}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleAdvanceCard();
                  }
                }}
              >
                <div ref={deckTiltRef} className="about-deck-tilt">
                  {STORY_BEATS.map((card, idx) => (
                    <div
                      key={card.id}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      className={`about-deck-card ${idx === activeIdx ? 'is-front' : ''}`}
                    >
                      <img
                        src={card.photo}
                        alt={card.alt}
                        className="about-deck-photo"
                        style={{ objectPosition: card.objectPosition }}
                        draggable={false}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="about-deck-dots" aria-label="Story card selector">
                {STORY_BEATS.map((card, idx) => (
                  <button
                    key={card.id}
                    type="button"
                    aria-label={`View story highlight ${idx + 1}`}
                    aria-pressed={idx === activeIdx}
                    className={`about-deck-dot ${idx === activeIdx ? 'is-active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      animateDeckTo(idx);
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
