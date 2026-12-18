import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import StickyFilterDock from '@/components/animations/StickyFilterDock/StickyFilterDock';
import styles from './FilterCluster.module.css';

/**
 * Groupe de filtres : capsule ivoire avec pictogramme, contrôles alignés.
 * Reste un composant serveur ; seul l'ancrage collant est un client minuscule.
 */
export default function FilterCluster({ children, label = 'Filtres' }: { children: React.ReactNode; label?: string }) {
  return (
    <StickyFilterDock>
      <div className={styles.filterCluster} role="group" aria-label={label}>
        <span className={styles.clusterLabel}>
          <LuxeIcon name="filter" size={14} />
          {label}
        </span>
        {children}
      </div>
    </StickyFilterDock>
  );
}
