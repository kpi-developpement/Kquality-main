import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './DangerZoneCard.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

interface DangerZoneCardProps {
  title: string;
  description: React.ReactNode;
  children: React.ReactNode;
}

/** Zone sensible : bande rubis hachurée, texte d'avertissement et actions à droite. */
export default function DangerZoneCard({ title, description, children }: DangerZoneCardProps) {
  return (
    <section className={styles.dangerZoneCard}>
      <span className={styles.hazardStripe} aria-hidden="true" />
      <span className={styles.dangerSeal}>
        <LuxeIcon name="warning" size={20} />
      </span>
      <div className={styles.dangerText}>
        <h3 className={styles.dangerTitle}>{typeof title === 'string' ? <LivingText text={title} /> : title}</h3>
        <div className={styles.dangerDescription}>{description}</div>
      </div>
      <div className={styles.dangerActions}>{children}</div>
    </section>
  );
}
