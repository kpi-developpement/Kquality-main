import { copyAngles, minuteTrack, rosettePath, type RosetteBand } from '@/lib/guilloche';
import DialLightDriver from '@/components/animations/DialLightDriver/DialLightDriver';
import styles from './GuillocheDialBg.module.css';

/* Cadran principal (1000×1000) et médaillon secondaire (600×600). */
const MAIN_BANDS: RosetteBand[] = [
  { id: 'kqMainInner', radius: 150, amplitude: 38, petals: 9, copies: 14 },
  { id: 'kqMainMiddle', radius: 285, amplitude: 32, petals: 14, copies: 18 },
  { id: 'kqMainOuter', radius: 395, amplitude: 20, petals: 22, copies: 12 },
];
const SECONDARY_BANDS: RosetteBand[] = [
  { id: 'kqSecondInner', radius: 120, amplitude: 26, petals: 11, copies: 14 },
  { id: 'kqSecondOuter', radius: 215, amplitude: 14, petals: 18, copies: 10 },
];
const MAIN_RINGS = [215, 345, 438, 470];
const SECONDARY_RINGS = [170, 250];

function BandUses({ band, cx, cy, className }: { band: RosetteBand; cx: number; cy: number; className: string }) {
  return (
    <g className={className}>
      {copyAngles(band).map((angle) => (
        <use key={angle} href={`#${band.id}`} transform={`rotate(${angle} ${cx} ${cy})`} />
      ))}
    </g>
  );
}

/** Cadran guilloché : `defs` = géométrie partagée, `lit` = copie dorée vue à travers la loupe. */
function MainDial({ lit }: { lit?: boolean }) {
  const c = 500;
  return (
    <svg viewBox="0 0 1000 1000" className={styles.dialSvg} aria-hidden="true">
      {!lit && (
        <defs>
          {MAIN_BANDS.map((b) => (
            <path key={b.id} id={b.id} d={rosettePath(c, c, b)} />
          ))}
          <path id="kqMainTrack" d={minuteTrack(c, c, 470)} />
        </defs>
      )}
      <g className={lit ? styles.litInk : styles.engravedInk}>
        <BandUses band={MAIN_BANDS[0]} cx={c} cy={c} className={lit ? styles.litGold : styles.engravedGold} />
        <BandUses band={MAIN_BANDS[1]} cx={c} cy={c} className={lit ? styles.litSapphire : styles.engravedSapphire} />
        <BandUses band={MAIN_BANDS[2]} cx={c} cy={c} className={lit ? styles.litGold : styles.engravedGold} />
        <g className={lit ? styles.litGold : styles.engravedGold}>
          {MAIN_RINGS.map((r) => (
            <circle key={r} cx={c} cy={c} r={r} />
          ))}
          <use href="#kqMainTrack" />
        </g>
      </g>
    </svg>
  );
}

function SecondaryDial({ lit }: { lit?: boolean }) {
  const c = 300;
  return (
    <svg viewBox="0 0 600 600" className={styles.dialSvg} aria-hidden="true">
      {!lit && (
        <defs>
          {SECONDARY_BANDS.map((b) => (
            <path key={b.id} id={b.id} d={rosettePath(c, c, b, 480)} />
          ))}
        </defs>
      )}
      <g className={lit ? styles.litInk : styles.engravedInk}>
        <BandUses band={SECONDARY_BANDS[0]} cx={c} cy={c} className={lit ? styles.litEmerald : styles.engravedEmerald} />
        <BandUses band={SECONDARY_BANDS[1]} cx={c} cy={c} className={lit ? styles.litGold : styles.engravedGold} />
        <g className={lit ? styles.litGold : styles.engravedGold}>
          {SECONDARY_RINGS.map((r) => (
            <circle key={r} cx={c} cy={c} r={r} />
          ))}
        </g>
      </g>
    </svg>
  );
}

/**
 * Fond global « cadran guilloché » (Server Component, SVG statique rastérisé une fois).
 * Le décor reste fixe ; la souris déplace une loupe de lumière qui fait briller la gravure
 * en or, saphir et émeraude. Seule la loupe bouge, en transform.
 */
export default function GuillocheDialBg() {
  return (
    <div className={styles.guillocheDialBg} data-dial-root aria-hidden="true">
      <div className={styles.washLayer}>
        <span className={`${styles.colorWash} ${styles.washSapphire}`} />
        <span className={`${styles.colorWash} ${styles.washEmerald}`} />
        <span className={`${styles.colorWash} ${styles.washChampagne}`} />
      </div>

      <span className={styles.sunburst} />

      <div className={styles.mainDial}>
        <MainDial />
      </div>
      <div className={styles.secondaryDial}>
        <SecondaryDial />
      </div>

      <span className={styles.lensGlow} data-dial-glow />
      <div className={styles.lightLens} data-dial-lens>
        <div className={styles.lensCanvas} data-dial-canvas>
          <div className={styles.mainDial}>
            <MainDial lit />
          </div>
          <div className={styles.secondaryDial}>
            <SecondaryDial lit />
          </div>
        </div>
      </div>

      <span className={styles.paperGrain} />
      <DialLightDriver />
    </div>
  );
}
