import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import './Intro3DStage.css';

function createEllipticalRing(cx, cy, outerRx, outerRy, innerRx, innerRy, depth = 0.16) {
  const shape = new THREE.Shape();
  shape.absellipse(cx, cy, outerRx, outerRy, 0, Math.PI * 2, false, 0);

  const hole = new THREE.Path();
  hole.absellipse(cx, cy, innerRx, innerRy, 0, Math.PI * 2, true, 0);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.036,
    bevelSegments: 5,
    curveSegments: 96,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/**
 * Auto-playing WebGL 3D studio stage featuring the sculpted brushed-titanium
 * Toyota three-oval emblem. Holds briefly (~1.4s), then automatically flies
 * the camera straight through the emblem aperture into the building-block slogans.
 */
export default function Intro3DStage({ onRevealShowcase, onComplete }) {
  const mountRef = useRef(null);
  const captionRef = useRef(null);
  const overlayRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    let pmrem;
    let envRT;
    let frameId;
    let timeline;
    let disposed = false;

    const geometries = [];
    const materials = [];

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x05080d);
      scene.fog = new THREE.FogExp2(0x05080d, 0.065);

      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
      camera.position.set(0, 0.06, 6.6);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      container.appendChild(renderer.domElement);

      pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();

      // Studio lighting setup
      const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
      keyLight.position.set(-4, 5, 6);
      scene.add(keyLight);

      const cobaltRim = new THREE.DirectionalLight(0x0076b7, 3.2);
      cobaltRim.position.set(5, 2, -3);
      scene.add(cobaltRim);

      const warmAccent = new THREE.PointLight(0xe7862b, 5.0, 18);
      warmAccent.position.set(-4.5, -1.8, 3.6);
      scene.add(warmAccent);

      // Brushed titanium / chrome finish
      const emblemMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xdbe4ef,
        metalness: 0.94,
        roughness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.5,
      });
      materials.push(emblemMaterial);

      // Canonical 3-oval Toyota emblem geometry
      const outerGeo = createEllipticalRing(0, 0, 2.4, 1.56, 2.17, 1.35, 0.2);
      const vertGeo = createEllipticalRing(0, 0, 0.5, 1.56, 0.32, 1.35, 0.16);
      const horizGeo = createEllipticalRing(0, 1.02, 1.41, 0.54, 1.21, 0.36, 0.16);
      geometries.push(outerGeo, vertGeo, horizGeo);

      const outerMesh = new THREE.Mesh(outerGeo, emblemMaterial);
      const vertMesh = new THREE.Mesh(vertGeo, emblemMaterial);
      const horizMesh = new THREE.Mesh(horizGeo, emblemMaterial);
      vertMesh.position.z = 0.02;
      horizMesh.position.z = -0.02;

      const emblemGroup = new THREE.Group();
      emblemGroup.add(outerMesh, vertMesh, horizMesh);
      emblemGroup.rotation.set(0.08, -0.42, 0);
      emblemGroup.scale.setScalar(0.84);
      scene.add(emblemGroup);

      // Spatial precision depth rings behind emblem for fly-through parallax
      const tunnelMat = new THREE.MeshBasicMaterial({
        color: 0x0076b7,
        transparent: true,
        opacity: 0.22,
        wireframe: true,
      });
      materials.push(tunnelMat);

      const depthRings = [];
      [-1.8, -3.6, -5.8].forEach((zPos, i) => {
        const ringGeo = new THREE.TorusGeometry(2.6 + i * 0.7, 0.008, 8, 96);
        geometries.push(ringGeo);
        const mesh = new THREE.Mesh(ringGeo, tunnelMat);
        mesh.position.z = zPos;
        mesh.scale.set(1.25, 0.85, 1);
        scene.add(mesh);
        depthRings.push(mesh);
      });

      // Subtle floating dust field in deep space
      const particleCount = 160;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 14;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
        positions[i * 3 + 2] = -Math.random() * 10 + 2;
      }
      const particlesGeo = new THREE.BufferGeometry();
      particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particlesMat = new THREE.PointsMaterial({
        color: 0x93c5fd,
        size: 0.032,
        transparent: true,
        opacity: 0.45,
      });
      geometries.push(particlesGeo);
      materials.push(particlesMat);
      const particles = new THREE.Points(particlesGeo, particlesMat);
      scene.add(particles);

      const handleResize = () => {
        if (!container || disposed) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      // Continuous subtle render loop
      const clock = new THREE.Clock();
      const renderLoop = () => {
        if (disposed) return;
        const t = clock.getElapsedTime();
        depthRings.forEach((ring, idx) => {
          ring.rotation.z = Math.sin(t * 0.4 + idx) * 0.04;
        });
        particles.rotation.z = t * 0.015;
        renderer.render(scene, camera);
        frameId = requestAnimationFrame(renderLoop);
      };
      renderLoop();

      // Automatic GSAP 3D Choreography (~3.2s showcase hold -> ~1.75s cinematic fly-through)
      let triggeredReveal = false;
      timeline = gsap.timeline({
        onComplete: () => {
          onComplete?.();
        },
      });

      // Beat 1 (0.0s -> 3.25s): Extended 3D metallic showcase hold + rim-light sweep
      timeline.to(
        emblemGroup.rotation,
        { y: 0.24, x: -0.04, duration: 3.15, ease: 'power1.inOut' },
        0
      );
      timeline.to(emblemGroup.scale, { x: 1, y: 1, z: 1, duration: 1.4, ease: 'expo.out' }, 0);
      timeline.to(
        warmAccent.position,
        { x: 5.2, y: 1.8, duration: 3.2, ease: 'sine.inOut' },
        0
      );

      if (captionRef.current) {
        timeline.fromTo(
          captionRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
          0.22
        );
        timeline.to(
          captionRef.current,
          { opacity: 0, y: -12, duration: 0.45, ease: 'power2.in' },
          2.85
        );
      }

      // Beat 2 (3.20s -> 4.95s): Smooth unhurried camera fly-through center of 3D emblem
      timeline.to(
        emblemGroup.rotation,
        { y: 0, x: 0, duration: 0.85, ease: 'power3.out' },
        3.05
      );
      timeline.to(
        camera.position,
        { z: -2.2, y: 0, duration: 1.75, ease: 'expo.inOut' },
        3.2
      );
      timeline.to(
        camera,
        {
          fov: 68,
          duration: 1.55,
          ease: 'expo.in',
          onUpdate: () => camera.updateProjectionMatrix(),
        },
        3.3
      );

      // Cross-dissolve cleanly into Building-Block Slogans as lens exits emblem
      timeline.add(() => {
        if (!triggeredReveal) {
          triggeredReveal = true;
          onRevealShowcase?.();
        }
      }, 4.25);

      if (overlayRef.current) {
        timeline.to(
          overlayRef.current,
          { opacity: 0, duration: 0.65, ease: 'power2.out' },
          4.32
        );
      }

      return () => {
        disposed = true;
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(frameId);
        timeline?.kill();
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        envRT?.dispose();
        pmrem?.dispose();
        renderer?.dispose();
        if (renderer?.domElement && renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      // Fallback if WebGL context is unavailable
      const fallbackTimer = setTimeout(() => {
        onRevealShowcase?.();
        onComplete?.();
      }, 600);
      return () => clearTimeout(fallbackTimer);
    }
  }, [onRevealShowcase, onComplete]);

  return (
    <div ref={overlayRef} className="intro-3d-overlay" aria-label="TIEI 3D Emblem Intro">
      <div ref={mountRef} className="intro-3d-canvas" />
      <div ref={captionRef} className="intro-3d-caption">
        <span className="intro-3d-kicker">TOYOTA INDUSTRIES ENGINE INDIA</span>
        <span className="intro-3d-sub">MONOZUKURI THROUGH HITOZUKURI</span>
      </div>
    </div>
  );
}
