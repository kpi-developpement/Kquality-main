import styles from './MeshGlowBg.module.css';

/**
 * Fond "aurora" 100% CSS (Server Component, 0 KB JS).
 * Sert aussi de fallback instantané pendant que le canvas interactif se charge.
 */
export default function MeshGlowBg() {
  return (
    <div className={styles.meshGlowBg} aria-hidden="true">
      <span className={`${styles.glowOrb} ${styles.orbBlue}`} />
      <span className={`${styles.glowOrb} ${styles.orbViolet}`} />
      <span className={`${styles.glowOrb} ${styles.orbCyan}`} />
      <span className={`${styles.glowOrb} ${styles.orbPink}`} />
      <span className={styles.morphRing} />
      <span className={styles.gridVeil} />
      <span className={styles.grainVeil} />
    </div>
  );
}
