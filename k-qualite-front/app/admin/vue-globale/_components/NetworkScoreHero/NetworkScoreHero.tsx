import RollingNumber from '@/components/animations/RollingNumber/RollingNumber';
import LivingText from '@/components/animations/LivingText/LivingText';
import styles from './NetworkScoreHero.module.css';

interface DomainReadout {
  score: number;
  bonus: number;
  trend: number[];
}

interface NetworkScoreHeroProps {
  racc: DomainReadout;
  sav: DomainReadout;
  periodLabel: string;
  scopeLabel: string;
}

const TICKS = Array.from({ length: 60 }, (_, i) => i);
const clampPct = (v: number) => Math.max(0, Math.min(100, Number.isFinite(v) ? v : 0));
const fmtPct = (v: number) => clampPct(v).toFixed(1).replace('.', ',');

/** Tracé de la tendance 6 mois, normalisé dans une boîte 120 × 36. */
function sparkPath(values: number[]): string {
  const pts = values.length ? values : [0];
  const lo = Math.min(...pts);
  const hi = Math.max(...pts);
  const span = hi - lo || 1;
  return pts
    .map((v, i) => {
      const x = pts.length === 1 ? 60 : (i / (pts.length - 1)) * 120;
      const y = 32 - ((v - lo) / span) * 28;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

/**
 * Cadran du réseau : deux anneaux concentriques (RACC en or, SAV en saphir) sur laque
 * marine, l'indice moyen au centre et une plaque de lecture par domaine avec sa
 * tendance six mois. Composant serveur : toutes les animations sont en CSS.
 */
export default function NetworkScoreHero({ racc, sav, periodLabel, scopeLabel }: NetworkScoreHeroProps) {
  const average = (clampPct(racc.score) + clampPct(sav.score)) / 2;
  const plates = [
    { key: 'racc', name: 'Raccordement', short: 'RACC', data: racc, tone: styles.toneGold },
    { key: 'sav', name: 'Service après-vente', short: 'SAV', data: sav, tone: styles.toneSapphire },
  ];

  return (
    <article className={styles.networkScoreHero}>
      <span className={styles.lacquerSheen} aria-hidden="true" />
      <span className={styles.cornerFiligree} aria-hidden="true" />

      <header className={styles.heroHead}>
        <p className={styles.heroEyebrow}>Indice qualité du réseau</p>
        <h2 className={styles.heroTitle}><LivingText text="Le cadran du mois" /></h2>
        <div className={styles.heroStamps}>
          <span className={styles.heroStamp}>{periodLabel}</span>
          <span className={styles.heroStamp}>{scopeLabel}</span>
        </div>
      </header>

      <div className={styles.heroBody}>
        <div className={styles.dualDial} role="img" aria-label={`RACC ${fmtPct(racc.score)} %, SAV ${fmtPct(sav.score)} %`}>
          <svg viewBox="0 0 240 240" className={styles.dialSvg} aria-hidden="true">
            <g className={styles.tickRing}>
              {TICKS.map((i) => (
                <line
                  key={i}
                  x1="120" y1="6" x2="120" y2={i % 5 === 0 ? 16 : 11}
                  transform={`rotate(${i * 6} 120 120)`}
                  className={i % 5 === 0 ? styles.tickMajor : styles.tickMinor}
                />
              ))}
            </g>
            <circle cx="120" cy="120" r="92" className={styles.trackRing} />
            <circle
              cx="120" cy="120" r="92" pathLength={100}
              className={`${styles.valueRing} ${styles.ringGold}`}
              style={{ '--ring-offset': 100 - clampPct(racc.score) } as React.CSSProperties}
            />
            <circle cx="120" cy="120" r="70" className={styles.trackRing} />
            <circle
              cx="120" cy="120" r="70" pathLength={100}
              className={`${styles.valueRing} ${styles.ringSapphire}`}
              style={{ '--ring-offset': 100 - clampPct(sav.score) } as React.CSSProperties}
            />
            <circle cx="120" cy="120" r="54" className={styles.innerFace} />
          </svg>
          <div className={styles.dialCore}>
            <span className={styles.coreLabel}>Moyenne</span>
            <span className={styles.coreValue}><RollingNumber value={fmtPct(average)} /><small>%</small></span>
          </div>
        </div>

        <ul className={styles.readoutStack}>
          {plates.map((plate, index) => (
            <li key={plate.key} className={`${styles.readoutPlate} ${plate.tone}`} style={{ '--plate-i': index } as React.CSSProperties}>
              <div className={styles.plateTop}>
                <span className={styles.plateJewel} aria-hidden="true" />
                <span className={styles.plateName}>{plate.name}</span>
                <span className={styles.plateShort}>{plate.short}</span>
              </div>
              <div className={styles.plateMain}>
                <span className={styles.plateValue}><RollingNumber value={fmtPct(plate.data.score)} /><small>%</small></span>
                <svg viewBox="0 0 120 36" className={styles.plateSpark} aria-hidden="true">
                  <path d={sparkPath(plate.data.trend)} pathLength={1} className={styles.sparkLine} />
                </svg>
              </div>
              <div className={styles.plateFoot}>
                <span className={styles.plateBonus}>Bonus cumulé +{plate.data.bonus.toFixed(2).replace('.', ',')} %</span>
                <span className={styles.plateTrendNote}>6 derniers mois</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
