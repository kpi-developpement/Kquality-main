import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './LifecycleTimeline.module.css';

export interface LifecycleStep {
  key: string;
  tone: 'gold' | 'amber' | 'emerald' | 'ruby';
  icon: LuxeIconName;
  date?: string;
  title: string;
  body?: React.ReactNode;
}

/** Frise chronologique verticale : jalons scellés et fil d'or. */
export default function LifecycleTimeline({ steps }: { steps: LifecycleStep[] }) {
  return (
    <ol className={styles.lifecycleTimeline}>
      {steps.map((step, index) => (
        <li key={step.key} className={`${styles.timelineStep} ${styles[step.tone]}`} style={{ animationDelay: `${index * 0.12}s` }}>
          <span className={styles.stepSeal}>
            <LuxeIcon name={step.icon} size={16} strokeWidth={2.2} />
          </span>
          <div className={styles.stepCard}>
            {step.date && <p className={styles.stepDate}>{step.date}</p>}
            <p className={styles.stepTitle}>{step.title}</p>
            {step.body && <div className={styles.stepBody}>{step.body}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
