import styles from './PageFrame.module.css';

interface PageFrameProps {
  children: React.ReactNode;
  width?: 'wide' | 'reading' | 'narrow';
}

/** Cadre de page commun : marges, largeur maximale, fond transparent (scène 3D visible). */
export default function PageFrame({ children, width = 'wide' }: PageFrameProps) {
  return (
    <div className={styles.pageFrame}>
      <div className={`${styles.frameContainer} ${styles[width]}`} data-page-frame="">{children}</div>
    </div>
  );
}
