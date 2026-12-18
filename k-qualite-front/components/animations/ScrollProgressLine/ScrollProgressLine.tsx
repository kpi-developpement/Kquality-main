'use client';

import { useEffect, useRef } from 'react';
import { addFrameTick } from '@/lib/motion/frameLoop';
import { ambient } from '@/lib/motion/ambientInput';
import styles from './ScrollProgressLine.module.css';

/** Fil d'or de 2 px en haut de l'écran : scaleX = progression du défilement (GPU uniquement). */
export default function ScrollProgressLine() {
  const lineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let last = -1;
    return addFrameTick(() => {
      const value = Math.round(ambient.scroll * 1000) / 1000;
      if (value === last || !lineRef.current) return;
      last = value;
      lineRef.current.style.transform = `scaleX(${value})`;
    });
  }, []);

  return <span ref={lineRef} className={styles.scrollProgressLine} aria-hidden="true" />;
}
