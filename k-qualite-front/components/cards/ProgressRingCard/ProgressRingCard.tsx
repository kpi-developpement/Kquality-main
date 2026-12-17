import type { CardTone } from '@/components/cards/cardTones';
import styles from './ProgressRingCard.module.css';

interface ProgressRingCardProps {
  label: string;
  percent: number;
  caption?: string;
  tone?: CardTone;
}

const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Carte anneau : score en pourcentage dessiné sur un cercle gravé d'or. */
export default function ProgressRingCard({ label, percent, caption, tone = 'gold' }: ProgressRingCardProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = CIRCUMFERENCE * (1 - clamped / 100);

  return (
    <article className={`${styles.progressRingCard} ${styles[tone]}`}>
      <svg className={styles.ringSvg} viewBox="0 0 120 120" role="img" aria-label={`${label} : ${clamped.toFixed(1)} %`}>
        <circle className={styles.ringTicks} cx="60" cy="60" r="56" />
        <circle className={styles.ringTrack} cx="60" cy="60" r={RADIUS} />
        <circle
          className={styles.ringValue}
          cx="60"
          cy="60"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          style={{ ['--ring-offset' as string]: offset, ['--ring-full' as string]: CIRCUMFERENCE }}
        />
      </svg>
      <div className={styles.ringText}>
        <p className={styles.ringPercent}>
          {clamped.toFixed(1)}
          <span>%</span>
        </p>
        <p className={styles.ringLabel}>{label}</p>
        {caption && <p className={styles.ringCaption}>{caption}</p>}
      </div>
    </article>
  );
}
