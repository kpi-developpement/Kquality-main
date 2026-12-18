import RollingNumber from '@/components/animations/RollingNumber/RollingNumber';
import type { StatCardProps } from '@/components/cards/statCardProps';
import styles from './PorcelainSapphireCard.module.css';

/** Carte « porcelaine saphir » : émail bleu pâle, filet d'or en tête, motif de carreaux, reflet au survol. */
export default function PorcelainSapphireCard({ label, value, icon, tone = 'ink', chip, footnote }: StatCardProps) {
  return (
    <article className={`${styles.porcelainSapphireCard} ${styles[tone]}`}>
      <span className={styles.porcelainPattern} aria-hidden="true" />
      <span className={styles.porcelainGlare} aria-hidden="true" />
      <header className={styles.porcelainHeader}>
        <span className={styles.porcelainIcon}>{icon}</span>
        {chip && <span className={styles.porcelainChip}>{chip}</span>}
      </header>
      <p className={styles.porcelainValue}><RollingNumber value={value} /></p>
      <p className={styles.porcelainLabel}>{label}</p>
      {footnote && <p className={styles.porcelainNote}>{footnote}</p>}
    </article>
  );
}
