import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import './EngineDriveFinale.css';

/**
 * 2022 Finale:
 * 1) Keeps the crisp intact TNGA Hybrid engine centered inside Three.js orbital energy rings
 *    with an ignition pulse.
 * 2) Seats into the chassis horizon and smoothly drives the Toyota Innova Hycross
 *    across the stage at an unhurried, cinematic pace with synced spinning rims.
 */
export default function EngineDriveFinale({ onComplete }) {
  const canvasHostRef = useRef(null);
  const engineStackRef = useRef(null);
  const pulseRef = useRef(null);
  const roadLineRef = useRef(null);
  const carRigRef = useRef(null);
  const rearWheelRef = useRef(null);
  const frontWheelRef = useRef(null);
  const beamRef = useRef(null);
  const wakeRef = useRef(null);
  const endBadgeRef = useRef(null);

  useEffect(() => {
    const container = canvasHostRef.current;
    if (!container) return;

    let renderer;
    let rafId;
    let masterTl;
    let disposed = false;

    const geometries = [];
    const materials = [];

    try {
      const width = container.clientWidth || 560;
      const height = container.clientHeight || 420;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
      camera.position.set(0, 0, 6.4);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      container.appendChild(renderer.domElement);

      const orbGroup = new THREE.Group();
      scene.add(orbGroup);

      const ringBlueMat = new THREE.MeshBasicMaterial({
        color: 0x0076b7,
        transparent: true,
        opacity: 0.34,
      });
      const ringOrangeMat = new THREE.MeshBasicMaterial({
        color: 0xe7862b,
        transparent: true,
        opacity: 0.32,
      });
      materials.push(ringBlueMat, ringOrangeMat);

      const torusA = new THREE.TorusGeometry(2.15, 0.012, 12, 96);
      const torusB = new THREE.TorusGeometry(1.75, 0.01, 12, 96);
      geometries.push(torusA, torusB);

      const meshA = new THREE.Mesh(torusA, ringBlueMat);
      meshA.rotation.set(1.18, 0.25, 0);
      const meshB = new THREE.Mesh(torusB, ringOrangeMat);
      meshB.rotation.set(-1.12, -0.32, 0.4);
      orbGroup.add(meshA, meshB);

      const pCount = 110;
      const posArr = new Float32Array(pCount * 3);
      const colorArr = new Float32Array(pCount * 3);
      const cBlue = new THREE.Color(0x0076b7);
      const cAmber = new THREE.Color(0xe7862b);

      for (let i = 0; i < pCount; i++) {
        const radius = 1.45 + Math.random() * 1.8;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * 2.1;
        posArr[i * 3] = Math.cos(theta) * radius;
        posArr[i * 3 + 1] = phi;
        posArr[i * 3 + 2] = Math.sin(theta) * radius * 0.6;
        const col = i % 3 === 0 ? cAmber : cBlue;
        colorArr[i * 3] = col.r;
        colorArr[i * 3 + 1] = col.g;
        colorArr[i * 3 + 2] = col.b;
      }

      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
      pGeo.setAttribute('color', new THREE.BufferAttribute(colorArr, 3));
      const pMat = new THREE.PointsMaterial({
        size: 0.045,
        vertexColors: true,
        transparent: true,
        opacity: 0.68,
      });
      geometries.push(pGeo);
      materials.push(pMat);
      const sparks = new THREE.Points(pGeo, pMat);
      orbGroup.add(sparks);

      const webglState = { speed: 1 };

      const renderLoop = () => {
        if (disposed) return;
        rafId = requestAnimationFrame(renderLoop);
        meshA.rotation.z += 0.012 * webglState.speed;
        meshB.rotation.z -= 0.016 * webglState.speed;
        sparks.rotation.y += 0.008 * webglState.speed;
        renderer.render(scene, camera);
      };
      renderLoop();

      masterTl = gsap.timeline({
        onComplete: () => {
          if (!disposed) {
            onComplete?.();
          }
        },
      });

      const engineStack = engineStackRef.current;

      // 1) Engine pulse & WebGL energy surge (no 360 spin)
      masterTl.fromTo(
        engineStack,
        { scale: 1 },
        { scale: 1.04, duration: 0.45, yoyo: true, repeat: 1, ease: 'sine.inOut' },
        0.12
      );
      masterTl.to(webglState, { speed: 2.2, duration: 0.5 }, 0.15);

      const pulseAt = 0.25;
      if (pulseRef.current) {
        masterTl.fromTo(
          pulseRef.current,
          { scale: 0.35, opacity: 0.9 },
          { scale: 1.85, opacity: 0, duration: 0.8, ease: 'power2.out' },
          pulseAt
        );
      }

      // 2) Smoothly transition engine into Innova Hycross chassis & reveal car
      const carRevealAt = pulseAt + 0.55;

      if (roadLineRef.current) {
        masterTl.fromTo(
          roadLineRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.65, ease: 'expo.out' },
          carRevealAt
        );
      }

      masterTl.to(
        engineStack,
        { x: 115, y: 26, scale: 0.36, opacity: 0, duration: 0.68, ease: 'expo.inOut' },
        carRevealAt
      );
      masterTl.to(container, { opacity: 0, duration: 0.55, ease: 'power2.out' }, carRevealAt + 0.2);

      // Photorealistic Toyota Innova Hycross enters smoothly and pauses gently before cruising out slowly
      if (carRigRef.current) {
        masterTl.fromTo(
          carRigRef.current,
          { opacity: 0, scale: 0.92, x: '-26vw' },
          { opacity: 1, scale: 1, x: '0vw', duration: 1.15, ease: 'power2.out' },
          carRevealAt + 0.18
        );

        if (rearWheelRef.current && frontWheelRef.current) {
          gsap.set([rearWheelRef.current, frontWheelRef.current], {
            xPercent: -50,
            yPercent: -50,
            rotation: 0,
          });
          // Synced wheel rotation for smooth entry roll
          masterTl.to(
            [rearWheelRef.current, frontWheelRef.current],
            { xPercent: -50, yPercent: -50, rotation: 360, duration: 1.15, ease: 'power2.out' },
            carRevealAt + 0.18
          );
        }

        if (beamRef.current) {
          masterTl.fromTo(
            beamRef.current,
            { opacity: 0, scaleX: 0.4 },
            { opacity: 1, scaleX: 1, duration: 0.5, ease: 'power2.out' },
            carRevealAt + 0.85
          );
        }

        // Unhurried, stately smooth drive-away rightward off the stage
        const driveAt = carRevealAt + 1.55;
        masterTl.to(
          carRigRef.current,
          { rotationZ: -0.7, duration: 0.3, ease: 'power2.out' },
          driveAt
        );
        masterTl.to(
          carRigRef.current,
          { rotationZ: 0, duration: 0.55, ease: 'power2.inOut' },
          driveAt + 0.3
        );
        masterTl.to(
          carRigRef.current,
          { x: '95vw', duration: 3.15, ease: 'power1.inOut' },
          driveAt + 0.08
        );

        if (rearWheelRef.current && frontWheelRef.current) {
          masterTl.to(
            [rearWheelRef.current, frontWheelRef.current],
            { xPercent: -50, yPercent: -50, rotation: 1260, duration: 3.15, ease: 'power1.inOut' },
            driveAt + 0.08
          );
        }

        if (wakeRef.current) {
          masterTl.fromTo(
            wakeRef.current,
            { opacity: 0, scaleX: 0.2 },
            { opacity: 0.85, scaleX: 1.2, duration: 0.9, ease: 'power2.out' },
            driveAt + 0.25
          );
          masterTl.to(wakeRef.current, { opacity: 0, duration: 0.9 }, driveAt + 2.1);
        }

        if (endBadgeRef.current) {
          masterTl.fromTo(
            endBadgeRef.current,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' },
            driveAt + 2.45
          );
        }
      }

      const handleResize = () => {
        if (disposed || !renderer || !container) return;
        const w = container.clientWidth || 560;
        const h = container.clientHeight || 420;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
      };
    } catch {
      if (!disposed) {
        onComplete?.();
      }
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      masterTl?.kill();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement?.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [onComplete]);

  return (
    <div className="finale-stage">
      {/* WebGL Holographic Rings & Energy Sparks */}
      <div ref={canvasHostRef} className="finale-three-host" />

      {/* Intact TNGA Hybrid Engine */}
      <div className="finale-engine-viewport">
        <div ref={engineStackRef} className="finale-engine-stack">
          <img
            src="/images/milestones/tnga-hybrid.png"
            alt="Toyota TNGA Hybrid engine"
            className="finale-engine-slice"
            draggable={false}
          />
        </div>
      </div>

      {/* Ignition Pulse Ring */}
      <span ref={pulseRef} className="finale-ignition-pulse" aria-hidden="true" />

      {/* Crisp Road Horizon Datum Line */}
      <div ref={roadLineRef} className="finale-road-horizon" aria-hidden="true" />

      {/* Speed Streaks Trailing Launch */}
      <div ref={wakeRef} className="finale-aero-wake" aria-hidden="true">
        <span className="wake-line wake-blue" />
        <span className="wake-line wake-amber" />
        <span className="wake-line wake-soft" />
      </div>

      {/* Photorealistic Side-Profile Toyota Innova Hycross Rig with Spinning Wheels */}
      <div ref={carRigRef} className="finale-car-rig">
        <div ref={beamRef} className="finale-headlight-beam" aria-hidden="true" />
        <img
          src="/images/milestones/toyota-hycross-side.png"
          alt="Toyota Innova Hycross powered by TIEI TNGA Hybrid engine"
          className="finale-car-body"
          draggable={false}
        />
        <img
          ref={rearWheelRef}
          src="/images/milestones/hycross-wheel.png"
          alt=""
          className="finale-car-wheel wheel-rear"
          draggable={false}
          aria-hidden="true"
        />
        <img
          ref={frontWheelRef}
          src="/images/milestones/hycross-wheel.png"
          alt=""
          className="finale-car-wheel wheel-front"
          draggable={false}
          aria-hidden="true"
        />
      </div>

      {/* Centered Finale Statement */}
      <div ref={endBadgeRef} className="finale-complete-card">
        <p className="finale-complete-title">Engineered to Move Tomorrow</p>
      </div>
    </div>
  );
}
