import styles from './LuxeSurfaceCard.module.css';

/** Surface ivoire générique (contenu libre) avec filet doré en tête. */
export default function LuxeSurfaceCard({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.luxeSurfaceCard}>
      <span className={styles.topFilet} aria-hidden="true" />
      {children}
    </div>
  );
}
