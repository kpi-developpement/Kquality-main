import EmptyState from '@/components/ui/EmptyState/EmptyState';
import type { LuxeIconName } from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './LuxeTable.module.css';

interface LuxeTableShellProps {
  loading?: boolean;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyHint?: string;
  emptyIcon?: LuxeIconName;
  toolbar?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  maxHeight?: number;
}

/** Écrin de tableau : barre d'outils, défilement avec en-tête collant, squelette et état vide. */
export default function LuxeTableShell({
  loading = false,
  isEmpty = false,
  emptyTitle = 'Aucune donnée',
  emptyHint,
  emptyIcon,
  toolbar,
  footer,
  children,
  maxHeight,
}: LuxeTableShellProps) {
  return (
    <section className={styles.tableShell}>
      {toolbar && <div className={styles.tableToolbar}>{toolbar}</div>}
      {loading ? (
        <div className={styles.tableSkeleton} aria-busy="true" aria-label="Chargement">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className={styles.skeletonLine} style={{ animationDelay: `${i * 0.08}s` }} />
          ))}
        </div>
      ) : isEmpty ? (
        <EmptyState icon={emptyIcon} title={emptyTitle} hint={emptyHint} />
      ) : (
        <div className={styles.tableScroller} style={maxHeight ? { maxHeight } : undefined} data-lenis-prevent={maxHeight ? true : undefined}>
          {children}
        </div>
      )}
      {!loading && footer}
    </section>
  );
}
