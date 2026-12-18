'use client';

import { useEffect, useRef } from 'react';
import {
  BufferAttribute,
  BufferGeometry,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three';
import { addFrameTick } from '@/lib/motion/frameLoop';
import { getPerfTier, onPerfTierChange, prefersReducedMotion } from '@/lib/motion/perfGovernor';
import { ambient, bindAmbientInput } from '@/lib/motion/ambientInput';
import { DUST_FRAGMENT, DUST_VERTEX, SILK_FRAGMENT, SILK_VERTEX } from './silkShaders';
import styles from './SilkTopographyBg.module.css';

const DUST_COUNT = 42;

/**
 * Canvas Three.js du fond : quad + 42 particules, uniformes mis à jour dans la boucle partagée.
 * Aucun état React : tout est muté sur les uniformes. Chargé uniquement côté client (dynamic).
 */
export default function SilkTopographyCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    bindAmbientInput();

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'default' });
    } catch {
      return; // pas de WebGL : le fond CSS statique reste visible
    }

    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const silkUniforms = {
      uRes: { value: new Vector2(1, 1) },
      uTime: { value: 0 },
      uMouse: { value: new Vector2(0.5, 0.5) },
      uMouseEnergy: { value: 0.3 },
      uScroll: { value: 0 },
      uCalm: { value: 0 },
    };
    const silk = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({ vertexShader: SILK_VERTEX, fragmentShader: SILK_FRAGMENT, uniforms: silkUniforms, depthTest: false, depthWrite: false }),
    );
    silk.frustumCulled = false;
    scene.add(silk);

    const positions = new Float32Array(DUST_COUNT * 3);
    const seeds = new Float32Array(DUST_COUNT);
    const sizes = new Float32Array(DUST_COUNT);
    const depths = new Float32Array(DUST_COUNT);
    for (let i = 0; i < DUST_COUNT; i++) {
      positions[i * 3] = Math.random() * 2.2 - 1.1;
      positions[i * 3 + 1] = Math.random() * 2.2 - 1.1;
      seeds[i] = Math.random();
      sizes[i] = 2 + Math.random() * 3.5;
      depths[i] = 0.3 + Math.random() * 0.7;
    }
    const dustGeometry = new BufferGeometry();
    dustGeometry.setAttribute('position', new BufferAttribute(positions, 3));
    dustGeometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));
    dustGeometry.setAttribute('aSize', new BufferAttribute(sizes, 1));
    dustGeometry.setAttribute('aDepth', new BufferAttribute(depths, 1));
    const dustUniforms = {
      uTime: { value: 0 },
      uParallax: { value: new Vector2(0, 0) },
      uScroll: { value: 0 },
      uDpr: { value: 1 },
    };
    const dust = new Points(
      dustGeometry,
      new ShaderMaterial({ vertexShader: DUST_VERTEX, fragmentShader: DUST_FRAGMENT, uniforms: dustUniforms, transparent: true, depthTest: false, depthWrite: false }),
    );
    dust.frustumCulled = false;
    scene.add(dust);

    const applyQuality = () => {
      const t = getPerfTier();
      const dpr = t === 'high' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
      renderer.setPixelRatio(dpr);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      dustUniforms.uDpr.value = dpr;
      dustGeometry.setDrawRange(0, t === 'high' ? DUST_COUNT : Math.floor(DUST_COUNT / 2));
      silkUniforms.uRes.value.set(window.innerWidth, window.innerHeight);
    };
    applyQuality();

    const reduced = prefersReducedMotion();
    let simTime = 8; // démarre déjà « en mouvement »
    let mouseX = 0.5;
    let mouseY = 0.5;
    let energy = 0.3;
    let scroll = 0;
    let calm = 0;
    let first = true;

    const render = () => {
      renderer.render(scene, camera);
      if (first) {
        first = false;
        canvas.dataset.ready = 'true';
      }
    };

    const tick = (_time: number, delta: number) => {
      const dt = delta / 1000;
      const k = 1 - Math.exp(-dt * 3.2); // lissage « mouvement d'horlogerie »
      calm += (ambient.calmTarget - calm) * (1 - Math.exp(-dt * 2));
      simTime += dt * (1 - 0.8 * calm);
      mouseX += (ambient.pointerX - mouseX) * k;
      mouseY += (ambient.pointerY - mouseY) * k;
      ambient.pointerSpeed *= Math.exp(-dt * 1.6);
      energy += (0.3 + ambient.pointerSpeed * 0.7 - energy) * k;
      scroll += (ambient.scroll - scroll) * k;

      silkUniforms.uTime.value = simTime;
      silkUniforms.uMouse.value.set(mouseX, mouseY);
      silkUniforms.uMouseEnergy.value = energy;
      silkUniforms.uScroll.value = scroll;
      silkUniforms.uCalm.value = calm;
      dustUniforms.uTime.value = simTime;
      dustUniforms.uParallax.value.set((mouseX - 0.5) * 2, (mouseY - 0.5) * 2);
      dustUniforms.uScroll.value = scroll;
      render();
    };

    let stopLoop: (() => void) | null = null;
    if (reduced || getPerfTier() === 'low') {
      render(); // une seule image fixe
    } else {
      stopLoop = addFrameTick(tick);
    }

    const offTier = onPerfTierChange((t) => {
      applyQuality();
      if (t === 'low' && stopLoop) {
        stopLoop();
        stopLoop = null;
        render(); // l'image figée reste affichée
        canvas.dataset.frozen = 'true';
      }
    });

    const onResize = () => {
      applyQuality();
      if (!stopLoop) render();
    };
    window.addEventListener('resize', onResize);

    return () => {
      stopLoop?.();
      offTier();
      window.removeEventListener('resize', onResize);
      silk.geometry.dispose();
      (silk.material as ShaderMaterial).dispose();
      dustGeometry.dispose();
      (dust.material as ShaderMaterial).dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.silkCanvas} aria-hidden="true" />;
}
