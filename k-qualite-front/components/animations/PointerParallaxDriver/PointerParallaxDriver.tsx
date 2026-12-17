'use client';

import { useEffect } from 'react';
import styles from '@/components/backgrounds/LuxeAuroraBg/LuxeAuroraBg.module.css';

/**
 * Pilote minimal du fond : 1 écriture par frame maximum.
 * - variables --kq-px / --kq-py (-1..1) pour la parallaxe
 * - transform du halo qui suit la souris
 * - onde au clic
 */
export default function PointerParallaxDriver() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-luxe-bg]');
    const spotlight = root?.querySelector<HTMLElement>('[data-luxe-spotlight]');
    if (!root || !spotlight) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const current = { ...target };
    let frameId = 0;
    let lastParallax = '';

    const tick = () => {
      current.x += (target.x - current.x) * 0.16;
      current.y += (target.y - current.y) * 0.16;
      spotlight.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;

      const px = ((target.x / window.innerWidth) * 2 - 1).toFixed(3);
      const py = ((target.y / window.innerHeight) * 2 - 1).toFixed(3);
      const key = `${px}|${py}`;
      if (key !== lastParallax) {
        lastParallax = key;
        root.style.setProperty('--kq-px', px);
        root.style.setProperty('--kq-py', py);
      }

      if (Math.abs(target.x - current.x) > 0.3 || Math.abs(target.y - current.y) > 0.3) {
        frameId = requestAnimationFrame(tick);
      } else {
        frameId = 0; // la boucle s'arrête quand la souris ne bouge plus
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
      const ripple = document.createElement('span');
      ripple.className = styles.clickRipple;
      ripple.style.setProperty('--kq-ripple-at', `translate3d(${e.clientX}px, ${e.clientY}px, 0)`);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
      root.appendChild(ripple);
    };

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
