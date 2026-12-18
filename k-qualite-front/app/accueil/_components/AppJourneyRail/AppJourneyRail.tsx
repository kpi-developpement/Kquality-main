import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import { APP_JOURNEY } from '@/lib/appAtlas';
import styles from './AppJourneyRail.module.css';

/**
 * Rail « mouvement horloger » qui résume le parcours de la donnée dans K-Qualité.
 * Un fil d'or se trace puis une perle le parcourt en boucle (transform uniquement).
 */
export default function AppJourneyRail() {
  return (
    <section className={styles.appJourneyRail} aria-label="Parcours de la donnée dans K-Qualité">
      <header className={styles.railHeader}>
        <p className={styles.railEyebrow}>Le mouvement</p>
        <h2 className={styles.railTitle}>Comment la qualité circule dans l’application</h2>
      </header>

      <ol className={styles.railSteps} style={{ '--step-count': APP_JOURNEY.length } as React.CSSProperties}>
        <span className={styles.railThread} aria-hidden="true" />
        <span className={styles.railBead} aria-hidden="true" />
        {APP_JOURNEY.map((step, i) => (
          <li key={step.title} className={styles.railStep} style={{ '--step-i': i } as React.CSSProperties}>
            <span className={styles.stepJewel}>
              <LuxeIcon name={step.icon} size={18} />
            </span>
            <span className={styles.stepIndex}>{String(i + 1).padStart(2, '0')}</span>
            <span className={styles.stepTitle}>{step.title}</span>
            <span className={styles.stepText}>{step.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
