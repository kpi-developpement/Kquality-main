import type { CqIndicatorScore } from '@/types/contratQuality';
import { formatIndicatorValue, formatTarget } from '@/lib/contratQuality';
import styles from './ObjectiveTrack.module.css';

/**
 * Rail d'objectif : borne « malus » à gauche, borne « bonus max » à droite,
 * un curseur gravé indique où se situe le résultat (déplacé en transform).
 */
export default function ObjectiveTrack({ indicator }: { indicator: CqIndicatorScore }) {
  const { target, unit, higherIsBetter, status } = indicator;
  const noData = status === 'NO_DATA';
  const progress = Math.min(1, Math.max(0, indicator.progress));
  const lowEnd = formatTarget(target.pointMin, unit);
  const highEnd = formatTarget(target.pointMax, unit);
  const tone = noData ? styles.idle : progress >= 0.999 ? styles.full : progress <= 0.001 ? styles.empty : styles.partial;

  return (
    <div
      className={`${styles.objectiveTrack} ${tone}`}
      style={{ ['--progress' as string]: noData ? 0 : progress }}
      aria-label={`Objectif de ${lowEnd} à ${highEnd}, résultat ${formatIndicatorValue(indicator)}`}
    >
      <div className={styles.trackRail}>
        <span className={styles.trackFill} />
        {!noData && (
          <span className={styles.trackCursor}>
            <span className={styles.cursorGem} />
          </span>
        )}
      </div>
      <div className={styles.trackScale}>
        <span>{lowEnd}</span>
        <span className={styles.trackDirection}>{higherIsBetter ? '↗ plus haut = mieux' : '↘ plus bas = mieux'}</span>
        <span>{highEnd}</span>
      </div>
    </div>
  );
}
