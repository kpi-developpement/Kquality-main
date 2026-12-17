import WordReveal from '@/components/animations/WordReveal/WordReveal';
import styles from './PageHeader.module.css';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: React.ReactNode; // actions / filtres
}

/**
 * En-tête de page animé (CSS pur) : surtitre lettre à lettre, titre mot à mot,
 * filet doré qui se trace, reflet qui balaie le titre, sous-titre en fondu.
 */
export default function PageHeader({ eyebrow, title, subtitle, children }: PageHeaderProps) {
  return (
    <header className={styles.pageHeader}>
      <div className={styles.headerTitles}>
        {eyebrow && (
          <p className={styles.headerEyebrow} aria-label={eyebrow}>
            <span className={styles.eyebrowRule} aria-hidden="true" />
            <span aria-hidden="true">
              {Array.from(eyebrow).map((char, index) => (
                <span key={index} className={styles.eyebrowChar} style={{ '--char-i': index } as React.CSSProperties}>
                  {char === ' ' ? '\u00a0' : char}
                </span>
              ))}
            </span>
          </p>
        )}
        <h1 className={styles.headerTitle}>
          <WordReveal text={title} delay={180} />
          <span className={styles.titleGlint} aria-hidden="true" />
        </h1>
        <span className={styles.titleUnderline} aria-hidden="true" />
        {subtitle && <p className={styles.headerSubtitle}>{subtitle}</p>}
      </div>
      {children && <div className={styles.headerActions}>{children}</div>}
    </header>
  );
}
