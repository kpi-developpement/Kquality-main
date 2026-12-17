import styles from './PageEnterStage.module.css';

/**
 * Transition d'entrée de page (Server Component, CSS pur).
 * Utilisé par app/template.tsx qui se remonte à chaque navigation.
 */
export default function PageEnterStage({ children }: { children: React.ReactNode }) {
  return <div className={styles.pageEnterStage}>{children}</div>;
}
