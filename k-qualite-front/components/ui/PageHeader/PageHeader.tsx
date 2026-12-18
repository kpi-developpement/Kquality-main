import EditorialReveal from '@/components/animations/EditorialReveal/EditorialReveal';
import styles from './PageHeader.module.css';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: React.ReactNode; // actions / filtres
}

/**
 * En-tête de page animé (CSS pur) : surtitre et titre révélés mot à mot derrière un masque,
 * filet doré qui se trace, reflet qui balaie le titre, sous-titre en fondu.
 */
export default function PageHeader({ eyebrow, title, subtitle, children }: PageHeaderProps) {
  return (
    <header className={styles.pageHeader}>
      <div className={styles.headerTitles}>
        {eyebrow && (
          <p className={styles.headerEyebrow}>
            <span className={styles.eyebrowRule} aria-hidden="true" />
            <EditorialReveal text={eyebrow} delay={60} stagger={60} />
          </p>
        )}
        <h1 className={styles.headerTitle}>
          <EditorialReveal text={title} delay={180} />
          <span className={styles.titleGlint} aria-hidden="true" />
        </h1>
        <span className={styles.titleUnderline} aria-hidden="true" />
        {subtitle && <p className={styles.headerSubtitle}>{subtitle}</p>}
      </div>
      {children && <div className={styles.headerActions}>{children}</div>}
    </header>
  );
}
