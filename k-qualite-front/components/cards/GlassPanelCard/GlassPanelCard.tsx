import styles from './GlassPanelCard.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

interface GlassPanelCardProps {
  eyebrow?: string;
  title?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  flush?: boolean;
}

/** Panneau de verre : conteneur de section (graphiques, tableaux, listes). */
export default function GlassPanelCard({ eyebrow, title, icon, actions, children, flush = false }: GlassPanelCardProps) {
  return (
    <section className={styles.glassPanelCard}>
      {(title || eyebrow || actions) && (
        <header className={styles.panelHeader}>
          <div className={styles.panelTitles}>
            {icon && <span className={styles.panelIcon}>{icon}</span>}
            <div>
              {eyebrow && <p className={styles.panelEyebrow}>{eyebrow}</p>}
              {title && <h3 className={styles.panelTitle}>{typeof title === 'string' ? <LivingText text={title} /> : title}</h3>}
            </div>
          </div>
          {actions && <div className={styles.panelActions}>{actions}</div>}
        </header>
      )}
      <div className={flush ? styles.panelBodyFlush : styles.panelBody}>{children}</div>
    </section>
  );
}
