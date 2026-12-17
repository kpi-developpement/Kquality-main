'use client';

import { useEffect } from 'react';
import styles from '@/components/backgrounds/GuillocheDialBg/GuillocheDialBg.module.css';

const EASE = 0.14;

/**
 * Pilote du fond guilloché (~1 KB) : déplace la loupe de lumière, le décor reste fixe.
 * Trois écritures de transform par frame ; la boucle s'arrête dès que la souris est immobile.
 */
export default function DialLightDriver() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-dial-root]');
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lens = root.querySelector<HTMLElement>('[data-dial-lens]');
    const canvas = root.querySelector<HTMLElement>('[data-dial-canvas]');
    const glow = root.querySelector<HTMLElement>('[data-dial-glow]');
    if (!lens || !canvas || !glow) return;

    const radius = lens.offsetWidth / 2;
    const target = { x: window.innerWidth * 0.7, y: window.innerHeight * 0.3 };
    const current = { ...target };
    let frameId = 0;

    const tick = () => {
      current.x += (target.x - current.x) * EASE;
      current.y += (target.y - current.y) * EASE;

      lens.style.transform = `translate3d(${current.x - radius}px, ${current.y - radius}px, 0)`;
      canvas.style.transform = `translate3d(${radius - current.x}px, ${radius - current.y}px, 0)`;
      glow.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;

      if (Math.abs(target.x - current.x) > 0.3 || Math.abs(target.y - current.y) > 0.3) {
        frameId = requestAnimationFrame(tick);
      } else {
        frameId = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      root.dataset.pointer = 'on';
      if (!frameId) frameId = requestAnimationFrame(tick);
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

    tick();
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return null;
}
