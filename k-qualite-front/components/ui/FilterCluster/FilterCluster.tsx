import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './FilterCluster.module.css';

/** Groupe de filtres : capsule ivoire avec pictogramme, contrôles alignés. */
export default function FilterCluster({ children, label = 'Filtres' }: { children: React.ReactNode; label?: string }) {
  return (
    <div className={styles.filterCluster} role="group" aria-label={label}>
      <span className={styles.clusterLabel}>
        <LuxeIcon name="filter" size={14} />
        {label}
      </span>
      {children}
    </div>
  );
}
