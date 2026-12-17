'use client';

import { useEffect, useRef } from 'react';
import styles from './MorphCursorReticle.module.css';

const LOCK_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'input:not([type="hidden"]):not(:disabled)',
  'select',
  'textarea',
  'label[for]',
  '[role="button"]',
  '[tabindex]:not([tabindex="-1"])',
  'tbody tr',
  // classes CSS Modules qui finissent par "Card" (kpiCard, blogCard...) ou valent "card"
  '[class$="Card"]',
  '[class*="Card "]',
  '[class$="__card"]',
  '[class*="__card "]',
].join(',');

const LOCK_PADDING = 6;
const IDLE_RADIUS = 13;
const EASE = 0.22;

type Point = { x: number; y: number };

/**
 * Réticule de visée qui suit la souris.
 * Au survol d'un élément interactif, ses 4 coins "se verrouillent" sur la forme
 * exacte de l'élément (bouton, input, ligne de tableau, carte...) : le curseur change de forme.
 * Uniquement transform + opacity, piloté par requestAnimationFrame.
 */
export default function MorphCursorReticle() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const cornerRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    const dot = dotRef.current;
    if (!root || !dot) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduceMotion) return;

    const mouse: Point = { x: -100, y: -100 };
    const dotPos: Point = { x: -100, y: -100 };
    const corners: Point[] = [0, 1, 2, 3].map(() => ({ x: -100, y: -100 }));
    let lockedEl: Element | null = null;
    let pressed = false;
    let visible = false;
    let angle = 0;
    let frameId = 0;

    const setVisible = (value: boolean) => {
      if (visible === value) return;
      visible = value;
      root.dataset.visible = value ? 'true' : 'false';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      setVisible(true);
    };

    const onPointerOver = (e: PointerEvent) => {
      const target = e.target as Element | null;
      const next = target?.closest?.(LOCK_SELECTOR) ?? null;
      if (next !== lockedEl) {
        lockedEl = next;
        root.dataset.locked = next ? 'true' : 'false';
      }
    };

    const onPointerDown = () => {
      pressed = true;
      root.dataset.pressed = 'true';
    };

    const onPointerUp = () => {
      pressed = false;
      root.dataset.pressed = 'false';
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      angle += 0.025;
      dotPos.x += (mouse.x - dotPos.x) * 0.5;
      dotPos.y += (mouse.y - dotPos.y) * 0.5;
      dot.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0) scale(${pressed ? 0.5 : 1})`;

      let targets: Point[];
      let rotation = 0;

      if (lockedEl && lockedEl.isConnected) {
        const r = lockedEl.getBoundingClientRect();
        const pad = pressed ? 1 : LOCK_PADDING;
        targets = [
          { x: r.left - pad, y: r.top - pad },
          { x: r.right + pad, y: r.top - pad },
          { x: r.right + pad, y: r.bottom + pad },
          { x: r.left - pad, y: r.bottom + pad },
        ];
      } else {
        const radius = pressed ? IDLE_RADIUS * 0.55 : IDLE_RADIUS;
        rotation = angle;
        // ordre : haut-gauche, haut-droite, bas-droite, bas-gauche (qui tournent autour du curseur)
        targets = [-3, -1, 1, 3].map((k) => {
          const a = angle + (k * Math.PI) / 4;
          return { x: mouse.x + Math.cos(a) * radius * 1.41, y: mouse.y + Math.sin(a) * radius * 1.41 };
        });
      }

      for (let i = 0; i < 4; i++) {
        const c = corners[i];
        c.x += (targets[i].x - c.x) * EASE;
        c.y += (targets[i].y - c.y) * EASE;
        const el = cornerRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${c.x}px, ${c.y}px, 0) rotate(${rotation + (i * Math.PI) / 2}rad)`;
        }
      }

      frameId = requestAnimationFrame(tick);
    };

    root.dataset.enabled = 'true';
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerover', onPointerOver);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.reticleRoot} aria-hidden="true" data-visible="false" data-locked="false">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          ref={(el) => {
            cornerRefs.current[i] = el;
          }}
          className={styles.reticleCorner}
        />
      ))}
      <span ref={dotRef} className={styles.reticleDot} />
    </div>
  );
}
