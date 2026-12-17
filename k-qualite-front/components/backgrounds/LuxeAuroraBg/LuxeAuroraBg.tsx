import PointerParallaxDriver from '@/components/animations/PointerParallaxDriver/PointerParallaxDriver';
import styles from './LuxeAuroraBg.module.css';

/**
 * Fond global blanc & bleu (Server Component).
 * Tout est animé en transform/opacity (GPU) ; seul PointerParallaxDriver
 * (client, ~1 KB) écrit la position de la souris dans deux variables CSS.
 */
export default function LuxeAuroraBg() {
  return (
    <div className={styles.luxeAuroraBg} data-luxe-bg aria-hidden="true">
      <div className={`${styles.parallaxLayer} ${styles.depthFar}`}>
        <span className={`${styles.auroraOrb} ${styles.orbNavy}`} />
        <span className={`${styles.auroraOrb} ${styles.orbSky}`} />
      </div>
      <div className={`${styles.parallaxLayer} ${styles.depthNear}`}>
        <span className={`${styles.auroraOrb} ${styles.orbRoyal}`} />
        <span className={`${styles.auroraOrb} ${styles.orbIce}`} />
      </div>

      <span className={`${styles.lightBeam} ${styles.beamA}`} />
      <span className={`${styles.lightBeam} ${styles.beamB}`} />

      <span className={styles.dotGrid} />
      <span className={styles.cursorSpotlight} data-luxe-spotlight />
      <span className={styles.grainVeil} />

      <PointerParallaxDriver />
    </div>
  );
}
