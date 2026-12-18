import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './FactSheetCard.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

export interface FactSheetItem {
  label: string;
  value: React.ReactNode;
  emphasis?: 'gold' | 'ruby' | 'emerald';
}

interface FactSheetCardProps {
  title: string;
  icon?: LuxeIconName;
  items: FactSheetItem[];
}

/** Fiche signalétique : liste de définitions (libellé / valeur) séparées par des filets pointillés. */
export default function FactSheetCard({ title, icon = 'file', items }: FactSheetCardProps) {
  return (
    <article className={styles.factSheetCard}>
      <header className={styles.factHeader}>
        <span className={styles.factGlyph}>
          <LuxeIcon name={icon} size={18} />
        </span>
        <h3 className={styles.factTitle}>{typeof title === 'string' ? <LivingText text={title} /> : title}</h3>
      </header>
      <dl className={styles.factList}>
        {items.map((item) => (
          <div key={item.label} className={styles.factRow}>
            <dt className={styles.factLabel}>{item.label}</dt>
            <dd className={`${styles.factValue} ${item.emphasis ? styles[item.emphasis] : ''}`}>{item.value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
