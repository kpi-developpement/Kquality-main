'use client';

import { useRef } from 'react';
import styles from './SpotlightCard.module.css';

interface SpotlightCardProps {
  children: React.ReactNode;
  delayIndex?: number;
  /** Inclinaison maximale en degrés (plafonnée à 6). */
  maxTilt?: number;
}

const TILT_CEILING = 6;

/**
 * Enveloppe client minuscule « carte de métal » : reflet de feuille champagne et
 * liseré lumineux qui suivent le curseur (variables --mx / --my), inclinaison 3D
 * douce et parallaxe interne. Aucune mise à jour d'état React : une écriture de
 * variables CSS par frame. L'inclinaison est coupée en mode basse performance
 * ou sur écran tactile. Les enfants (cartes) restent des Server Components.
 */
export default function SpotlightCard({ children, delayIndex = 0, maxTilt = TILT_CEILING }: SpotlightCardProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const tilt = Math.min(maxTilt, TILT_CEILING);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const { clientX, clientY } = e;
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const stage = stageRef.current;
      const surface = surfaceRef.current;
      if (!stage || !surface) return;
      const rect = stage.getBoundingClientRect();
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      surface.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      surface.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      if (document.documentElement.dataset.perf === 'high') {
        const cx = px - 0.5;
        const cy = py - 0.5;
        surface.style.setProperty('--px', cx.toFixed(3));
        surface.style.setProperty('--py', cy.toFixed(3));
        surface.style.transform = `perspective(1000px) translate3d(0, -6px, 0) rotateX(${(-cy * tilt * 2).toFixed(2)}deg) rotateY(${(cx * tilt * 2).toFixed(2)}deg)`;
      }
    });
  };

  const handleLeave = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    const surface = surfaceRef.current;
    if (!surface) return;
    surface.style.transform = '';
    surface.style.setProperty('--px', '0');
    surface.style.setProperty('--py', '0');
  };

  return (
    <div
      ref={stageRef}
      className={styles.spotlightStage}
      style={{ animationDelay: `${delayIndex * 0.045}s` }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <span className={styles.liftShadow} aria-hidden="true" />
      <div ref={surfaceRef} className={styles.spotlightSurface}>
        {children}
        <span className={styles.foilSheen} aria-hidden="true" />
        <span className={styles.foilEdge} aria-hidden="true" />
      </div>
    </div>
  );
}
