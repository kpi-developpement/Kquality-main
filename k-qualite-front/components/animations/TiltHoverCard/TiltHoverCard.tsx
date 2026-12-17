'use client';

import { useRef } from 'react';
import styles from './TiltHoverCard.module.css';

interface TiltHoverCardProps {
  children: React.ReactNode;
  delayIndex?: number;
  maxTilt?: number;
}

/**
 * Enveloppe client minuscule : inclinaison 3D + reflet doré qui suit la souris.
 * Les enfants (cartes) restent des Server Components.
 * Uniquement transform/opacity, une écriture par frame.
 */
export default function TiltHoverCard({ children, delayIndex = 0, maxTilt = 5 }: TiltHoverCardProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const stage = stageRef.current;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      if (!stage || !tiltRef.current || !glareRef.current) return;
      const rect = stage.getBoundingClientRect();
      const px = (clientX - rect.left) / rect.width - 0.5;
      const py = (clientY - rect.top) / rect.height - 0.5;
      tiltRef.current.style.transform = `perspective(1100px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg)`;
      glareRef.current.style.transform = `translate3d(${(px * 100).toFixed(1)}%, ${(py * 100).toFixed(1)}%, 0)`;
    });
  };

  const handleLeave = () => {
    cancelAnimationFrame(frame.current);
    if (tiltRef.current) tiltRef.current.style.transform = '';
    if (glareRef.current) glareRef.current.style.transform = '';
  };

  return (
    <div
      ref={stageRef}
      className={styles.tiltStage}
      style={{ animationDelay: `${delayIndex * 0.07}s` }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div ref={tiltRef} className={styles.tiltSurface}>
        {children}
        <span className={styles.glareClip} aria-hidden="true">
          <span ref={glareRef} className={styles.glareSpot} />
        </span>
      </div>
    </div>
  );
}
