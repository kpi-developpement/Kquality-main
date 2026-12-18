import RollingNumber from '@/components/animations/RollingNumber/RollingNumber';
import type { CardTone } from '@/components/cards/cardTones';
import styles from './KpiStatCard.module.css';

interface KpiStatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone?: CardTone;
  chip?: string;
  footnote?: string;
}

/** Carte KPI : médaillon d'icône, libellé, grand chiffre serif, barre d'accent. */
export default function KpiStatCard({ label, value, icon, tone = 'gold', chip, footnote }: KpiStatCardProps) {
  return (
    <article className={`${styles.kpiStatCard} ${styles[tone]}`}>
      <span className={styles.cornerOrnament} aria-hidden="true" />
      <header className={styles.cardTop}>
        <span className={styles.iconMedallion}>{icon}</span>
        {chip && <span className={styles.trendChip}>{chip}</span>}
      </header>
      <p className={styles.kpiLabel}>{label}</p>
      <p className={styles.kpiValue}><RollingNumber value={value} /></p>
      {footnote && <p className={styles.kpiFootnote}>{footnote}</p>}
      <span className={styles.accentBar} aria-hidden="true" />
    </article>
  );
}
