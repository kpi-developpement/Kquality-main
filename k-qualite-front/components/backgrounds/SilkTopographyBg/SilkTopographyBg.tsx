import SilkTopographyLoader from './SilkTopographyLoader';
import styles from './SilkTopographyBg.module.css';

/**
 * Fond « soie topographique ivoire » : une image CSS statique s'affiche immédiatement,
 * puis le canvas WebGL interactif (chargé à la demande) la recouvre en fondu.
 */
export default function SilkTopographyBg() {
  return (
    <div className={styles.silkBackdrop} aria-hidden="true">
      <div className={styles.staticSilk} />
      <SilkTopographyLoader />
    </div>
  );
}
