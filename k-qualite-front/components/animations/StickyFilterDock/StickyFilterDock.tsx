'use client';

import { useEffect, useRef } from 'react';
import styles from './StickyFilterDock.module.css';

/**
 * Barre de filtres qui se « morphe » en capsule de verre ivoire collée en haut
 * quand l'en-tête de page sort du viewport. Aucun état React : un IntersectionObserver
 * pose `data-docked` et l'ancre garde la taille mesurée (zéro décalage de mise en page).
 * Ne s'active que pour une barre placée dans un <header>.
 */
export default function StickyFilterDock({ children }: { children: React.ReactNode }) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const anchor = anchorRef.current;
    const float = floatRef.current;
    if (!anchor || !float || !anchor.closest('header')) return;

    const scrollRoot = document.querySelector<HTMLElement>('.main-content');

    const dock = () => {
      const rect = anchor.getBoundingClientRect();
      anchor.style.width = `${rect.width}px`;
      anchor.style.height = `${rect.height}px`;
      float.style.right = `${Math.max(16, window.innerWidth - rect.right)}px`;
      float.setAttribute('data-docked', '');
    };

    const undock = () => {
      float.removeAttribute('data-docked');
      float.style.right = '';
      anchor.style.width = '';
      anchor.style.height = '';
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        const rootTop = entry.rootBounds?.top ?? 0;
        if (!entry.isIntersecting && entry.boundingClientRect.top < rootTop) dock();
        else undock();
      },
      { root: scrollRoot, threshold: 0 },
    );
    observer.observe(anchor);

    return () => {
      observer.disconnect();
      undock();
    };
  }, []);

  return (
    <div ref={anchorRef} className={styles.dockAnchor}>
      <div ref={floatRef} className={styles.dockFloat}>
        {children}
      </div>
    </div>
  );
}
