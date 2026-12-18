import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import RollingNumber from '@/components/animations/RollingNumber/RollingNumber';
import styles from './PulseStatTile.module.css';

interface PulseStatTileProps {
  icon: LuxeIconName;
  label: string;
  value: string;
  hint: string;
  tone: 'gold' | 'sapphire' | 'emerald' | 'ruby';
  /** Remplissage de la jauge (0..1), facultatif. */
  gauge?: number;
}

/** Tuile « pouls » : chiffre en compteur mécanique, pictogramme qui pulse, jauge fine. */
export default function PulseStatTile({ icon, label, value, hint, tone, gauge }: PulseStatTileProps) {
  return (
    <article className={`${styles.pulseStatTile} ${styles[tone]}`}>
      <span className={styles.pulseIcon}>
        <span className={styles.pulseRipple} aria-hidden="true" />
        <LuxeIcon name={icon} size={18} />
      </span>
      <div className={styles.pulseBody}>
        <p className={styles.pulseLabel}>{label}</p>
        <p className={styles.pulseValue}>
          <RollingNumber value={value} />
        </p>
        <p className={styles.pulseHint}>{hint}</p>
      </div>
      {gauge !== undefined && (
        <span className={styles.pulseGauge} aria-hidden="true">
          <span className={styles.pulseGaugeFill} style={{ transform: `scaleX(${Math.max(0, Math.min(1, gauge))})` }} />
        </span>
      )}
    </article>
  );
}
