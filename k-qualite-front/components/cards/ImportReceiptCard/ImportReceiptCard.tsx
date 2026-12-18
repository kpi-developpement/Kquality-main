import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './ImportReceiptCard.module.css';
import LivingText from '@/components/animations/LivingText/LivingText';

export interface ImportReceiptLine {
  label: string;
  value: string;
  tone?: 'emerald' | 'ruby' | 'ink';
}

interface ImportReceiptCardProps {
  title: string;
  subtitle?: string;
  lines: ImportReceiptLine[];
  onDismiss?: () => void;
}

/** Reçu d'import : ticket ivoire à bord dentelé, lignes chiffrées. */
export default function ImportReceiptCard({ title, subtitle, lines, onDismiss }: ImportReceiptCardProps) {
  return (
    <article className={styles.importReceiptCard}>
      <header className={styles.receiptHeader}>
        <span className={styles.receiptSeal}>
          <LuxeIcon name="checkCircle" size={20} />
        </span>
        <div>
          <p className={styles.receiptEyebrow}>Extraction terminée</p>
          <h3 className={styles.receiptTitle}>{typeof title === 'string' ? <LivingText text={title} /> : title}</h3>
          {subtitle && <p className={styles.receiptSubtitle}>{subtitle}</p>}
        </div>
        {onDismiss && (
          <button type="button" data-no-morph className={styles.receiptClose} onClick={onDismiss} aria-label="Fermer le reçu">
            <LuxeIcon name="close" size={14} />
          </button>
        )}
      </header>
      <ul className={styles.receiptLines}>
        {lines.map((line) => (
          <li key={line.label} className={styles.receiptLine}>
            <span>{line.label}</span>
            <span className={styles.receiptLeader} aria-hidden="true" />
            <strong className={line.tone ? styles[line.tone] : ''}>{line.value}</strong>
          </li>
        ))}
      </ul>
    </article>
  );
}
