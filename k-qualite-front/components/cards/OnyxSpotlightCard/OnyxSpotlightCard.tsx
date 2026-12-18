import RollingNumber from '@/components/animations/RollingNumber/RollingNumber';
import styles from './OnyxSpotlightCard.module.css';

interface OnyxSpotlightCardProps {
  label: string;
  value: string;
  caption?: string;
  icon?: React.ReactNode;
}

/** Carte vedette : onyx profond, liseré feuille d'or, chiffre en or brossé. */
export default function OnyxSpotlightCard({ label, value, caption, icon }: OnyxSpotlightCardProps) {
  return (
    <article className={styles.onyxSpotlightCard}>
      <span className={styles.foilSheen} aria-hidden="true" />
      <header className={styles.onyxHeader}>
        {icon && <span className={styles.onyxIcon}>{icon}</span>}
        <p className={styles.onyxLabel}>{label}</p>
      </header>
      <p className={styles.onyxValue}><RollingNumber value={value} /></p>
      {caption && <p className={styles.onyxCaption}>{caption}</p>}
    </article>
  );
}
