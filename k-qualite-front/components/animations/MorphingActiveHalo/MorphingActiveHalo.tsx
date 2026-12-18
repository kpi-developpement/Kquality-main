'use client';

import { m } from 'framer-motion';
import styles from './MorphingActiveHalo.module.css';

const HALO_GLIDE = { duration: 0.55, ease: [0.22, 1, 0.36, 1] } as const;

/**
 * Liseré d'or partagé qui glisse d'une carte active à la suivante (layoutId).
 * À placer dans un parent en position relative ; une seule instance visible par groupe.
 */
export default function MorphingActiveHalo({ group }: { group: string }) {
  return <m.span layoutId={`active-halo-${group}`} className={styles.morphingActiveHalo} transition={HALO_GLIDE} aria-hidden="true" />;
}
