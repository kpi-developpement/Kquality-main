'use client';

import { useEffect, useRef } from 'react';
import styles from './LiveDialClock.module.css';

const MARKERS = Array.from({ length: 12 }, (_, i) => i);

/**
 * Montre guillochée vivante : l'heure réelle est lue une seule fois au montage,
 * ensuite les aiguilles tournent en CSS pur (rotation infinie, GPU), sans aucun rendu React.
 */
export default function LiveDialClock() {
  const dialRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dial = dialRef.current;
    if (!dial) return;
    const now = new Date();
    const s = now.getSeconds() + now.getMilliseconds() / 1000;
    const m = now.getMinutes() + s / 60;
    const h = (now.getHours() % 12) + m / 60;
    dial.style.setProperty('--second-start', `${s * 6}deg`);
    dial.style.setProperty('--minute-start', `${m * 6}deg`);
    dial.style.setProperty('--hour-start', `${h * 30}deg`);
    dial.dataset.running = 'true';
  }, []);

  return (
    <div ref={dialRef} className={styles.liveDialClock} aria-hidden="true">
      <span className={styles.dialBezel} />
      <span className={styles.dialFace} />
      <span className={styles.dialGuilloche} />
      {MARKERS.map((i) => (
        <span key={i} className={`${styles.hourMarker} ${i % 3 === 0 ? styles.majorMarker : ''}`} style={{ '--marker-i': i } as React.CSSProperties} />
      ))}
      <span className={styles.brandMark}>K-QUALITÉ</span>
      <span className={`${styles.clockHand} ${styles.hourHand}`} />
      <span className={`${styles.clockHand} ${styles.minuteHand}`} />
      <span className={`${styles.clockHand} ${styles.secondHand}`} />
      <span className={styles.handCap} />
    </div>
  );
}
