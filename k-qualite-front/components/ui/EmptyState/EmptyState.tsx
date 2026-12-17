import LuxeIcon, { type LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  icon?: LuxeIconName;
  title: string;
  hint?: string;
  action?: React.ReactNode;
  compact?: boolean;
}

/** État vide : sceau doré, titre serif, aide et action éventuelle. */
export default function EmptyState({ icon = 'sparkle', title, hint, action, compact = false }: EmptyStateProps) {
  return (
    <div className={`${styles.emptyState} ${compact ? styles.compact : ''}`}>
      <span className={styles.emptySeal}>
        <LuxeIcon name={icon} size={22} />
      </span>
      <p className={styles.emptyTitle}>{title}</p>
      {hint && <p className={styles.emptyHint}>{hint}</p>}
      {action && <div className={styles.emptyAction}>{action}</div>}
    </div>
  );
}
