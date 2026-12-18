'use client';

import { useEffect, useRef } from 'react';
import styles from './FloatingTooltipHost.module.css';

/**
 * Infobulle verre unique pour toute l'application : tout élément portant `data-tip`
 * (et éventuellement `data-tip-title`) l'affiche au survol. Une seule écoute déléguée,
 * position appliquée en translate3d dans un rAF, aucun état React, aucun montage par ligne.
 */
export default function FloatingTooltipHost() {
  const tipRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const bodyRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const tip = tipRef.current;
    if (!tip) return;
    let current: HTMLElement | null = null;
    let x = 0;
    let y = 0;
    let frame = 0;

    const place = () => {
      frame = 0;
      const w = tip.offsetWidth;
      const h = tip.offsetHeight;
      const left = Math.min(Math.max(12, x + 16), window.innerWidth - w - 12);
      const top = y + h + 28 > window.innerHeight ? y - h - 14 : y + 20;
      tip.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };

    const onOver = (e: PointerEvent) => {
      const host = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-tip]') ?? null;
      if (host === current) return;
      current = host;
      if (!host) {
        tip.dataset.visible = 'false';
        return;
      }
      const title = host.dataset.tipTitle ?? '';
      titleRef.current!.textContent = title;
      titleRef.current!.hidden = !title;
      bodyRef.current!.textContent = host.dataset.tip ?? '';
      x = e.clientX;
      y = e.clientY;
      place();
      tip.dataset.visible = 'true';
    };
    const onMove = (e: PointerEvent) => {
      if (!current) return;
      x = e.clientX;
      y = e.clientY;
      schedule();
    };
    const hide = () => {
      current = null;
      tip.dataset.visible = 'false';
    };

    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('scroll', hide, { passive: true, capture: true });
    document.addEventListener('pointerdown', hide, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('scroll', hide, { capture: true });
      document.removeEventListener('pointerdown', hide);
    };
  }, []);

  return (
    <div ref={tipRef} className={styles.floatingTooltip} role="tooltip" data-visible="false">
      <span ref={titleRef} className={styles.tipTitle} />
      <span ref={bodyRef} className={styles.tipBody} />
    </div>
  );
}
