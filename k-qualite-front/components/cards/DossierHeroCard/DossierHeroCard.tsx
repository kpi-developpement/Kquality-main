import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import StatusPill from '@/components/ui/StatusPill/StatusPill';
import styles from './DossierHeroCard.module.css';

interface DossierHeroCardProps {
  eyebrow: string;
  reference: string;
  category: string;
  rule: string;
  status: string;
  impact: string;
  impactCaption?: string;
}

/** En-tête de dossier : référence monumentale à gauche, médaillon d'impact onyx à droite. */
export default function DossierHeroCard({ eyebrow, reference, category, rule, status, impact, impactCaption }: DossierHeroCardProps) {
  return (
    <article className={styles.dossierHeroCard}>
      <div className={styles.dossierIdentity}>
        <p className={styles.dossierEyebrow}>{eyebrow}</p>
        <h1 className={styles.dossierReference}>{reference}</h1>
        <div className={styles.dossierTags}>
          <span className={styles.categoryTag}>
            <LuxeIcon name="folder" size={14} /> {category}
          </span>
          <StatusPill status={status} />
        </div>
        <p className={styles.dossierRule}>{rule}</p>
      </div>
      <div className={styles.impactMedallion}>
        <span className={styles.medallionLabel}>Impact estimé</span>
        <span className={styles.medallionValue}>{impact}</span>
        {impactCaption && <span className={styles.medallionCaption}>{impactCaption}</span>}
      </div>
    </article>
  );
}
