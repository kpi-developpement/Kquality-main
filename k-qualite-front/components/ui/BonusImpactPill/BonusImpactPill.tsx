import type { CqIndicatorStatus } from '@/types/contratQuality';
import { formatSignedPct, STATUS_LABEL } from '@/lib/contratQuality';
import styles from './BonusImpactPill.module.css';

/** Impact d'un indicateur sur la rémunération : bonus (or), malus (rubis), neutre ou sans volume. */
export default function BonusImpactPill({ status, pct }: { status: CqIndicatorStatus; pct: number }) {
  const cls = status === 'BONUS' ? styles.bonus : status === 'MALUS' ? styles.malus : status === 'NO_DATA' ? styles.noData : styles.neutral;
  return (
    <span className={`${styles.bonusImpactPill} ${cls}`} data-no-morph>
      <span className={styles.impactGlyph} aria-hidden="true">
        {status === 'BONUS' ? '▲' : status === 'MALUS' ? '▼' : status === 'NO_DATA' ? '∅' : '◆'}
      </span>
      <span className={styles.impactValue}>{status === 'NO_DATA' ? STATUS_LABEL.NO_DATA : formatSignedPct(pct)}</span>
    </span>
  );
}
