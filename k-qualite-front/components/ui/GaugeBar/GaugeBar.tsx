import styles from './GaugeBar.module.css';

type GaugeTone = 'emerald' | 'amber' | 'ruby' | 'gold';

/** Jauge horizontale : remplissage en scaleX (GPU), valeur à droite. */
export default function GaugeBar({ value, tone = 'gold' }: { value: number; tone?: GaugeTone }) {
  const ratio = Math.max(0, Math.min(100, value)) / 100;
  return (
    <div className={`${styles.gaugeBar} ${styles[tone]}`}>
      <span className={styles.gaugeTrack}>
        <span className={styles.gaugeFill} style={{ transform: `scaleX(${ratio})` }} />
      </span>
      <span className={styles.gaugeValue}>{(Math.round(value * 100) / 100).toLocaleString('fr-FR')} %</span>
    </div>
  );
}
