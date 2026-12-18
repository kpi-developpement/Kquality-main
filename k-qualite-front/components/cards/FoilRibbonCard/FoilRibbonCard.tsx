import RollingNumber from '@/components/animations/RollingNumber/RollingNumber';
import type { StatCardProps } from '@/components/cards/statCardProps';
import styles from './FoilRibbonCard.module.css';

/** Carte « ruban » : bande de feuille d'or à gauche qui s'étale en lavis au survol. */
export default function FoilRibbonCard({ label, value, icon, tone = 'gold', chip, footnote }: StatCardProps) {
  return (
    <article className={`${styles.foilRibbonCard} ${styles[tone]}`}>
      <span className={styles.ribbonWash} aria-hidden="true" />
      <span className={styles.foilRibbon} aria-hidden="true" />
      <header className={styles.ribbonHeader}>
        <p className={styles.ribbonLabel}>{label}</p>
        <span className={styles.ribbonGlyph}>{icon}</span>
      </header>
      <p className={styles.ribbonValue}><RollingNumber value={value} /></p>
      <footer className={styles.ribbonFooter}>
        {footnote && <span className={styles.ribbonNote}>{footnote}</span>}
        {chip && <span className={styles.ribbonChip}>{chip}</span>}
      </footer>
    </article>
  );
}
