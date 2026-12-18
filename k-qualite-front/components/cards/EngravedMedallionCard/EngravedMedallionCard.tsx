import RollingNumber from '@/components/animations/RollingNumber/RollingNumber';
import type { StatCardProps } from '@/components/cards/statCardProps';
import styles from './EngravedMedallionCard.module.css';

/** Carte « médaille » : grand médaillon à lunette gravée, chiffre à droite, rosace en filigrane. */
export default function EngravedMedallionCard({ label, value, icon, tone = 'gold', chip, footnote }: StatCardProps) {
  return (
    <article className={`${styles.engravedMedallionCard} ${styles[tone]}`}>
      <span className={styles.filigreeRings} aria-hidden="true" />
      <div className={styles.medallionDial}>
        <span className={styles.medallionBezel} aria-hidden="true" />
        <span className={styles.medallionCore}>{icon}</span>
      </div>
      <div className={styles.medallionText}>
        <p className={styles.medallionLabel}>{label}</p>
        <p className={styles.medallionValue}><RollingNumber value={value} /></p>
        {footnote && <p className={styles.medallionNote}>{footnote}</p>}
      </div>
      {chip && <span className={styles.medallionChip}>{chip}</span>}
    </article>
  );
}
