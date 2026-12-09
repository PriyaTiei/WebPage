import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import EngineDriveFinale from './EngineDriveFinale';
import './Milestones.css';

gsap.registerPlugin(ScrollTrigger);

const MILESTONES = [
  {
    id: '1995',
    year: '1995',
    shortLabel: 'TEXTILE ORIGINS',
    title: 'Textile Machinery Roots',
    kicker: 'KIRLOSKAR TOYOTA TEXTILE MACHINERY (KTTM)',
    summary:
      'Established manufacturing operations in Bengaluru producing precision Toyota air-jet looms and textile systems.',
    specTag: '01 / 05 · ORIGIN HERITAGE',
    image: '/images/milestones/textile-loom.png',
    alt: 'Toyota air-jet textile loom machine',
    isCircularAperture: false,
    accent: '#0076B7',
    secondary: '#E7862B',
    surfaceTint: '#f2f7fc',
    glowBg: 'radial-gradient(circle at 50% 50%, rgba(0, 118, 183, 0.24) 0%, rgba(231, 134, 43, 0.14) 50%, transparent 74%)',
  },
  {
    id: '2004',
    year: '2004',
    shortLabel: 'AUTO PARTS',
    title: 'Auto Parts Business',
    kicker: 'DIE-CASTING & TRANSMISSION CASES',
    summary:
      'Diversified into automotive precision with aluminum die-cast transmission housings and machined gear assemblies.',
    specTag: '02 / 05 · PRECISION CASTING',
    image: '/images/milestones/auto-parts.png',
    alt: 'Precision die-cast automotive aluminum transmission housing',
    isCircularAperture: false,
    accent: '#E7862B',
    secondary: '#0076B7',
    surfaceTint: '#fcf6ef',
    glowBg: 'radial-gradient(circle at 50% 50%, rgba(231, 134, 43, 0.28) 0%, rgba(0, 118, 183, 0.14) 50%, transparent 74%)',
  },
  {
    id: '2015',
    year: 'NOV 2015',
    shortLabel: 'TIEI NEW START',
    title: 'Formation of TIEI',
    kicker: 'TOYOTA INDUSTRIES ENGINE INDIA PVT. LTD.',
    summary:
      'On 1st Nov 2015, KTTM restructured to launch TIEI in Jigani as an independent engine manufacturing flagship.',
    specTag: '03 / 05 · NOV 01, 2015',
    image: '/images/plant-gate.webp',
    alt: 'Toyota Industries Engine India plant monument entrance in Jigani',
    isCircularAperture: true,
    accent: '#005A92',
    secondary: '#F59E0B',
    surfaceTint: '#f3f7fc',
    glowBg: 'radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.22) 0%, rgba(0, 118, 183, 0.18) 48%, transparent 74%)',
  },
  {
    id: '2016',
    year: '2016',
    shortLabel: 'GD DIESEL',
    title: 'Global Diesel Engine',
    kicker: '1GD & 2GD POWERTRAIN PRODUCTION',
    summary:
      'Commenced high-efficiency GD Global Diesel engine production engineered for torque, reliability, and low emissions.',
    specTag: '04 / 05 · GLOBAL DIESEL LINE',
    image: '/images/milestones/gd-diesel.png',
    alt: 'Toyota GD series Global Diesel engine assembly',
    isCircularAperture: false,
    accent: '#0284C7',
    secondary: '#EA580C',
    surfaceTint: '#f2f7fd',
    glowBg: 'radial-gradient(circle at 50% 50%, rgba(2, 132, 199, 0.24) 0%, rgba(234, 88, 12, 0.15) 50%, transparent 74%)',
  },
  {
    id: '2022',
    year: '2022',
    shortLabel: 'TNGA HYBRID',
    title: 'TNGA Petrol & Hybrid',
    kicker: 'NEXT-GEN ATKINSON CYCLE ENGINES',
    summary:
      'Expanded into Toyota New Global Architecture gasoline and hybrid powertrains, marking 29+ years of operational excellence.',
    specTag: '05 / 05 · HYBRID POWERTRAIN',
    image: '/images/milestones/tnga-hybrid.png',
    alt: 'Toyota TNGA gasoline and hybrid cutaway powertrain',
    isCircularAperture: false,
    accent: '#0076B7',
    secondary: '#FB923C',
    surfaceTint: '#f4f7fc',
    glowBg: 'radial-gradient(circle at 50% 50%, rgba(0, 118, 183, 0.24) 0%, rgba(251, 146, 60, 0.18) 50%, transparent 74%)',
  },
];

export default function Milestones() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [displayIdx, setDisplayIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [finaleActive, setFinaleActive] = useState(false);
  const [finaleRunId, setFinaleRunId] = useState(0);

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const parallaxRef = useRef(null);
  const hardwareDropRef = useRef(null);
  const gimbalRef = useRef(null);
  const groundShadowRef = useRef(null);
  const shockRingOuterRef = useRef(null);
  const shockRingInnerRef = useRef(null);
  const leftBranchRef = useRef(null);
  const rightBranchRef = useRef(null);
  const leftWingRef = useRef(null);
  const rightWingRef = useRef(null);

  const activeIdxRef = useRef(0);
  const dropTlRef = useRef(null);
  const quickXRef = useRef(null);
  const quickYRef = useRef(null);
  const quickRotYRef = useRef(null);
  const quickRotXRef = useRef(null);

  const shownItem = MILESTONES[displayIdx];

  const resetPreDropState = useCallback(() => {
    setFinaleActive(false);
    dropTlRef.current?.kill();
    dropTlRef.current = null;
    if (hardwareDropRef.current) {
      gsap.set(hardwareDropRef.current, { y: -280, opacity: 0, scale: 1.06, rotateZ: -4 });
    }
    if (groundShadowRef.current) {
      gsap.set(groundShadowRef.current, { scale: 0.35, opacity: 0 });
    }
    if (leftWingRef.current && rightWingRef.current) {
      gsap.set([leftWingRef.current, rightWingRef.current], { opacity: 0 });
    }
    if (leftBranchRef.current && rightBranchRef.current) {
      gsap.set([leftBranchRef.current, rightBranchRef.current], { scaleX: 0, opacity: 0 });
    }
    if (shockRingOuterRef.current && shockRingInnerRef.current) {
      gsap.set([shockRingOuterRef.current, shockRingInnerRef.current], { opacity: 0 });
    }
  }, []);

  // Signature Gravity Drop + Impact Wave + Radial Blueprint Burst
  const runDropSequence = useCallback((nextIdx, isArrival = false) => {
    activeIdxRef.current = nextIdx;
    setActiveIdx(nextIdx);
    setFinaleActive(false);

    if (dropTlRef.current) {
      dropTlRef.current.kill();
      dropTlRef.current = null;
    }

    const hw = hardwareDropRef.current;
    const shadow = groundShadowRef.current;
    const ringOuter = shockRingOuterRef.current;
    const ringInner = shockRingInnerRef.current;
    const lBranch = leftBranchRef.current;
    const rBranch = rightBranchRef.current;
    const lWing = leftWingRef.current;
    const rWing = rightWingRef.current;

    if (!hw) return;

    const tl = gsap.timeline({
      onComplete: () => {
        dropTlRef.current = null;
      },
    });
    dropTlRef.current = tl;

    if (!isArrival) {
      tl.to([lWing, rWing], {
        opacity: 0,
        x: (i) => (i === 0 ? 52 : -52),
        duration: 0.18,
        ease: 'power2.in',
      }, 0);
      tl.to([lBranch, rBranch], { scaleX: 0, duration: 0.16, ease: 'power2.in' }, 0);
      tl.to(hw, { y: -115, opacity: 0, scale: 0.88, duration: 0.2, ease: 'power2.in' }, 0);
      tl.to(shadow, { scale: 0.38, opacity: 0, duration: 0.18 }, 0);
    }

    const dropStart = isArrival ? 0.04 : 0.22;

    tl.call(() => {
      setDisplayIdx(nextIdx);
    }, null, dropStart);

    // 1. Hardware drops cleanly down from upper frame with spring touchdown impact
    tl.fromTo(
      hw,
      { y: -280, opacity: 0, scale: 1.06, rotateZ: -4 },
      { y: 0, opacity: 1, scale: 1, rotateZ: 0, duration: 0.64, ease: 'back.out(1.3)' },
      dropStart + 0.02
    );

    // 2. Contact floor shadow compresses sharply on touchdown
    tl.fromTo(
      shadow,
      { scale: 0.35, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.56, ease: 'back.out(1.5)' },
      dropStart + 0.08
    );

    // 3. Radial shockwave rings ripple out in era color on impact
    const impactAt = dropStart + 0.35;
    if (ringOuter) {
      tl.fromTo(
        ringOuter,
        { scale: 0.35, opacity: 0.72 },
        { scale: 1.48, opacity: 0, duration: 0.9, ease: 'power2.out' },
        impactAt
      );
    }
    if (ringInner) {
      tl.fromTo(
        ringInner,
        { scale: 0.3, opacity: 0.88 },
        { scale: 1.18, opacity: 0, duration: 0.72, ease: 'power3.out' },
        impactAt + 0.04
      );
    }

    // 4. Radial blueprint telemetry arms shoot outward from center
    tl.fromTo(
      lBranch,
      { scaleX: 0, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: 0.45, ease: 'expo.out' },
      impactAt + 0.03
    );
    tl.fromTo(
      rBranch,
      { scaleX: 0, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: 0.45, ease: 'expo.out' },
      impactAt + 0.03
    );

    // 5. Left & Right copy bursts cleanly out from behind the landed 3D unit
    tl.fromTo(
      lWing,
      { x: 96, opacity: 0, filter: 'blur(5px)' },
      { x: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: 'expo.out' },
      impactAt + 0.08
    );
    tl.fromTo(
      rWing,
      { x: -96, opacity: 0, filter: 'blur(5px)' },
      { x: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: 'expo.out' },
      impactAt + 0.08
    );
  }, []);

  // Re-trigger drop EVERY time the user visits or revisits this section from scrolling up or down
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      resetPreDropState();

      // Continuous 3D gimbal rotation & orbital levitation (never static flat picture)
      if (gimbalRef.current) {
        gsap.fromTo(
          gimbalRef.current,
          { rotationY: -18 },
          {
            rotationY: 18,
            duration: 3.6,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          }
        );
        gsap.fromTo(
          gimbalRef.current,
          { rotationX: -6, y: -7 },
          {
            rotationX: 6,
            y: 7,
            duration: 2.7,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          }
        );
      }

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 74%',
        end: 'bottom 26%',
        onEnter: () => {
          setIsInView(true);
          runDropSequence(activeIdxRef.current, true);
        },
        onEnterBack: () => {
          setIsInView(true);
          runDropSequence(activeIdxRef.current, true);
        },
        onLeave: () => {
          setIsInView(false);
          resetPreDropState();
        },
        onLeaveBack: () => {
          setIsInView(false);
          resetPreDropState();
        },
      });
    }, sectionRef);

    return () => {
      dropTlRef.current?.kill();
      ctx.revert();
    };
  }, [resetPreDropState, runDropSequence]);

  // Automatic drop progression across milestones (pauses during active 2022 3D finale)
  useEffect(() => {
    if (!isInView || isPaused || (activeIdx === MILESTONES.length - 1 && finaleActive)) return;
    const timer = setInterval(() => {
      const next = (activeIdxRef.current + 1) % MILESTONES.length;
      runDropSequence(next, false);
    }, 4800);
    return () => clearInterval(timer);
  }, [isInView, isPaused, activeIdx, finaleActive, runDropSequence]);

  // After landing cleanly on 2022 for ~1.8s, automatically launch the 3D Engine Assembly -> Hycross Drive Finale
  useEffect(() => {
    if (!isInView || displayIdx !== MILESTONES.length - 1 || finaleActive) return;
    const launchTimer = setTimeout(() => {
      setFinaleRunId((n) => n + 1);
      setFinaleActive(true);
    }, 1850);
    return () => clearTimeout(launchTimer);
  }, [isInView, displayIdx, finaleActive]);

  // Extra 3D interactive mouse tilt on hover over the center turntable stage
  useEffect(() => {
    const stageEl = stageRef.current;
    const pEl = parallaxRef.current;
    if (!stageEl || !pEl) return;

    quickXRef.current = gsap.quickTo(pEl, 'x', { duration: 0.65, ease: 'power3.out' });
    quickYRef.current = gsap.quickTo(pEl, 'y', { duration: 0.65, ease: 'power3.out' });
    quickRotYRef.current = gsap.quickTo(pEl, 'rotationY', { duration: 0.65, ease: 'power2.out' });
    quickRotXRef.current = gsap.quickTo(pEl, 'rotationX', { duration: 0.65, ease: 'power2.out' });

    const onMove = (e) => {
      const rect = stageEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      quickXRef.current?.(nx * 16);
      quickYRef.current?.(ny * 12);
      quickRotYRef.current?.(nx * 14);
      quickRotXRef.current?.(ny * -10);
    };

    const onLeave = () => {
      quickXRef.current?.(0);
      quickYRef.current?.(0);
      quickRotYRef.current?.(0);
      quickRotXRef.current?.(0);
    };

    stageEl.addEventListener('mousemove', onMove);
    stageEl.addEventListener('mouseleave', onLeave);
    return () => {
      stageEl.removeEventListener('mousemove', onMove);
      stageEl.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const handleSelectEra = (idx) => {
    if (idx === activeIdxRef.current && isInView) return;
    setIsInView(true);
    runDropSequence(idx, false);
  };

  return (
    <section
      ref={sectionRef}
      id="milestones"
      className="milestones-section"
      aria-labelledby="milestones-heading"
      style={{
        '--era-accent': shownItem.accent,
        '--era-secondary': shownItem.secondary,
        '--era-surface': shownItem.surfaceTint,
        '--era-glow': shownItem.glowBg,
      }}
    >
      <div
        className="milestones-shell"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Top Compact Architectural Ledger Bar */}
        <header className="milestones-header-bar">
          <div className="milestones-header-left">
            <span className="milestones-eyebrow">03 · MILESTONES</span>
            <span className="milestones-header-sep" aria-hidden="true" />
            <h2 id="milestones-heading" className="milestones-headline">
              <span className="milestones-headline-roman">Engineering</span>{' '}
              <span className="milestones-headline-italic">Evolution</span>
            </h2>
          </div>

          <div className="milestones-header-right">
            <span className="milestones-span-badge">1995 — PRESENT · 29+ YEARS</span>
          </div>
        </header>

        {/* Center Drop-Impact + 3D Orbiting Gyroscope Showcase Stage */}
        <div ref={stageRef} className="milestones-burst-stage">
          <div className="stage-crosshair-v" aria-hidden="true" />
          <div className="stage-crosshair-h" aria-hidden="true" />

          {/* Left Callout Wing (Bursts Out Leftward) */}
          <div className="milestone-wing-slot is-left">
            <span ref={leftBranchRef} className="blueprint-arm arm-left" aria-hidden="true">
              <span className="arm-dot" />
            </span>

            <div ref={leftWingRef} className="milestone-wing-content is-left">
              <div className="milestone-big-year">{shownItem.year}</div>
              <h3 className="milestone-wing-title">{shownItem.title}</h3>
            </div>
          </div>

          {/* Center 3D Drop Hub with Continuous Gyroscope Orbital Motion & 2022 Finale */}
          <div className="milestone-drop-hub">
            {/* Vibrant Per-Era Atmospheric Studio Core Backlight */}
            <div className="milestone-era-aura" aria-hidden="true" />

            {/* Touchdown Impact Ripples */}
            <span ref={shockRingOuterRef} className="impact-ring ring-outer" aria-hidden="true" />
            <span ref={shockRingInnerRef} className="impact-ring ring-inner" aria-hidden="true" />

            <div
              ref={parallaxRef}
              className={`milestone-parallax-center ${finaleActive ? 'is-finale-active' : ''}`}
            >
              <div ref={hardwareDropRef} className="milestone-drop-carrier">
                {/* True preserve-3d Rotating Gyroscope Assembly */}
                <div ref={gimbalRef} className="milestone-3d-gimbal">
                  <div className="gyro-plane gyro-plane-a" aria-hidden="true">
                    <span className="gyro-ring ring-a" />
                  </div>
                  <div className="gyro-plane gyro-plane-b" aria-hidden="true">
                    <span className="gyro-ring ring-b" />
                  </div>

                  <div
                    className={`milestone-hardware-box ${
                      shownItem.isCircularAperture ? 'is-aperture' : ''
                    }`}
                  >
                    <img
                      src={shownItem.image}
                      alt={shownItem.alt}
                      className={`milestone-hardware-img ${
                        shownItem.isCircularAperture ? 'is-circular' : ''
                      }`}
                      draggable={false}
                    />
                  </div>
                </div>
              </div>

              <div ref={groundShadowRef} className="milestone-ground-shadow" aria-hidden="true" />
            </div>

            {finaleActive && displayIdx === MILESTONES.length - 1 && (
              <div className="milestone-finale-overlay">
                <EngineDriveFinale key={finaleRunId} />
              </div>
            )}
          </div>

          {/* Right Callout Wing (Bursts Out Rightward) */}
          <div className="milestone-wing-slot is-right">
            <span ref={rightBranchRef} className="blueprint-arm arm-right" aria-hidden="true">
              <span className="arm-dot" />
            </span>

            <div ref={rightWingRef} className="milestone-wing-content is-right">
              <span className="milestone-wing-kicker">{shownItem.kicker}</span>
              <p className="milestone-wing-summary">{shownItem.summary}</p>
              <span className="milestone-wing-spec">{shownItem.specTag}</span>
            </div>
          </div>
        </div>

        {/* Bottom 5-Stop Colorful Interactive Era Selector */}
        <nav className="milestones-track-nav" aria-label="Milestone timeline selector">
          {MILESTONES.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                className={`milestone-track-btn ${isActive ? 'is-active' : ''}`}
                style={{ '--btn-accent': item.accent, '--btn-secondary': item.secondary }}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => handleSelectEra(idx)}
              >
                <span className="track-progress-bar" aria-hidden="true" />
                <span className="track-year">{item.year}</span>
                <span className="track-name">{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
