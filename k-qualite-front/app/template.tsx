import styles from './PageTransition.module.css';

/**
 * Transition de page : Next remonte ce gabarit à chaque navigation, la page entre en fondu
 * (220 ms) avec une infime mise en profondeur. Le layout (barre latérale, fond) ne bouge pas.
 */
export default function PageTemplate({ children }: { children: React.ReactNode }) {
  return <div className={styles.pageTransition}>{children}</div>;
}
