import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './PulseMarquee.module.css';

/**
 * Bandeau « téléscripteur » qui défile en continu (translateX, CSS pur) avec les faits
 * du moment. La liste est doublée pour une boucle sans couture ; pause au survol.
 */
export default function PulseMarquee({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  const loop = [...items, ...items];
  return (
    <div className={styles.pulseMarquee} aria-label={items.join(' · ')} role="marquee">
      <span className={styles.marqueeBadge}>
        <span className={styles.liveDot} aria-hidden="true" />
        En direct
      </span>
      <div className={styles.marqueeWindow} aria-hidden="true">
        <div className={styles.marqueeTrack} style={{ '--marquee-duration': `${Math.max(24, items.length * 7)}s` } as React.CSSProperties}>
          {loop.map((item, i) => (
            <span key={i} className={styles.marqueeItem}>
              <LuxeIcon name="diamond" size={10} />
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
