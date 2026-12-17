'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import styles from './GoldOrbitScene.module.css';

const IVORY = 0xfbf8f1;
const MAX_DPR = 1.5;

type Floater = {
  mesh: THREE.Mesh;
  base: THREE.Vector3;
  spin: THREE.Vector3;
  phase: number;
  amp: number;
};

/**
 * Scène 3D "Maison Or" : sculptures dorées et perles qui flottent dans un espace ivoire.
 * - la caméra suit la souris (parallaxe) et le scroll du contenu (profondeur)
 * - envMap RoomEnvironment pour des reflets métalliques réalistes
 * - aucun post-traitement, géométries low-poly, DPR plafonné, pause hors écran
 */
export default function GoldOrbitScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return; // WebGL indisponible : le fond CSS reste visible
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(IVORY, 10, 34);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 80);
    camera.position.set(0, 0, 16);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.6);
    keyLight.position.set(6, 8, 10);
    scene.add(keyLight, new THREE.AmbientLight(0xffffff, 0.35));

    /* ---------- Matériaux ---------- */
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4a548, metalness: 1, roughness: 0.2 });
    const champagneMat = new THREE.MeshStandardMaterial({ color: 0xf1dcaa, metalness: 0.9, roughness: 0.32 });
    const darkGoldMat = new THREE.MeshStandardMaterial({ color: 0x9a6f1f, metalness: 1, roughness: 0.28, flatShading: true });
    const pearlMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.05, roughness: 0.12 });

    /* ---------- Anneaux orbitaux (pièce maîtresse) ---------- */
    const ringGroup = new THREE.Group();
    const bigRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.07, 24, 160), goldMat);
    const midRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.035, 16, 140), champagneMat);
    const tiltRing = new THREE.Mesh(new THREE.TorusGeometry(5.4, 0.02, 12, 180), champagneMat);
    bigRing.rotation.set(1.15, 0.25, 0);
    midRing.rotation.set(1.35, -0.45, 0.3);
    tiltRing.rotation.set(0.6, 0.9, 0);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 0), darkGoldMat);
    ringGroup.add(bigRing, midRing, tiltRing, core);
    ringGroup.position.set(6.5, 1.2, -6);
    scene.add(ringGroup);

    /* ---------- Objets flottants ---------- */
    const geometries = [
      new THREE.IcosahedronGeometry(0.55, 0),
      new THREE.OctahedronGeometry(0.5, 0),
      new THREE.TorusGeometry(0.42, 0.12, 16, 48),
      new THREE.SphereGeometry(0.38, 32, 24),
      new THREE.DodecahedronGeometry(0.45, 0),
    ];
    const materials = [goldMat, darkGoldMat, champagneMat, pearlMat, goldMat];

    const floaters: Floater[] = [];
    const rand = (min: number, max: number) => min + Math.random() * (max - min);
    for (let i = 0; i < 22; i++) {
      const kind = i % geometries.length;
      const mesh = new THREE.Mesh(geometries[kind], materials[kind]);
      // Répartis surtout sur les bords pour ne pas gêner la lecture
      const side = i % 2 === 0 ? -1 : 1;
      const base = new THREE.Vector3(side * rand(4.5, 11), rand(-6, 6), rand(-14, 2));
      mesh.position.copy(base);
      mesh.scale.setScalar(rand(0.6, 1.5));
      mesh.rotation.set(rand(0, Math.PI), rand(0, Math.PI), 0);
      scene.add(mesh);
      floaters.push({
        mesh,
        base,
        spin: new THREE.Vector3(rand(-0.4, 0.4), rand(-0.5, 0.5), rand(-0.2, 0.2)),
        phase: rand(0, Math.PI * 2),
        amp: rand(0.2, 0.6),
      });
    }

    /* ---------- Poussière d'or ---------- */
    const dustCount = 700;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = rand(-20, 20);
      dustPositions[i * 3 + 1] = rand(-12, 12);
      dustPositions[i * 3 + 2] = rand(-20, 6);
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({ color: 0xc9992f, size: 0.05, sizeAttenuation: true, transparent: true, opacity: 0.75, depthWrite: false })
    );
    scene.add(dust);

    /* ---------- Interaction ---------- */
    const pointer = { x: 0, y: 0 };
    const camTarget = new THREE.Vector3(0, 0, 16);
    let scrollDepth = 0;
    const scroller = document.querySelector<HTMLElement>('.main-content');

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      scrollDepth = Math.min((scroller?.scrollTop ?? 0) / 900, 3);
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    /* ---------- Boucle ---------- */
    const clock = new THREE.Clock();
    let frameId = 0;
    let running = !reduceMotion;

    const renderFrame = () => {
      const dt = Math.min(clock.getDelta(), 0.05); // met aussi à jour clock.elapsedTime
      const t = clock.elapsedTime;

      camTarget.set(pointer.x * 1.6, -pointer.y * 1.1 - scrollDepth * 1.5, 16 - scrollDepth * 2.5);
      camera.position.lerp(camTarget, 0.045);
      camera.lookAt(0, -scrollDepth * 1.2, -4);

      ringGroup.rotation.y = t * 0.08;
      ringGroup.rotation.x = Math.sin(t * 0.2) * 0.12;
      bigRing.rotation.z = t * 0.12;
      midRing.rotation.z = -t * 0.18;
      core.rotation.set(t * 0.3, t * 0.4, 0);

      for (const f of floaters) {
        f.mesh.position.y = f.base.y + Math.sin(t * 0.5 + f.phase) * f.amp;
        f.mesh.position.x = f.base.x + Math.cos(t * 0.3 + f.phase) * f.amp * 0.5;
        f.mesh.rotation.x += f.spin.x * dt;
        f.mesh.rotation.y += f.spin.y * dt;
      }
      dust.rotation.y = t * 0.01;

      renderer.render(scene, camera);
    };

    const loop = () => {
      if (!running) return;
      renderFrame();
      frameId = requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (reduceMotion) return;
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(frameId);
      } else if (!running) {
        running = true;
        clock.getDelta();
        frameId = requestAnimationFrame(loop);
      }
    };

    window.addEventListener('resize', onResize);
    if (reduceMotion) {
      renderFrame();
    } else {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      scroller?.addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('visibilitychange', onVisibility);
      frameId = requestAnimationFrame(loop);
    }
    host.dataset.ready = 'true';

    return () => {
      running = false;
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      scroller?.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) obj.geometry.dispose();
      });
      [goldMat, champagneMat, darkGoldMat, pearlMat].forEach((m) => m.dispose());
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className={styles.goldOrbitScene} aria-hidden="true" />;
}
