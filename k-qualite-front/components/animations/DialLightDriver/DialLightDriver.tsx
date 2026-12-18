'use client';

import { useEffect } from 'react';
import styles from '@/components/backgrounds/GuillocheDialBg/GuillocheDialBg.module.css';
import { addFrameTick } from '@/lib/motion/frameLoop';
import { getPerfTier, onPerfTierChange, prefersReducedMotion } from '@/lib/motion/perfGovernor';

const EASE = 0.12;
const TILT_X = 9; // degrés autour de l'axe horizontal
const TILT_Y = 12; // degrés autour de l'axe vertical

/**
 * Pilote du fond guilloché 3D : promène la loupe de lumière et fait pivoter les cadrans
 * en strates vers le curseur (parallaxe de profondeur). Une écriture de transform par
 * élément et par frame, aucune mise à jour React ; la boucle s'arrête quand tout est immobile.
 * L'inclinaison se coupe en mode basse performance.
 */
export default function DialLightDriver() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-dial-root]');
    if (!root || prefersReducedMotion()) return;
    const lens = root.querySelector<HTMLElement>('[data-dial-lens]');
    const canvas = root.querySelector<HTMLElement>('[data-dial-canvas]');
    const glow = root.querySelector<HTMLElement>('[data-dial-glow]');
    const rigs = Array.from(root.querySelectorAll<HTMLElement>('[data-dial-tilt]'));
    if (!lens || !canvas || !glow) return;

    const radius = lens.offsetWidth / 2;
    const target = { x: window.innerWidth * 0.7, y: window.innerHeight * 0.3 };
    const current = { ...target };
    let tiltEnabled = getPerfTier() !== 'low';
    let stopTick: (() => void) | null = null;

    const render = () => {
      current.x += (target.x - current.x) * EASE;
      current.y += (target.y - current.y) * EASE;

      lens.style.transform = `translate3d(${current.x - radius}px, ${current.y - radius}px, 0)`;
      canvas.style.transform = `translate3d(${radius - current.x}px, ${radius - current.y}px, 0)`;
      glow.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;

      if (tiltEnabled) {
        const nx = current.x / window.innerWidth - 0.5;
        const ny = current.y / window.innerHeight - 0.5;
        const rx = (-ny * TILT_X).toFixed(2);
        const ry = (nx * TILT_Y).toFixed(2);
        for (const rig of rigs) {
          rig.style.transform = `rotateX(calc(var(--dial-rest-x) + ${rx}deg)) rotateY(calc(var(--dial-rest-y) + ${ry}deg))`;
        }
      }

      const settled = Math.abs(target.x - current.x) < 0.3 && Math.abs(target.y - current.y) < 0.3;
      if (settled && stopTick) {
        stopTick();
        stopTick = null;
      }
    };

    const wake = () => {
      if (!stopTick) stopTick = addFrameTick(render);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      root.dataset.pointer = 'on';
      wake();
    };
    const onLeave = () => {
      root.dataset.pointer = 'off';
    };
    const onDown = (e: PointerEvent) => {
      const ring = document.createElement('span');
      ring.className = styles.clickRing;
      ring.style.setProperty('--ring-at', `translate3d(${e.clientX}px, ${e.clientY}px, 0)`);
      ring.addEventListener('animationend', () => ring.remove(), { once: true });
      root.appendChild(ring);
    };

    const offTier = onPerfTierChange((tier) => {
      tiltEnabled = tier !== 'low';
      if (!tiltEnabled) rigs.forEach((rig) => (rig.style.transform = ''));
    });

    render();
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      stopTick?.();
      offTier();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return null;
}
