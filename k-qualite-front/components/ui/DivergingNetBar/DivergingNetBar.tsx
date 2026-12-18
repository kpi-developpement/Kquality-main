import { formatSignedPct, netTone } from '@/lib/contratQuality';
import styles from './DivergingNetBar.module.css';

/** Barre divergente : le malus part vers la gauche, le bonus vers la droite, depuis un axe central doré. */
export default function DivergingNetBar({ value, scale }: { value: number; scale: number }) {
  const ratio = scale > 0 ? Math.min(1, Math.abs(value) / scale) : 0;
  const tone = netTone(value);
  return (
    <div className={`${styles.divergingNetBar} ${styles[tone]}`}>
      <div className={styles.barTrack}>
        <span className={styles.barAxis} />
        <span className={styles.barFill} style={{ ['--ratio' as string]: ratio }} />
      </div>
      <span className={styles.barValue}>{formatSignedPct(value)}</span>
    </div>
  );
}
